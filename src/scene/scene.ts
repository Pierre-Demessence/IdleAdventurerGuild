/**
 * Draws the guild on a canvas, everything on it an engine entity. It reads the guild
 * map and the scene, and never writes to the simulation.
 */
import type { EntityId } from '@pierre/ecs';
import type { Furniture, FurnitureKind } from '../sim/place/guild-map.ts';

import type { ActorSnapshot, SceneSnapshot } from '../sim/snapshot.ts';
import { EcsWorld } from '@pierre/ecs';
import { cameraToView } from '@pierre/ecs/modules/camera';
import { Canvas2DRenderer, OpacityDef, RenderableDef, RenderOrderDef } from '@pierre/ecs/modules/render-canvas2d';
import { PositionDef, RotationDef, ScaleDef } from '@pierre/ecs/modules/transform';
import { createViewport } from '@pierre/ecs/modules/viewport';

import { FURNITURE, MAP_HEIGHT, MAP_WIDTH } from '../sim/place/guild-map.ts';
import { makeGuildCamera, steerCamera } from './camera.ts';
import { sizeOf, TILE } from './canvas.ts';
import { FLAT } from './draw-furniture.ts';
import { glide } from './glide.ts';
import { loadImages } from './images.ts';
import { darkness } from './light.ts';
import { makePictures } from './pictures.ts';

const WIDTH = MAP_WIDTH * TILE;
const HEIGHT = MAP_HEIGHT * TILE;

/** Frames of one walk cycle; one shows for each tick of walking. */
const WALK_FRAMES = 8;

/** The colour of the grass, so the lawn goes on past the edge of the map. */
const LAWN = '#2f8136';
/** Multiplied over everything at night, under the lights. */
const NIGHT = '#6673b8';
const NIGHT_STRENGTH = 0.8;

// Painter's order. People and furniture are sorted by how far south they stand, in between.
const ORDER = { glow: 5000, map: -1000, night: 4900, shadow: -100, wall: -900 };

interface SpriteOptions { angle?: number; blend?: GlobalCompositeOperation; opacity?: number; scale?: number }

interface Light { flicker: number; readonly id: EntityId; readonly size: number; readonly x: number; readonly y: number }

/** What to draw this frame: the scene, and how far into its next tick it is. */
export interface SceneFrame { readonly alpha: number; readonly scene: SceneSnapshot }

/** Draws into `parent` until `signal` aborts. Rejects if a picture cannot be loaded. */
export async function showScene(parent: HTMLElement, read: () => SceneFrame, signal: AbortSignal): Promise<void> {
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

  const cast = new Map<number, { readonly body: EntityId; readonly shadow: EntityId }>();

  /** Shows someone where they are at `time`, on a whole screen pixel so they do not shimmer. */
  function dress(actor: ActorSnapshot, time: number, snap: number): void {
    let sprites = cast.get(actor.id);
    if (!sprites) {
      sprites = { body: ecs.createEntity(), shadow: ecs.createEntity() };
      cast.set(actor.id, sprites);
    }
    const at = glide(actor, time);
    const x = Math.round((at.x + 0.5) * TILE * snap) / snap;
    const y = Math.round((at.y + 0.5) * TILE * snap) / snap;
    const seated = actor.pose === 'sit';
    const pose = actor.pose === 'walk' ? `walk${1 + Math.floor(time - actor.poseSince) % WALK_FRAMES}` : actor.pose;
    put(sprites.shadow, 'shadow', x, y + 10, ORDER.shadow, { opacity: seated ? 0 : 1 });
    // The sitting frame is lifted a little to land on the seat.
    put(sprites.body, `person/${actor.archetype}-${actor.look}/${pose}/${actor.facing}`, x, y - (seated ? 25 : 20), y + 10);
  }

  /** Draws the people of a scene and takes away those who have left it. */
  function people({ actors }: SceneSnapshot, time: number, snap: number): void {
    const present = new Set(actors.map(actor => actor.id));
    for (const [id, sprites] of cast) {
      if (present.has(id))
        continue;
      ecs.destroyEntity(sprites.body);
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
  steerCamera(parent, viewport, camera, signal);
  const renderer = new Canvas2DRenderer();
  const atlases = {
    getFrame: (_atlas: string, frame: string) => {
      const image = picture(frame);
      return { image, sh: image.height, sw: image.width, sx: 0, sy: 0 };
    },
  };

  let next = 0;
  function draw(ms: number): void {
    const { alpha, scene } = read();
    const dark = darkness(scene.tick);
    const { resolution } = viewport;
    const snap = resolution * camera.zoom;
    people(scene, scene.tick + alpha, snap);
    // Flames flicker on their own time, whether the guild is paused or not.
    flicker(ms / 100, dark);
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
