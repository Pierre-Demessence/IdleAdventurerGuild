import type { Facing } from '../place/guild-map.ts';

import { simpleComponent } from '@pierre/ecs/component-store';

/** `drink` is a sip: sitting, with what is held raised to the mouth. */
export type Pose = 'drink' | 'sit' | 'stand' | 'walk';

export type Held = 'mug' | 'nothing';

/** Where someone on the map is and how they hold themself. */
export interface Body {
  facing: Facing;
  /** The tile the last step left, for a drawing to glide from. */
  fromX: number;
  fromY: number;
  held: Held;
  pose: Pose;
  /** The tick the pose was taken up. */
  poseSince: number;
  /** The tick the last step began, and how many ticks it lasts. */
  stepStart: number;
  stepTicks: number;
  /** The tile taken, from the moment a step onto it begins. */
  x: number;
  y: number;
}

export const BodyDef = simpleComponent<Body>('body', {
  facing: 'string',
  fromX: 'number',
  fromY: 'number',
  held: 'string',
  pose: 'string',
  poseSince: 'number',
  stepStart: 'number',
  stepTicks: 'number',
  x: 'number',
  y: 'number',
});
