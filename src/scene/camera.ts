/**
 * Where the player looks. The camera opens on the whole guild, or on the tavern where the
 * whole would be too small to read, and is moved by drag, wheel and pinch.
 */
import type { Camera } from '@pierre/ecs/modules/camera';
import type { Viewport } from '@pierre/ecs/modules/viewport';

import { clampCameraToLimits, makeCamera, viewToWorld } from '@pierre/ecs/modules/camera';

import { groundAt, MAP_HEIGHT, MAP_WIDTH } from '../sim/place/guild-map.ts';
import { TILE } from './canvas.ts';

const WIDTH = MAP_WIDTH * TILE;
const HEIGHT = MAP_HEIGHT * TILE;

// Zooms are CSS pixels per pixel of the art.

/** Fitted smaller than this, as on a phone, the whole map cannot be read. */
const WHOLE_MIN = 0.5;
const TAVERN_MIN = 2 / 3;
const TAVERN_MAX = 1;
const MAX_ZOOM = 3;

/** How far a pressed pointer may stray, in CSS pixels, and still click or tap rather than drag. */
export const DRAG_THRESHOLD = 8;

/** How far a wheel turns for one step of zoom; a trackpad gets there in several events. */
const WHEEL_STEP = 60;
const WHEEL_LINE = 20;

export interface Point { readonly x: number; readonly y: number }

/** The tavern and the front of its north wall, in world units. */
function tavernBox(): { h: number; w: number; x: number; y: number } {
  let [left, right, top, bottom] = [MAP_WIDTH, 0, MAP_HEIGHT, 0];
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      if (groundAt(x, y) !== 'tavern')
        continue;
      [left, right] = [Math.min(left, x), Math.max(right, x)];
      [top, bottom] = [Math.min(top, y), Math.max(bottom, y)];
    }
  }
  while (groundAt(right, top - 1) === 'face')
    top--;
  return { h: (bottom + 1 - top) * TILE, w: (right + 1 - left) * TILE, x: left * TILE, y: top * TILE };
}

const TAVERN = tavernBox();

function wholeZoom({ viewportH, viewportW }: Camera): number {
  return Math.min(viewportW / WIDTH, viewportH / HEIGHT);
}

/** A camera that never shows past the map, unless the map is smaller than the view. */
export function makeGuildCamera(viewportW: number, viewportH: number): Camera {
  return makeCamera({ limitBottom: HEIGHT, limitLeft: 0, limitRight: WIDTH, limitTop: 0, viewportH, viewportW, x: WIDTH / 2, y: HEIGHT / 2 });
}

/** Frames the map as it opens, for the space there is. */
export function openView(camera: Camera): void {
  const whole = wholeZoom(camera);
  if (whole >= WHOLE_MIN) {
    camera.zoom = whole;
    camera.x = WIDTH / 2;
    camera.y = HEIGHT / 2;
  }
  else {
    const fit = Math.min(camera.viewportW / TAVERN.w, camera.viewportH / TAVERN.h);
    camera.zoom = Math.min(TAVERN_MAX, Math.max(TAVERN_MIN, fit));
    camera.x = TAVERN.x + TAVERN.w / 2;
    camera.y = TAVERN.y + TAVERN.h / 2;
  }
  clampCameraToLimits(camera);
}

/** Zooms no further out than the whole map, keeping what is under (`vx`, `vy`) where it is. */
export function zoomAt(camera: Camera, zoom: number, vx: number, vy: number): void {
  const whole = wholeZoom(camera);
  const before = viewToWorld(vx, vy, camera);
  camera.zoom = Math.min(Math.max(whole, MAX_ZOOM), Math.max(whole, zoom));
  const after = viewToWorld(vx, vy, camera);
  camera.x += before.wx - after.wx;
  camera.y += before.wy - after.wy;
  clampCameraToLimits(camera);
}

/** The zoom a turn of the wheel goes to: whole screen pixels per pixel of the art, the sharpest. */
export function wheelZoom(zoom: number, resolution: number, inward: boolean): number {
  const detail = Math.round(zoom * resolution * 1000) / 1000;
  return (inward ? Math.floor(detail + 1) : Math.ceil(detail - 1)) / resolution;
}

/** The middle of the first two pointers held, and how far apart they are. */
function grip([a, b = a]: readonly Point[]): Point & { spread: number } {
  return { spread: Math.hypot(b!.x - a!.x, b!.y - a!.y), x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 };
}

/** Moves the camera as the held pointers moved: one drags the map, two also pinch it. */
export function followPointers(camera: Camera, before: readonly Point[], after: readonly Point[]): void {
  const from = grip(before);
  const to = grip(after);
  camera.x -= (to.x - from.x) / camera.zoom;
  camera.y -= (to.y - from.y) / camera.zoom;
  clampCameraToLimits(camera);
  if (from.spread > 0 && to.spread > 0)
    zoomAt(camera, camera.zoom * to.spread / from.spread, to.x, to.y);
}

/**
 * Keeps the camera to the size of `viewport` and lets the player move it over `stage`,
 * until `signal` aborts. A resize frames the map anew only while the player has not moved it.
 * `onClick` hears of each press that was not a drag, at its point in the viewport.
 */
export function steerCamera(stage: HTMLElement, viewport: Viewport, camera: Camera, signal: AbortSignal, onClick: (at: Point, pointerType: string) => void = () => {}): void {
  let moved = false;
  function resize(): void {
    camera.viewportW = viewport.width;
    camera.viewportH = viewport.height;
    if (moved)
      zoomAt(camera, camera.zoom, viewport.width / 2, viewport.height / 2);
    else
      openView(camera);
  }
  viewport.onResize(resize);
  resize();

  const held = new Map<number, Point>();
  /** Where the only pointer held was pressed, for as long as it may still be a click. */
  let press: Point | undefined;
  function release({ pointerId, pointerType, type }: PointerEvent): void {
    if (!held.delete(pointerId))
      return;
    if (press && type === 'pointerup')
      onClick(press, pointerType);
    press = undefined;
    if (held.size === 0)
      delete stage.dataset.dragging;
  }

  stage.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0)
      return;
    // Or a drag that leaves the map selects the page's text.
    ev.preventDefault();
    stage.setPointerCapture(ev.pointerId);
    const at = viewport.projectPointer(ev);
    // A second finger makes it a pinch.
    press = held.size === 0 ? at : undefined;
    held.set(ev.pointerId, at);
    stage.dataset.dragging = '';
  }, { signal });
  stage.addEventListener('pointermove', (ev) => {
    if (!held.has(ev.pointerId))
      return;
    const at = viewport.projectPointer(ev);
    // The map stays put under a shaky click; a drag then catches up from where it was pressed.
    if (press && Math.hypot(at.x - press.x, at.y - press.y) <= DRAG_THRESHOLD)
      return;
    press = undefined;
    const before = [...held.values()];
    held.set(ev.pointerId, at);
    moved = true;
    followPointers(camera, before, [...held.values()]);
  }, { signal });
  stage.addEventListener('pointerup', release, { signal });
  stage.addEventListener('pointercancel', release, { signal });

  let turned = 0;
  stage.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    turned += ev.deltaMode === WheelEvent.DOM_DELTA_LINE ? ev.deltaY * WHEEL_LINE : ev.deltaY;
    if (Math.abs(turned) < WHEEL_STEP)
      return;
    const at = viewport.projectPointer(ev);
    moved = true;
    zoomAt(camera, wheelZoom(camera.zoom, viewport.resolution, turned < 0), at.x, at.y);
    turned = 0;
  }, { passive: false, signal });
}
