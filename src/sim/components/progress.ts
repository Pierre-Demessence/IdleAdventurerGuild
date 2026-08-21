import { simpleComponent } from '@pierre/ecs/component-store';

export interface Progress {
  level: number;
  xp: number;
}

export const ProgressDef = simpleComponent<Progress>('progress', {
  level: 'number',
  xp: 'number',
});
