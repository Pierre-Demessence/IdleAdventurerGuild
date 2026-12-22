import type { Camera } from '@pierre/ecs/modules/camera';
import type { Viewport } from '@pierre/ecs/modules/viewport';
import { cameraViewRect, viewToWorld } from '@pierre/ecs/modules/camera';
import { describe, expect, it } from 'vitest';

import { groundAt, MAP_HEIGHT, MAP_WIDTH } from '../sim/place/guild-map.ts';
import { DRAG_THRESHOLD, followPointers, makeGuildCamera, openView, steerCamera, wheelZoom, zoomAt } from './camera.ts';
import { TILE } from './canvas.ts';

const WIDTH = MAP_WIDTH * TILE;
const HEIGHT = MAP_HEIGHT * TILE;

function opened(viewportW: number, viewportH: number): Camera {
  const camera = makeGuildCamera(viewportW, viewportH);
  openView(camera);
  return camera;
}

const desktop = (): Camera => opened(1080, 620);
const phone = (): Camera => opened(364, 354);

/** A camera steered over a stage and a viewport that have only what steering uses. */
function steered(width: number, height: number) {
  const stage = Object.assign(new EventTarget(), { dataset: {}, setPointerCapture: () => {} });
  let resized = (): void => {};
  const viewport = {
    height,
    onResize: (listener: () => void) => { resized = listener; },
    projectPointer: ({ clientX, clientY }: PointerEvent) => ({ x: clientX, y: clientY }),
    width,
  };
  const camera = makeGuildCamera(width, height);
  const clicks: number[] = [];
  steerCamera(stage as unknown as HTMLElement, viewport as unknown as Viewport, camera, new AbortController().signal, at => clicks.push(at.x));
  return {
    camera,
    clicks,
    pointer(type: string, clientX: number, pointerId = 1): void {
      stage.dispatchEvent(Object.assign(new Event(type), { button: 0, clientX, clientY: 100, pointerId }));
    },
    resize(toWidth: number, toHeight: number): void {
      Object.assign(viewport, { height: toHeight, width: toWidth });
      resized();
    },
  };
}

describe('the camera', () => {
  it('opens on the whole map where it can be read', () => {
    const camera = desktop();
    const view = cameraViewRect(camera);
    expect(view.x).toBeLessThanOrEqual(0);
    expect(view.y).toBeLessThanOrEqual(0);
    expect(view.x + view.w).toBeGreaterThanOrEqual(WIDTH);
    expect(view.y + view.h).toBeGreaterThanOrEqual(HEIGHT);
  });

  it('opens on the tavern at a readable size on a phone', () => {
    const camera = phone();
    const view = cameraViewRect(camera);
    expect(camera.zoom).toBeGreaterThanOrEqual(2 / 3);
    expect(groundAt(Math.floor(camera.x / TILE), Math.floor(camera.y / TILE))).toBe('tavern');
    // Nothing of the rooms west of the tavern but the wall it shares with the hall.
    expect(view.x).toBeGreaterThanOrEqual(28 * TILE - 0.01);
  });

  it('keeps what is under the pointer there while zooming', () => {
    const camera = desktop();
    const before = viewToWorld(700, 300, camera);
    zoomAt(camera, 2, 700, 300);
    const after = viewToWorld(700, 300, camera);
    expect(camera.zoom).toBe(2);
    expect(after.wx).toBeCloseTo(before.wx);
    expect(after.wy).toBeCloseTo(before.wy);
  });

  it('zooms between the whole map and three times the art', () => {
    const camera = phone();
    zoomAt(camera, 0, 0, 0);
    expect(camera.zoom).toBeCloseTo(364 / WIDTH);
    zoomAt(camera, 100, 0, 0);
    expect(camera.zoom).toBe(3);
  });

  it('steps the wheel to whole screen pixels per pixel of the art', () => {
    expect(wheelZoom(0.735, 1, true)).toBe(1);
    expect(wheelZoom(1, 1, true)).toBe(2);
    expect(wheelZoom(1, 2, false)).toBe(0.5);
    expect(wheelZoom(0.735, 2, false)).toBe(0.5);
  });

  it('moves the map with a drag, and stops at its edge', () => {
    const camera = phone();
    const under = viewToWorld(100, 100, camera);
    followPointers(camera, [{ x: 100, y: 100 }], [{ x: 150, y: 100 }]);
    expect(viewToWorld(150, 100, camera).wx).toBeCloseTo(under.wx);
    followPointers(camera, [{ x: 0, y: 0 }], [{ x: -5000, y: 0 }]);
    const view = cameraViewRect(camera);
    expect(view.x + view.w).toBeCloseTo(WIDTH);
  });

  it('zooms as two pointers pinch apart, about the point between them', () => {
    const camera = phone();
    const zoom = camera.zoom;
    const under = viewToWorld(180, 170, camera);
    followPointers(camera, [{ x: 130, y: 170 }, { x: 230, y: 170 }], [{ x: 80, y: 170 }, { x: 280, y: 170 }]);
    expect(camera.zoom).toBeCloseTo(zoom * 2);
    expect(viewToWorld(180, 170, camera).wx).toBeCloseTo(under.wx);
  });

  it('frames the map anew on a resize while the player has not moved it', () => {
    const { camera, resize } = steered(1080, 620);
    resize(364, 354);
    const { x, y, zoom } = phone();
    expect(camera).toMatchObject({ x, y, zoom });
  });

  it('takes a press that barely strays for a click, and leaves the map where it is', () => {
    const { camera, clicks, pointer } = steered(364, 354);
    const { x } = camera;
    pointer('pointerdown', 100);
    pointer('pointermove', 100 + DRAG_THRESHOLD);
    pointer('pointerup', 100 + DRAG_THRESHOLD);

    expect(clicks).toEqual([100]);
    expect(camera.x).toBe(x);
  });

  it('never takes a drag for a click, even one that comes back to where it started', () => {
    const { camera, clicks, pointer } = steered(364, 354);
    const { x } = camera;
    pointer('pointerdown', 100);
    pointer('pointermove', 101 + DRAG_THRESHOLD);
    expect(camera.x).toBeLessThan(x);
    pointer('pointermove', 100);
    pointer('pointerup', 100);

    expect(clicks).toEqual([]);
  });

  it('takes neither a pinch nor a cancelled press for a click', () => {
    const { clicks, pointer } = steered(364, 354);
    pointer('pointerdown', 100);
    pointer('pointerdown', 200, 2);
    pointer('pointerup', 200, 2);
    pointer('pointerup', 100);
    pointer('pointerdown', 100);
    pointer('pointercancel', 100);

    expect(clicks).toEqual([]);
  });

  it('keeps the view on a resize once the player has moved it', () => {
    const { camera, pointer, resize } = steered(364, 354);
    pointer('pointerdown', 100);
    pointer('pointermove', 150);
    const { x, y, zoom } = camera;
    expect(x).toBeLessThan(phone().x);
    resize(364, 300);
    expect(camera).toMatchObject({ viewportH: 300, x, y, zoom });
  });
});
