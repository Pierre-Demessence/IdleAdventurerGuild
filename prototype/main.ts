/**
 * PROTOTYPE: throwaway page that settles the look for S5 (docs/roadmap.md). The
 * pictures are open LPC art; the engine gives the paths, camera, canvas, sprites and particles.
 */
import type { EntityId } from '@pierre/ecs';
import type { BurstConfig } from '@pierre/ecs/modules/particles';
import type { Actor, Dir, Tile } from './world.ts';

import { EcsWorld, Scheduler } from '@pierre/ecs';
import { cameraToView, clampCameraToLimits, makeCamera, viewToWorld, worldToView } from '@pierre/ecs/modules/camera';
import { LifetimeDef, makeLifetimeSystem } from '@pierre/ecs/modules/lifetime';
import { makeVelocityIntegrationSystem } from '@pierre/ecs/modules/motion';
import { burst, makeParticleSystem, ParticleDef, ParticleTag } from '@pierre/ecs/modules/particles';
import { Canvas2DRenderer, OpacityDef, RenderableDef, RenderOrderDef } from '@pierre/ecs/modules/render-canvas2d';
import { AnimationFrameTickSource, FixedAccumulatorTickSource } from '@pierre/ecs/modules/tick';
import { PositionDef, RotationDef, ScaleDef, VelocityDef } from '@pierre/ecs/modules/transform';
import { createViewport } from '@pierre/ecs/modules/viewport';

import floorCredits from '../src/scene/art/sources/CREDITS-floors.txt?raw';
import tavernCredits from '../src/scene/art/sources/CREDITS-tavern.txt?raw';
import terrainCredits from '../src/scene/art/sources/CREDITS-terrain.txt?raw';
import wallCredits from '../src/scene/art/sources/CREDITS-walls.txt?raw';
import { art, ART_SCALE, loadArt, noise } from './art-lpc.ts';
import characterCredits from './assets/CREDITS-characters.md?raw';
import packCredits from './assets/packs/CREDITS.md?raw';
import { BOTTOM, ground, H, isFloor, isSeat, PROPS, TOP, W, World } from './world.ts';

/** World units per tile. A pixel of the art is one unit. */
const U = 32;

let showGrid = false;

const $ = <T extends HTMLElement>(sel: string): T => document.querySelector<T>(sel)!;
const stage = $('#stage');
const tip = $('#tip');
const fireButton = $<HTMLButtonElement>('#fireball');

const atlases = {
  getFrame: (_atlas: string, frame: string) => {
    const image = art(frame);
    return { image, sh: image.height, sw: image.width, sx: 0, sy: 0 };
  },
};

// Everything on screen is an engine entity

const ecs = new EcsWorld();
const positions = ecs.registerComponent(PositionDef);
const renderables = ecs.registerComponent(RenderableDef);
const orders = ecs.registerComponent(RenderOrderDef);
const rotations = ecs.registerComponent(RotationDef);
const scales = ecs.registerComponent(ScaleDef);
const opacities = ecs.registerComponent(OpacityDef);
ecs.registerComponent(VelocityDef);
ecs.registerComponent(LifetimeDef);
ecs.registerComponent(ParticleDef);
ecs.registerTag(ParticleTag);

const systems = new Scheduler<{ dtMs: number; world: EcsWorld }>()
  .add(makeVelocityIntegrationSystem())
  .add(makeLifetimeSystem())
  .add(makeParticleSystem());

interface SpriteOptions { angle?: number; corner?: boolean; glow?: boolean; opacity?: number; scale?: number }

function put(id: EntityId, frame: string, x: number, y: number, order: number, o: SpriteOptions = {}): void {
  const c = art(frame);
  positions.set(id, { x, y });
  orders.set(id, { value: order });
  renderables.set(id, {
    anchor: o.corner ? 'top-left' : 'center',
    atlas: 'art',
    blendMode: o.glow ? 'lighter' : undefined,
    dh: c.height * ART_SCALE,
    dw: c.width * ART_SCALE,
    frame,
    kind: 'sprite',
  });
  rotations.set(id, { angle: o.angle ?? 0 });
  scales.set(id, { x: o.scale ?? 1, y: o.scale ?? 1 });
  opacities.set(id, { value: o.opacity ?? 1 });
}
const hide = (id: EntityId): unknown => renderables.delete(id);

const world = new World();
const mapId = ecs.createEntity();
const propIds = PROPS.map(() => ecs.createEntity());

function dress(): void {
  put(mapId, 'map', 0, TOP * U, -1000, { corner: true });
  PROPS.forEach((p, i) => {
    // A chair seen from behind hides the back of whoever sits on it.
    put(propIds[i]!, p.frame, p.x * U, (p.y - 1) * U, p.y * U + (p.frame === 'chair/up' ? 28 : p.seat ? 0 : 20), { corner: true });
  });
}

// Characters

interface Body { bang: EntityId; body: EntityId; mug: EntityId; shadow: EntityId; steps: number; lastStep: number; x: number; y: number }
const bodies = new Map<Actor, Body>(world.actors.map(a => [a, {
  bang: ecs.createEntity(),
  body: ecs.createEntity(),
  lastStep: 0,
  mug: ecs.createEntity(),
  shadow: ecs.createEntity(),
  steps: 0,
  x: 0,
  y: 0,
}]));

const VECTOR: Record<Dir, [number, number]> = { down: [0, 1], left: [-1, 0], right: [1, 0], up: [0, -1] };
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/** How far the sitting pose is moved to land on the seat. */
const SEAT: Record<Dir, [number, number]> = { down: [0, -5], left: [0, -5], right: [0, -5], up: [0, -5] };

function drawActor(a: Actor, b: Body, now: number): void {
  const p = a.stepTicks ? clamp01((now - a.stepStart) / a.stepTicks) : 1;
  if (a.stepStart !== b.lastStep) {
    b.lastStep = a.stepStart;
    b.steps++;
  }
  b.x = (lerp(a.from.x, a.at.x, p) + 0.5) * U;
  b.y = (lerp(a.from.y, a.at.y, p) + 0.5) * U;
  const inPose = now - a.poseSince;
  const order = b.y + 10;
  const [fx, fy] = VECTOR[a.facing];
  const seated = a.pose === 'sit' || a.pose === 'drink';

  let pose = 'walk/0';
  if (seated)
    pose = 'sit/2';
  else if (a.pose === 'cast')
    pose = `cast/${world.ball || a.label.startsWith('watching') ? 5 : Math.min(4, Math.floor(inPose / 1.6))}`;
  else if (a.pose === 'walk')
    pose = `walk/${1 + (b.steps % 2) * 4 + Math.min(3, Math.floor(p * 4))}`;
  const [sx, sy] = seated ? SEAT[a.facing] : [0, 0];
  put(b.shadow, 'shadow', b.x, b.y + 10, -100, { opacity: seated ? 0 : 1 });
  put(b.body, `actor/${a.id}/${pose}/${a.facing}`, b.x + sx, b.y - 20 + sy, order);

  // PROTOTYPE: LPC has no drinking pose, so the mug goes from the table to the mouth by itself.
  if (a.mug) {
    const sip = a.pose === 'drink' ? Math.sin(clamp01(inPose / 11) * Math.PI) ** 0.5 : 0;
    const [x, y] = seated
      ? [lerp(fx * 23 - fy * 5, fx * 9, sip), lerp(fy * 20 - (fy < 0 ? 2 : 6), -11, sip)]
      : [fx * 6 - fy * 10, -4];
    // Facing away, the head hides the mug, except while it stands on the table.
    put(b.mug, 'mug', b.x + x, b.y + y, fy < 0 ? order - 1 : order + (seated && fy > 0 ? 40 : 1), { angle: -0.5 * sip * (fx || 1) });
  }
  else {
    hide(b.mug);
  }
  if (now < a.alarmUntil - 4)
    put(b.bang, 'bang', b.x, b.y - 58 - Math.abs(Math.sin(now * 0.9)) * 3, 7000);
  else
    hide(b.bang);
}

// Effects: a projectile, a burst and a patch of burning ground

interface Passing { id: EntityId; frame: (p: number) => string; x: number; y: number; order: number; age: number; life: number; look: (p: number) => SpriteOptions }
let passing: Passing[] = [];
/** Shows a picture for `life` ms, after an optional wait, then removes it. */
function pass(frame: Passing['frame'], x: number, y: number, order: number, life: number, look: Passing['look'], waitMs = 0): void {
  passing.push({ age: -waitMs, frame, id: ecs.createEntity(), life, look, order, x, y });
}

const sparks = (config: BurstConfig): unknown => burst(ecs, { fadeOut: true, renderOrder: 6000, ...config });

const FIRE = ['#ffd75a', '#f47b20', '#e2481f', '#fff0b0'];
const SMOKE = ['#4a4048', '#5d5158', '#38303a'];
let shake = 0;

function boom(at: Tile): void {
  const position = { x: (at.x + 0.5) * U, y: (at.y + 0.5) * U };
  const { x, y } = position;
  shake = 7;
  pass(() => 'glow', x, y, 5900, 420, p => ({ glow: true, opacity: 1 - p, scale: 2 * (0.6 + p) }));
  pass(() => 'glow', x, y, 5800, 6800, p => ({ glow: true, opacity: Math.min(1, (1 - p) * 3) * (0.8 + 0.2 * Math.sin(p * 190)), scale: 2.1 }));
  // One drawn explosion is a tile wide: a cluster of them, from the middle outwards, makes a big one.
  for (let i = 0; i < 20; i++) {
    const far = Math.sqrt(i / 20) * 56;
    const turn = i * 2.4 + Math.random();
    pass(p => `explosion/${Math.min(9, Math.floor(p * 10))}`, x + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.85, 5950 - i, 300 + Math.random() * 260, p => ({ angle: turn, glow: p < 0.6 }), far * 2 + Math.random() * 130);
  }
  sparks({ colors: SMOKE, count: 26, damping: 2, gravity: { x: 0, y: -45 }, lifetimeMs: [700, 1700], position, shape: { kind: 'circle', radius: 30 }, shrink: { to: 1.6 }, size: [2, 5], speed: [15, 70] });
  sparks({ colors: FIRE, count: 80, damping: 2.6, lifetimeMs: [260, 760], position, shrink: true, size: [2, 5], speed: [70, 330] });
  sparks({ colors: ['#fff0b0', '#ffd75a'], count: 26, damping: 1, gravity: { x: 0, y: 260 }, lifetimeMs: [400, 950], position, size: [1, 2], speed: [120, 300] });
}

const flames = new Map<string, EntityId>();
const ballId = ecs.createEntity();
const ballGlowId = ecs.createEntity();
let emberMs = 0;

function drawEffects(now: number, dtMs: number): void {
  // Ground: one flame per burning tile
  const alive = new Set<string>();
  for (const f of world.fires) {
    const k = `${f.x},${f.y}`;
    if (now < f.start)
      continue;
    alive.add(k);
    let id = flames.get(k);
    if (id === undefined) {
      id = ecs.createEntity();
      flames.set(k, id);
      const quarter = Math.floor(noise(f.x, f.y, 3) * 4) * Math.PI / 2;
      pass(() => 'scorch', (f.x + 0.5) * U, (f.y + 0.5) * U, -300, 15000, p => ({ angle: quarter, opacity: 0.6 * Math.min(1, p * 30, (1 - p) * 2.5), scale: 1.25 }));
    }
    const grow = clamp01((now - f.start) / 3) * clamp01((f.end - now) / 12);
    const step = Math.floor(now / 1.3 + noise(f.x, f.y) * 4) % 4;
    put(id, `flame/${step}`, (f.x + 0.5) * U, f.y * U + 14 + (1 - grow) * 10, f.y * U + 27, { scale: 0.3 + 0.95 * grow });
  }
  for (const [k, id] of flames) {
    if (!alive.has(k)) {
      ecs.destroyEntity(id);
      flames.delete(k);
    }
  }
  emberMs += dtMs;
  if (emberMs > 60 && world.fires.length > 0) {
    emberMs = 0;
    const f = world.fires[Math.floor(Math.random() * world.fires.length)]!;
    sparks({ angle: -Math.PI / 2, colors: FIRE, count: 2, lifetimeMs: [500, 1100], position: { x: (f.x + 0.5) * U, y: (f.y + 0.4) * U }, shape: { kind: 'circle', radius: 12 }, shrink: true, size: [1, 3], speed: [25, 65], spread: 0.35 });
    sparks({ angle: -Math.PI / 2, colors: SMOKE, count: 1, lifetimeMs: [900, 1500], position: { x: (f.x + 0.5) * U, y: f.y * U }, shrink: { to: 1.7 }, size: [3, 5], speed: [18, 40], spread: 0.4 });
  }

  // Projectile
  const ball = world.ball;
  if (ball) {
    const p = clamp01((now - ball.start) / ball.ticks);
    const x = (lerp(ball.from.x, ball.to.x, p) + 0.5) * U;
    const y = (lerp(ball.from.y, ball.to.y, p) + 0.5) * U - 14 * (1 - p) - Math.sin(p * Math.PI) * 14;
    put(ballId, `explosion/${Math.floor(now * 2) % 2}`, x, y, 6100, { angle: now * 3 });
    put(ballGlowId, 'glow', x, y + 10, 5800, { glow: true, scale: 1 });
    const angle = Math.atan2(ball.from.y - ball.to.y, ball.from.x - ball.to.x);
    sparks({ angle, colors: FIRE, count: 3, lifetimeMs: [180, 480], position: { x, y }, shape: { kind: 'circle', radius: 4 }, shrink: true, size: [2, 5], speed: [20, 90], spread: 0.5 });
  }
  else {
    hide(ballId);
    hide(ballGlowId);
  }

  const mage = world.actors.find(a => a.id === 'mage')!;
  if (mage.pose === 'cast' && !ball && mage.label.startsWith('casting')) {
    const b = bodies.get(mage)!;
    const [fx, fy] = VECTOR[mage.facing];
    const position = { x: b.x + fx * 16, y: b.y - 16 + fy * 8 };
    sparks({ colors: FIRE, count: 2, lifetimeMs: [200, 450], position, shape: { kind: 'ring', radius: 11 }, shrink: true, size: [2, 4], speed: [4, 28] });
  }

  passing = passing.filter((e) => {
    e.age += dtMs;
    if (e.age >= e.life) {
      ecs.destroyEntity(e.id);
      return false;
    }
    const p = e.age / e.life;
    if (p >= 0)
      put(e.id, e.frame(p), e.x, e.y, e.order, e.look(p));
    return true;
  });
}

// Fireplace and candles

const hearthId = ecs.createEntity();
const CANDLES = PROPS.filter(p => p.frame === 'table').map(p => ({ id: ecs.createEntity(), x: (p.x + 1) * U, y: p.y * U + 1 }));
const LIGHTS = [
  { id: ecs.createEntity(), size: 1.4, x: 18 * U, y: 3.6 * U },
  ...CANDLES.map(c => ({ id: ecs.createEntity(), size: 0.75, x: c.x, y: c.y })),
];
function drawLights(now: number): void {
  put(hearthId, `hearth/${Math.floor(now / 1.6) % 4}`, 18 * U, 2.3 * U, -900);
  CANDLES.forEach((c, i) => put(c.id, `candle/${Math.floor(now / 1.7 + i) % 3}`, c.x, c.y, c.y + 21));
  LIGHTS.forEach((l, i) => put(l.id, 'glow', l.x, l.y, 5000, { glow: true, opacity: 0.75 + 0.12 * Math.sin(now * 0.9 + i * 2) + 0.08 * Math.sin(now * 2.3 + i), scale: l.size }));
}

// Camera: opens on the whole map, then zooms in whole screen pixels per art pixel, which is the sharpest

const viewport = createViewport({ height: 600, mode: 'resize', parent: stage, width: 800 });
const ctx = viewport.canvas.getContext('2d')!;
const camera = makeCamera({ limitBottom: BOTTOM * U, limitLeft: 0, limitRight: W * U, limitTop: TOP * U, viewportH: viewport.height, viewportW: viewport.width, x: W * U / 2, y: (TOP + BOTTOM) * U / 2 });
let detail = 0;
let whole = 1;

function setDetail(n: number): void {
  detail = Math.min(8, Math.max(whole, n));
  camera.zoom = detail / viewport.resolution;
}
function fit(): void {
  camera.viewportW = viewport.width;
  camera.viewportH = viewport.height;
  whole = Math.min(viewport.width / (W * U), viewport.height / ((BOTTOM - TOP) * U)) * viewport.resolution;
  setDetail(whole);
  clampCameraToLimits(camera);
}
viewport.onResize(fit);
fit();

let wheel = 0;
stage.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  wheel += ev.deltaY;
  if (Math.abs(wheel) < 60)
    return;
  const at = viewport.projectPointer(ev);
  const before = viewToWorld(at.x, at.y, camera);
  setDetail(wheel < 0 ? Math.floor(detail + 1) : Math.ceil(detail - 1));
  wheel = 0;
  const after = viewToWorld(at.x, at.y, camera);
  camera.x += before.wx - after.wx;
  camera.y += before.wy - after.wy;
  clampCameraToLimits(camera);
}, { passive: false });

let pointer: { x: number; y: number } | null = null;
stage.addEventListener('pointerdown', (ev) => {
  stage.setPointerCapture(ev.pointerId);
  stage.classList.add('dragging');
});
stage.addEventListener('pointerup', () => stage.classList.remove('dragging'));
stage.addEventListener('pointercancel', () => stage.classList.remove('dragging'));
stage.addEventListener('pointerleave', () => pointer = null);
stage.addEventListener('pointermove', (ev) => {
  const at = viewport.projectPointer(ev);
  if (pointer && stage.classList.contains('dragging')) {
    camera.x -= (at.x - pointer.x) / camera.zoom;
    camera.y -= (at.y - pointer.y) / camera.zoom;
    clampCameraToLimits(camera);
  }
  pointer = at;
});

function drawTip(): void {
  let who: Actor | undefined;
  if (pointer && !stage.classList.contains('dragging')) {
    const { wx, wy } = viewToWorld(pointer.x, pointer.y, camera);
    who = world.actors.find((a) => {
      const b = bodies.get(a)!;
      return Math.abs(b.x - wx) < 16 && Math.abs(b.y - 18 - wy) < 32;
    });
  }
  tip.style.display = who ? 'block' : 'none';
  if (!who)
    return;
  const b = bodies.get(who)!;
  const { vx, vy } = worldToView(b.x, b.y - 52, camera);
  tip.style.left = `${vx}px`;
  tip.style.top = `${vy}px`;
  const name = document.createElement('b');
  name.textContent = who.name;
  tip.replaceChildren(name, `, ${who.role.toLowerCase()}: ${who.label}`);
}

function drawGrid(view: { x: number; y: number; zoom: number }): void {
  ctx.save();
  ctx.scale(view.zoom, view.zoom);
  ctx.translate(-view.x, -view.y);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!isFloor(x, y))
        ctx.fillStyle = 'rgba(220,40,40,0.28)';
      else if (world.burning(x, y))
        ctx.fillStyle = 'rgba(255,140,0,0.35)';
      else if (isSeat(x, y))
        ctx.fillStyle = 'rgba(70,150,255,0.35)';
      else if (ground(x, y) === 'door')
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
      else
        continue;
      ctx.fillRect(x * U, y * U, U, U);
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1 / view.zoom;
  ctx.beginPath();
  for (let x = 0; x <= W; x++) {
    ctx.moveTo(x * U, 0);
    ctx.lineTo(x * U, H * U);
  }
  for (let y = 0; y <= H; y++) {
    ctx.moveTo(0, y * U);
    ctx.lineTo(W * U, y * U);
  }
  ctx.stroke();
  ctx.lineWidth = 2;
  for (const a of world.actors) {
    ctx.strokeStyle = '#ffe14d';
    ctx.strokeRect(a.at.x * U + 1, a.at.y * U + 1, U - 2, U - 2);
    if (a.path.length === 0)
      continue;
    const b = bodies.get(a)!;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    for (const t of [a.at, ...a.path])
      ctx.lineTo((t.x + 0.5) * U, (t.y + 0.5) * U);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// The clock: ten world ticks a second, drawn smoothly in between

const clock = new FixedAccumulatorTickSource({ fixedDtMs: 100 });
clock.subscribe(() => world.step());
const renderer = new Canvas2DRenderer();
const frames = new AnimationFrameTickSource();

frames.subscribe(({ deltaMs = 0 }) => {
  const dtMs = Math.min(deltaMs, 250);
  clock.advance(dtMs);
  const now = world.tick + clock.alpha;
  for (const e of world.events) {
    if (e.type === 'boom')
      boom(e.at);
  }
  world.events = [];

  for (const [a, b] of bodies)
    drawActor(a, b, now);
  drawLights(now);
  drawEffects(now, dtMs);
  systems.run({ dtMs, world: ecs });
  ecs.endOfTick();

  shake = Math.max(0, shake - dtMs * 0.022);
  camera.offsetX = (Math.random() - 0.5) * shake;
  camera.offsetY = (Math.random() - 0.5) * shake;
  const { resolution } = viewport;
  const snap = resolution * camera.zoom;
  const view = cameraToView(camera);
  view.x = Math.round(view.x * snap) / snap;
  view.y = Math.round(view.y * snap) / snap;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // The colour of the grass, so the lawn goes on past the edge of the map
  ctx.fillStyle = '#2f8136';
  ctx.fillRect(0, 0, viewport.canvas.width, viewport.canvas.height);
  ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
  ctx.imageSmoothingEnabled = !Number.isInteger(detail);
  for (const [, b] of bodies) {
    const pos = positions.get(b.body)!;
    positions.set(b.body, { x: Math.round(pos.x * snap) / snap, y: Math.round(pos.y * snap) / snap });
  }
  renderer.render({ atlases, ctx2d: ctx, view, world: ecs });
  if (showGrid)
    drawGrid(view);
  drawTip();
  fireButton.disabled = world.casting;
});

// Controls

fireButton.addEventListener('click', () => world.requestFireball());
$<HTMLInputElement>('#grid').addEventListener('change', ev => showGrid = (ev.target as HTMLInputElement).checked);
const credits = $<HTMLDialogElement>('#credits');
$('#credits pre').textContent = [packCredits, tavernCredits, wallCredits, floorCredits, terrainCredits, characterCredits].join('\n\n');
$('#show-credits').addEventListener('click', () => credits.showModal());

void loadArt().then(() => {
  dress();
  frames.start();
});
