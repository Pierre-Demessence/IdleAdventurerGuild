/**
 * PROTOTYPE: throwaway page that settles the look for S5 (docs/roadmap.md). It draws one
 * World in two looks. The engine gives the paths, camera, canvas, sprites and particles.
 */
import type { EntityId } from '@pierre/ecs';
import type { BurstConfig } from '@pierre/ecs/modules/particles';
import type { Canvas } from './cast.ts';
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

import { drawPixel } from './art-pixel.ts';
import { drawToken } from './art-token.ts';
import { noise } from './cast.ts';
import { ground, H, isFloor, isSeat, PROPS, W, World } from './world.ts';

/** World units per tile. A pixel-art pixel is 2 units, a token-art pixel a third of one. */
const U = 32;
type LookName = 'pixel' | 'token';
const ART = {
  pixel: { draw: drawPixel, scale: 2 },
  token: { draw: drawToken, scale: 1 / 3 },
};

let look: LookName = location.hash === '#pixel' ? 'pixel' : 'token';
let showGrid = false;

const $ = <T extends HTMLElement>(sel: string): T => document.querySelector<T>(sel)!;
const stage = $('#stage');
const tip = $('#tip');
const fireButton = $<HTMLButtonElement>('#fireball');

// Pictures: drawn on first use, one set per look

const cache = new Map<string, Canvas>();
function art(frame: string): Canvas {
  const k = `${look}:${frame}`;
  let c = cache.get(k);
  if (!c) {
    c = ART[look].draw(frame);
    cache.set(k, c);
  }
  return c;
}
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
  const s = ART[look].scale;
  positions.set(id, { x, y });
  orders.set(id, { value: order });
  renderables.set(id, {
    anchor: o.corner ? 'top-left' : 'center',
    atlas: 'art',
    blendMode: o.glow ? 'lighter' : undefined,
    dh: c.height * s,
    dw: c.width * s,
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
  put(mapId, 'map', 0, 0, -1000, { corner: true });
  PROPS.forEach((p, i) => {
    // A pixel chair seen from behind hides the back of whoever sits on it; a token covers its chair.
    const over = look === 'pixel' && p.frame === 'chair/up';
    put(propIds[i]!, p.frame, p.x * U, (p.y - 1) * U, p.y * U + (over ? 28 : p.seat ? 0 : 20), { corner: true });
  });
}

// Characters

interface Body { bang: EntityId; body: EntityId; mug: EntityId; pip: EntityId; shadow: EntityId; steps: number; lastStep: number; x: number; y: number }
const bodies = new Map<Actor, Body>(world.actors.map(a => [a, {
  bang: ecs.createEntity(),
  body: ecs.createEntity(),
  lastStep: 0,
  mug: ecs.createEntity(),
  pip: ecs.createEntity(),
  shadow: ecs.createEntity(),
  steps: 0,
  x: 0,
  y: 0,
}]));

const VECTOR: Record<Dir, [number, number]> = { down: [0, 1], left: [-1, 0], right: [1, 0], up: [0, -1] };
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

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

  if (look === 'pixel') {
    const step = a.pose === 'walk' ? (b.steps % 2) * 2 + (p < 0.5 ? 0 : 1) : 0;
    put(b.shadow, 'shadow', b.x, b.y + 11, -100);
    put(b.body, `actor/${a.id}/${a.pose}/${step}/${a.facing}/${a.mug ? 1 : 0}`, b.x, b.y - 16, order);
    hide(b.mug);
    hide(b.pip);
  }
  else {
    const seated = a.pose === 'sit' || a.pose === 'drink';
    const size = (a.id === 'dwarf' ? 0.86 : 0.95) * (seated ? lerp(1, 0.86, a.pose === 'drink' ? 1 : clamp01(inPose / 3)) : 1);
    let angle = 0;
    let hop = 0;
    let sip = 0;
    if (a.pose === 'walk') {
      hop = Math.sin(p * Math.PI) * 2.6;
      angle = Math.sin(p * Math.PI) * (b.steps % 2 ? 0.1 : -0.1);
    }
    else if (a.pose === 'drink') {
      sip = Math.sin(clamp01(inPose / 11) * Math.PI) ** 0.5;
      angle = -0.22 * sip;
    }
    else if (a.pose === 'cast') {
      hop = 3;
      angle = Math.sin(now * 5) * 0.07;
    }
    else if (a.label.startsWith('reading')) {
      angle = Math.sin(now / 5) * 0.06;
    }
    put(b.shadow, 'shadow', b.x + 1.5, b.y + 3 + hop * 0.4, -100, { scale: size * 0.95 });
    put(b.body, `actor/${a.id}`, b.x, b.y - hop, order, { angle, scale: size * (a.pose === 'cast' ? 1.08 : 1) });
    put(b.pip, 'pip', b.x + fx * 17.5 * size, b.y - hop + fy * 17.5 * size, order + 0.1, { angle: Math.atan2(fy, fx), scale: size });
    if (a.mug) {
      const ahead = lerp(12, 5, sip);
      const aside = lerp(11, 0, sip);
      put(b.mug, 'mug', b.x + fx * ahead - fy * aside, b.y - hop + fy * ahead + fx * aside + sip * 4, order + 0.2, { angle: -0.6 * sip });
    }
    else {
      hide(b.mug);
    }
  }
  if (now < a.alarmUntil - 4)
    put(b.bang, 'bang', b.x, b.y - (look === 'pixel' ? 56 : 27) - Math.abs(Math.sin(now * 0.9)) * 3, 7000);
  else
    hide(b.bang);
}

// Effects: a projectile, a burst and a patch of burning ground

interface Passing { id: EntityId; frame: string; x: number; y: number; order: number; age: number; life: number; look: (p: number) => SpriteOptions }
let passing: Passing[] = [];
function pass(frame: string, at: Tile, order: number, life: number, at01: (p: number) => SpriteOptions): void {
  passing.push({ age: 0, frame, id: ecs.createEntity(), life, look: at01, order, x: (at.x + 0.5) * U, y: (at.y + 0.5) * U });
}

/** The engine's burst makes square particles; give them this look's dot instead. */
function sparks(config: BurstConfig, glow = true): void {
  for (const id of burst(ecs, { fadeOut: true, renderOrder: 6000, ...config })) {
    const r = renderables.get(id)!;
    if (r.kind !== 'rect')
      continue;
    const size = look === 'pixel' ? Math.max(1, Math.round(r.w / 2)) * 2 : r.w * 2.1;
    renderables.set(id, { atlas: 'art', blendMode: glow && look === 'token' ? 'lighter' : undefined, dh: size, dw: size, frame: `dot/${r.fill}`, kind: 'sprite' });
  }
}

const FIRE = ['#ffd75a', '#f47b20', '#e2481f', '#fff0b0'];
const SMOKE = ['#4a4048', '#5d5158', '#38303a'];
let shake = 0;

function boom(at: Tile): void {
  const position = { x: (at.x + 0.5) * U, y: (at.y + 0.5) * U };
  shake = 7;
  pass('glow', at, 5900, 420, p => ({ glow: true, opacity: 1 - p, scale: (look === 'pixel' ? 2 : 3) * (0.6 + p) }));
  pass('ring', at, 5950, 380, p => ({ opacity: 1 - p, scale: 0.15 + 1.35 * Math.sqrt(p) }));
  pass('glow', at, 5800, 6800, p => ({ glow: true, opacity: Math.min(1, (1 - p) * 3) * (0.8 + 0.2 * Math.sin(p * 190)), scale: 2.1 }));
  sparks({ colors: SMOKE, count: 22, damping: 2, gravity: { x: 0, y: -45 }, lifetimeMs: [700, 1700], position, shape: { kind: 'circle', radius: 26 }, shrink: { to: 1.9 }, size: [8, 15], speed: [15, 70] }, false);
  sparks({ colors: FIRE, count: 70, damping: 2.6, lifetimeMs: [260, 760], position, shrink: true, size: [5, 13], speed: [70, 330] });
  sparks({ colors: ['#fff0b0', '#ffd75a'], count: 26, damping: 1, gravity: { x: 0, y: 260 }, lifetimeMs: [400, 950], position, size: [2, 4], speed: [120, 300] });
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
      pass('scorch', f, -300, 15000, p => ({ opacity: Math.min(1, p * 30, (1 - p) * 2.5) }));
    }
    const grow = clamp01((now - f.start) / 3) * clamp01((f.end - now) / 12);
    const step = Math.floor(now / 1.3 + noise(f.x, f.y) * 6) % 6;
    put(id, `flame/${step}`, (f.x + 0.5) * U, f.y * U + 8 + (1 - grow) * 14, f.y * U + 27, { scale: 0.35 + 0.75 * grow });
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
    sparks({ angle: -Math.PI / 2, colors: FIRE, count: 2, lifetimeMs: [500, 1100], position: { x: (f.x + 0.5) * U, y: (f.y + 0.4) * U }, shape: { kind: 'circle', radius: 12 }, shrink: true, size: [3, 6], speed: [25, 65], spread: 0.35 });
    sparks({ angle: -Math.PI / 2, colors: SMOKE, count: 1, lifetimeMs: [900, 1500], position: { x: (f.x + 0.5) * U, y: f.y * U }, shrink: { to: 1.7 }, size: [6, 10], speed: [18, 40], spread: 0.4 }, false);
  }

  // Projectile
  const ball = world.ball;
  if (ball) {
    const p = clamp01((now - ball.start) / ball.ticks);
    const x = (lerp(ball.from.x, ball.to.x, p) + 0.5) * U;
    const y = (lerp(ball.from.y, ball.to.y, p) + 0.5) * U - 14 * (1 - p) - Math.sin(p * Math.PI) * 14;
    put(ballId, 'fireball', x, y, 6100, { angle: look === 'pixel' ? 0 : now, scale: 1 + 0.12 * Math.sin(now * 9) });
    put(ballGlowId, 'glow', x, y + 10, 5800, { glow: true, scale: 1 });
    const angle = Math.atan2(ball.from.y - ball.to.y, ball.from.x - ball.to.x);
    sparks({ angle, colors: FIRE, count: 3, lifetimeMs: [180, 480], position: { x, y }, shape: { kind: 'circle', radius: 4 }, shrink: true, size: [4, 9], speed: [20, 90], spread: 0.5 });
  }
  else {
    hide(ballId);
    hide(ballGlowId);
  }

  const mage = world.actors.find(a => a.id === 'mage')!;
  if (mage.pose === 'cast' && !ball && mage.label.startsWith('casting')) {
    const b = bodies.get(mage)!;
    const side = look === 'token' || mage.facing === 'left' ? -1 : 1;
    const position = look === 'pixel' ? { x: b.x + side * 11, y: b.y - 40 } : { x: b.x, y: b.y };
    sparks({ colors: FIRE, count: 2, lifetimeMs: [200, 450], position, shape: { kind: 'ring', radius: look === 'pixel' ? 7 : 19 }, shrink: true, size: [3, 7], speed: [4, 28] });
  }

  passing = passing.filter((e) => {
    e.age += dtMs;
    if (e.age >= e.life) {
      ecs.destroyEntity(e.id);
      return false;
    }
    put(e.id, e.frame, e.x, e.y, e.order, e.look(e.age / e.life));
    return true;
  });
}

// Fireplace and candles

const HEARTH = [17.65, 18.35].map(x => ({ id: ecs.createEntity(), x }));
const LIGHTS = [
  { id: ecs.createEntity(), size: 1.4, x: 18, y: 4.3 },
  ...PROPS.filter(p => p.frame === 'table').map(p => ({ id: ecs.createEntity(), size: 0.75, x: p.x + 1, y: p.y + 0.4 })),
];
function drawLights(now: number): void {
  HEARTH.forEach((h, i) => put(h.id, `flame/${Math.floor(now / 1.4 + i * 3) % 6}`, h.x * U, 2.2 * U, 97, { scale: 0.8 }));
  LIGHTS.forEach((l, i) => put(l.id, 'glow', l.x * U, l.y * U, 5000, { glow: true, opacity: 0.75 + 0.12 * Math.sin(now * 0.9 + i * 2) + 0.08 * Math.sin(now * 2.3 + i), scale: l.size }));
}

// Camera: the zoom moves in whole screen pixels per art pixel, which keeps the pixel look crisp

const viewport = createViewport({ height: 600, mode: 'resize', parent: stage, width: 800 });
const ctx = viewport.canvas.getContext('2d')!;
const camera = makeCamera({ limitBottom: H * U, limitLeft: 0, limitRight: W * U, limitTop: 0, viewportH: viewport.height, viewportW: viewport.width, x: W * U / 2, y: H * U / 2 });
let detail = 0;

function setDetail(n: number): void {
  detail = Math.min(16, Math.max(1, n));
  camera.zoom = detail / (2 * viewport.resolution);
}
function fit(): void {
  camera.viewportW = viewport.width;
  camera.viewportH = viewport.height;
  setDetail(Math.floor(Math.min(viewport.width / (W * U), viewport.height / (H * U)) * viewport.resolution * 2));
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
  setDetail(detail - Math.sign(wheel));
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
    const reach = look === 'pixel' ? 14 : 0;
    who = world.actors.find((a) => {
      const b = bodies.get(a)!;
      return Math.abs(b.x - wx) < 16 && Math.abs(b.y - reach - wy) < 16 + reach;
    });
  }
  tip.style.display = who ? 'block' : 'none';
  if (!who)
    return;
  const b = bodies.get(who)!;
  const { vx, vy } = worldToView(b.x, b.y - (look === 'pixel' ? 50 : 22), camera);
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
  ctx.fillStyle = '#15111a';
  ctx.fillRect(0, 0, viewport.canvas.width, viewport.canvas.height);
  ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
  ctx.imageSmoothingEnabled = look === 'token';
  ctx.imageSmoothingQuality = 'high';
  if (look === 'pixel') {
    for (const [, b] of bodies) {
      const pos = positions.get(b.body)!;
      positions.set(b.body, { x: Math.round(pos.x * snap) / snap, y: Math.round(pos.y * snap) / snap });
    }
  }
  renderer.render({ atlases, ctx2d: ctx, view, world: ecs });
  if (showGrid)
    drawGrid(view);
  drawTip();
  fireButton.disabled = world.casting;
});

// Controls

for (const input of document.querySelectorAll<HTMLInputElement>('input[name=look]')) {
  input.checked = input.value === look;
  input.addEventListener('change', () => {
    look = input.value as LookName;
    history.replaceState(null, '', `#${look}`);
    dress();
  });
}
fireButton.addEventListener('click', () => world.requestFireball());
$<HTMLInputElement>('#grid').addEventListener('change', ev => showGrid = (ev.target as HTMLInputElement).checked);

dress();
frames.start();
