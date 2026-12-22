/**
 * Draws the guild on a canvas, everything on it an engine entity. It reads the guild
 * map and the scene, and never writes to the simulation.
 */
import type { EntityId } from '@pierre/ecs';
import type { Facing, Furniture, FurnitureKind } from '../sim/place/guild-map.ts';

import type { ActorSnapshot, SceneSnapshot } from '../sim/snapshot.ts';
import type { Point } from './camera.ts';
import { EcsWorld } from '@pierre/ecs';
import { cameraToView, viewToWorld, worldToView } from '@pierre/ecs/modules/camera';
import { Canvas2DRenderer, OpacityDef, RenderableDef, RenderOrderDef } from '@pierre/ecs/modules/render-canvas2d';
import { PositionDef, RotationDef, ScaleDef } from '@pierre/ecs/modules/transform';
import { createViewport } from '@pierre/ecs/modules/viewport';

import { SIP_TICKS } from '../sim/config.ts';
import { FURNITURE, MAP_HEIGHT, MAP_WIDTH } from '../sim/place/guild-map.ts';
import { makeGuildCamera, steerCamera } from './camera.ts';
import { sizeOf, TILE } from './canvas.ts';
import { BED, FLAT } from './draw-furniture.ts';
import { actorAt, reachOf, standingAt } from './hit.ts';
import { loadImages } from './images.ts';
import { darkness } from './light.ts';
import { makePictures } from './pictures.ts';
import { makeSparks } from './sparks.ts';

const WIDTH = MAP_WIDTH * TILE;
const HEIGHT = MAP_HEIGHT * TILE;

/** Frames of one walk cycle; one shows for each tick of walking. */
const WALK_FRAMES = 8;

/** How many tiles a bed stands on, from its pillow down. */
const BED_TILES = FURNITURE.find(item => item.kind === 'bed')!.h;

/** The step each facing looks towards. */
const AHEAD: Readonly<Record<Facing, readonly [x: number, y: number]>> = { down: [0, 1], left: [-1, 0], right: [1, 0], up: [0, -1] };

/** The colour of the grass, so the lawn goes on past the edge of the map. */
const LAWN = '#2f8136';
/** Multiplied over everything at night, under the lights. */
const NIGHT = '#6673b8';
const NIGHT_STRENGTH = 0.8;

// Painter's order. People and furniture are sorted by how far south they stand, in between.
// What tells about someone, a level or a "!", is above the night.
const ORDER = { alarm: 7000, glow: 5000, levelLight: 6000, map: -1000, night: 4900, shadow: -100, wall: -900 };

/** How long the light of a level gained lasts, in real time. */
const LEVEL_LIGHT_MS = 2000;

interface SpriteOptions { angle?: number; blend?: GlobalCompositeOperation; opacity?: number; scale?: number }

interface Light { flicker: number; readonly id: EntityId; readonly size: number; readonly x: number; readonly y: number }

/** What to draw this frame: the scene, and how far into its next tick it is. */
export interface SceneFrame { readonly alpha: number; readonly scene: SceneSnapshot }

/** Whom the player points at, and where they are in CSS pixels of the map. */
export interface Pointed {
  readonly actor: ActorSnapshot;
  /** The top of their head and the bottom of their feet. */
  readonly above: number;
  readonly below: number;
  readonly x: number;
}

/** What the player does to the people on the map. */
export interface SceneListener {
  /** An adventurer was clicked or tapped; staff have nothing to open. */
  readonly onClick: (id: number) => void;
  /** Whoever is pointed at changed, or moved. */
  readonly onPoint: (pointed: Pointed | undefined) => void;
}

/** Draws into `parent` until `signal` aborts. Rejects if a picture cannot be loaded. */
export async function showScene(parent: HTMLElement, read: () => SceneFrame, listener: SceneListener, signal: AbortSignal): Promise<void> {
  const images = await loadImages();
  if (signal.aborted)
    return;
  const picture = makePictures(images);

  const ecs = new EcsWorld();
  const positions = ecs.registerComponent(PositionDef);
  const renderables = ecs.registerComponent(RenderableDef);
  const orders = ecs.registerComponent(RenderOrderDef);
  const opacities = ecs.registerComponent(OpacityDef);
  const rotations = ecs.registerComponent(RotationDef);
  const scales = ecs.registerComponent(ScaleDef);

  /** Shows the picture `frame` centred on a point. */
  function put(id: EntityId, frame: string, x: number, y: number, order: number, o: SpriteOptions = {}): void {
    const { h, w } = sizeOf(picture(frame));
    positions.set(id, { x, y });
    orders.set(id, { value: order });
    renderables.set(id, { atlas: 'art', blendMode: o.blend, dh: h, dw: w, frame, kind: 'sprite' });
    opacities.set(id, { value: o.opacity ?? 1 });
    rotations.set(id, { angle: o.angle ?? 0 });
    scales.set(id, { x: o.scale ?? 1, y: o.scale ?? 1 });
  }
  function add(frame: string, x: number, y: number, order: number, o?: SpriteOptions): EntityId {
    const id = ecs.createEntity();
    put(id, frame, x, y, order, o);
    return id;
  }

  put(ecs.createEntity(), 'map', WIDTH / 2, HEIGHT / 2, ORDER.map);

  /** How far down a piece sorts: a chair seen from behind hides the back of whoever sits on it. */
  const depth = ({ facing, kind, use, y }: Furniture): number =>
    y * TILE + (kind === 'chair' && facing === 'up' ? 28 : use ? 0 : 20);
  FURNITURE.forEach((item, i) => {
    if (FLAT.has(item.kind))
      return;
    const frame = `furniture/${i}`;
    const bottom = (item.y + item.h) * TILE;
    add(frame, (item.x + item.w / 2) * TILE, bottom - sizeOf(picture(frame)).h / 2, depth(item));
  });

  const where = (kind: FurnitureKind): Furniture[] => FURNITURE.filter(item => item.kind === kind);

  // Flames, each with the light it gives

  const lights: Light[] = [];
  const light = (x: number, y: number, size: number): void => {
    lights.push({ flicker: lights.length * 2, id: ecs.createEntity(), size, x, y });
  };

  const hearths = where('hearth').map((item) => {
    const x = (item.x + item.w / 2) * TILE;
    light(x, (item.y + 1.6) * TILE, 1.4);
    return { id: ecs.createEntity(), x, y: (item.y + 0.3) * TILE };
  });
  // A candle on each table, and one by the shop's ledger.
  const candles = [...where('table'), ...where('counter')].map((item) => {
    const x = item.kind === 'counter' ? (item.x + item.w - 0.5) * TILE : (item.x + item.w / 2) * TILE;
    const y = item.y * TILE + 1;
    light(x, y, 0.75);
    return { id: ecs.createEntity(), x, y };
  });
  const candelabra = where('candelabrum').map((item) => {
    const x = (item.x + 0.5) * TILE;
    const y = (item.y - 0.5) * TILE;
    light(x, y, 0.95);
    return { id: ecs.createEntity(), order: depth(item) + 1, x, y };
  });

  function flicker(time: number, dark: number): void {
    for (const h of hearths)
      put(h.id, `hearth/${Math.floor(time / 1.6) % 4}`, h.x, h.y, ORDER.wall);
    candles.forEach((c, i) => put(c.id, `candle/${Math.floor(time / 1.7 + i) % 3}`, c.x, c.y, c.y + 20));
    candelabra.forEach((c, i) => put(c.id, `flames/${Math.floor(time / 1.7 + i) % 3}`, c.x, c.y, c.order));
    for (const l of lights) {
      const waver = 0.12 * Math.sin(time * 0.9 + l.flicker) + 0.08 * Math.sin(time * 2.3 + l.flicker / 2);
      // At night the lights carry further and burn brighter.
      put(l.id, 'glow', l.x, l.y, ORDER.glow, { blend: 'lighter', opacity: Math.min(1, 0.75 + 0.2 * dark + waver), scale: l.size * (1 + 0.45 * dark) });
    }
  }

  // People

  interface Sprites {
    readonly alarm: EntityId;
    readonly blanket: EntityId;
    readonly body: EntityId;
    /** Their last purchase already shown. */
    boughtAt: number;
    readonly light: EntityId;
    /** When the light of their last level began, on the clock of `elapsed`. */
    litAt: number;
    readonly mug: EntityId;
    readonly shadow: EntityId;
  }

  const cast = new Map<number, Sprites>();
  const sparks = makeSparks(ecs);
  /** The level each adventurer was last seen at, kept while they are away. */
  const levels = new Map<number, number>();
  /** Real time drawn so far, for the effects that do not wait for the guild. */
  let elapsed = 0;

  /** A "!" over whoever is on their way to their party, bobbing as they go. */
  function raiseAlarm({ alarm }: Sprites, { action }: ActorSnapshot, x: number, y: number, time: number): void {
    if (action === 'joiningParty')
      put(alarm, 'alarm', x, y - 58 - Math.abs(Math.sin(time * 0.9)) * 3, ORDER.alarm);
    else
      renderables.delete(alarm);
  }

  /** A light on whoever has gained a level, which swells and dies away. */
  function lightLevel(sprites: Sprites, actor: ActorSnapshot, x: number, y: number): void {
    if (!actor.staff) {
      if (actor.level > (levels.get(actor.id) ?? actor.level))
        sprites.litAt = elapsed;
      levels.set(actor.id, actor.level);
    }
    const age = (elapsed - sprites.litAt) / LEVEL_LIGHT_MS;
    if (age < 1)
      put(sprites.light, 'levelLight', x, y - 24, ORDER.levelLight, { blend: 'lighter', opacity: Math.sin(Math.PI * age) ** 0.5 });
    else
      renderables.delete(sprites.light);
  }

  /** The mug is carried or stands on the table, and goes to the mouth for a sip. */
  function holdMug(id: EntityId, { facing, pose, poseSince }: ActorSnapshot, x: number, y: number, time: number): void {
    const [fx, fy] = AHEAD[facing];
    const seated = pose === 'sit' || pose === 'drink';
    const sip = pose === 'drink' ? Math.sin(Math.min(1, (time - poseSince) / SIP_TICKS) * Math.PI) ** 0.5 : 0;
    const toMouth = (rest: number, mouth: number): number => rest + (mouth - rest) * sip;
    const [dx, dy] = seated
      ? [toMouth(fx * 23 - fy * 5, fx * 9), toMouth(fy * 20 - (fy < 0 ? 2 : 6), -11)]
      : [fx * 6 - fy * 10, -4];
    // Facing away, the mug is drawn behind the body, which hides it, on the table too.
    const over = fy < 0 ? -1 : seated && fy > 0 ? 40 : 1;
    put(id, 'mug', x + dx, y + dy, y + 10 + over, { angle: -0.5 * sip * (fx || 1) });
  }

  /**
   * A sleeper is the figure standing, facing out, head on the pillow, under the bed's
   * own blanket: the art has no lying pose.
   */
  function tuckIn(sprites: Sprites, sheet: string, { y }: ActorSnapshot, x: number): void {
    const bedTop = (y + BED_TILES) * TILE - BED[3];
    renderables.delete(sprites.shadow);
    renderables.delete(sprites.mug);
    put(sprites.body, `person/${sheet}/stand/down`, x, bedTop + 20, y * TILE + 1);
    put(sprites.blanket, 'blanket', x, bedTop + BED[3] - sizeOf(picture('blanket')).h / 2, y * TILE + 2);
  }

  /** Shows someone where they are at `time`, on a whole screen pixel so they do not shimmer. */
  function dress(actor: ActorSnapshot, time: number, snap: number): void {
    let sprites = cast.get(actor.id);
    if (!sprites) {
      sprites = { alarm: ecs.createEntity(), blanket: ecs.createEntity(), body: ecs.createEntity(), boughtAt: actor.boughtAt, light: ecs.createEntity(), litAt: -Infinity, mug: ecs.createEntity(), shadow: ecs.createEntity() };
      cast.set(actor.id, sprites);
    }
    const at = standingAt(actor, time);
    const x = Math.round(at.x * snap) / snap;
    const y = Math.round(at.y * snap) / snap;
    const sheet = actor.staff ?? `${actor.archetype}-${actor.look}`;
    if (actor.boughtAt > sprites.boughtAt)
      sparks.at(x, y - TILE);
    sprites.boughtAt = actor.boughtAt;
    raiseAlarm(sprites, actor, x, y, time);
    lightLevel(sprites, actor, x, y);
    if (actor.pose === 'sleep') {
      tuckIn(sprites, sheet, actor, x);
      return;
    }
    renderables.delete(sprites.blanket);
    const seated = actor.pose === 'sit' || actor.pose === 'drink';
    const pose = seated ? 'sit' : actor.pose === 'walk' ? `walk${1 + Math.floor(time - actor.poseSince) % WALK_FRAMES}` : actor.pose;
    put(sprites.shadow, 'shadow', x, y + 10, ORDER.shadow, { opacity: seated ? 0 : 1 });
    // The sitting frame is lifted a little to land on the seat.
    put(sprites.body, `person/${sheet}/${pose}/${actor.facing}`, x, y - (seated ? 25 : 20), y + 10);
    if (actor.held === 'mug')
      holdMug(sprites.mug, actor, x, y, time);
    else
      renderables.delete(sprites.mug);
  }

  /** Draws the people of a scene and takes away those who have left it. */
  function people({ actors }: SceneSnapshot, time: number, snap: number): void {
    const present = new Set(actors.map(actor => actor.id));
    for (const [id, sprites] of cast) {
      if (present.has(id))
        continue;
      ecs.destroyEntity(sprites.alarm);
      ecs.destroyEntity(sprites.blanket);
      ecs.destroyEntity(sprites.body);
      ecs.destroyEntity(sprites.light);
      ecs.destroyEntity(sprites.mug);
      ecs.destroyEntity(sprites.shadow);
      cast.delete(id);
    }
    for (const actor of actors)
      dress(actor, time, snap);
  }

  // The night: a blue sheet over all but the lights

  const night = ecs.createEntity();
  positions.set(night, { x: -WIDTH * 4, y: -HEIGHT * 4 });
  orders.set(night, { value: ORDER.night });
  renderables.set(night, { blendMode: 'multiply', fill: NIGHT, h: HEIGHT * 9, kind: 'rect', w: WIDTH * 9 });

  // The canvas, as large as the space there is

  const viewport = createViewport({ height: HEIGHT, mode: 'resize', parent, width: WIDTH });
  const ctx = viewport.canvas.getContext('2d')!;
  const camera = makeGuildCamera(viewport.width, viewport.height);

  // Whom the player points at

  /** Where a mouse or a pen is over the map. */
  let resting: Point | undefined;
  /** A member of staff a finger tapped: they open nothing, so the tap stays on them. */
  let tapped: number | undefined;

  function under({ x, y }: Point, { alpha, scene }: SceneFrame): ActorSnapshot | undefined {
    const { wx, wy } = viewToWorld(x, y, camera);
    return actorAt(scene.actors, scene.tick + alpha, wx, wy);
  }

  let shown = '';
  function point(frame: SceneFrame): void {
    let actor: ActorSnapshot | undefined;
    if (parent.dataset.dragging === undefined)
      actor = resting ? under(resting, frame) : frame.scene.actors.find(a => a.id === tapped);
    parent.toggleAttribute('data-pointing', !!actor && !actor.staff);

    let pointed: Pointed | undefined;
    if (actor) {
      const { x, y } = standingAt(actor, frame.scene.tick + frame.alpha);
      const { above, below } = reachOf(actor);
      const head = worldToView(x, y - above, camera);
      pointed = { above: Math.round(head.vy), actor, below: Math.round(worldToView(x, y + below, camera).vy), x: Math.round(head.vx) };
    }
    const seen = pointed ? `${pointed.actor.id} ${pointed.actor.action} ${pointed.x} ${pointed.above} ${pointed.below}` : '';
    if (seen !== shown) {
      shown = seen;
      listener.onPoint(pointed);
    }
  }

  parent.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'touch')
      resting = viewport.projectPointer(ev);
  }, { signal });
  parent.addEventListener('pointerleave', () => {
    resting = undefined;
  }, { signal });
  /** Whom the last press landed on: a walker has moved on by the time it is released. */
  let pressed: ActorSnapshot | undefined;
  parent.addEventListener('pointerdown', (ev) => {
    tapped = undefined;
    pressed = under(viewport.projectPointer(ev), read());
  }, { signal });
  steerCamera(parent, viewport, camera, signal, (_at, pointerType) => {
    if (!pressed)
      return;
    if (!pressed.staff)
      listener.onClick(pressed.id);
    else if (pointerType === 'touch')
      tapped = pressed.id;
  });

  const renderer = new Canvas2DRenderer();
  const atlases = {
    getFrame: (_atlas: string, frame: string) => {
      const image = picture(frame);
      return { image, sh: image.height, sw: image.width, sx: 0, sy: 0 };
    },
  };

  let next = 0;
  let last: number | undefined;
  function draw(ms: number): void {
    // A long gap, such as a hidden tab, moves the effects on by no more than this.
    const dtMs = Math.min(100, ms - (last ?? ms));
    last = ms;
    elapsed += dtMs;
    const frame = read();
    const { alpha, scene } = frame;
    point(frame);
    const dark = darkness(scene.tick);
    const { resolution } = viewport;
    const snap = resolution * camera.zoom;
    people(scene, scene.tick + alpha, snap);
    // Flames flicker on their own time, whether the guild is paused or not.
    flicker(ms / 100, dark);
    sparks.advance(dtMs);
    opacities.set(night, { value: dark * NIGHT_STRENGTH });
    ecs.endOfTick();

    const view = cameraToView(camera);
    view.x = Math.round(view.x * snap) / snap;
    view.y = Math.round(view.y * snap) / snap;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = LAWN;
    ctx.fillRect(0, 0, viewport.canvas.width, viewport.canvas.height);
    ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
    ctx.imageSmoothingEnabled = !Number.isInteger(snap);
    renderer.render({ atlases, ctx2d: ctx, view, world: ecs });
    next = requestAnimationFrame(draw);
  }
  next = requestAnimationFrame(draw);

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(next);
    viewport.dispose();
  }, { once: true });
}
