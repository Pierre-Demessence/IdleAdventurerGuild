import { simpleComponent } from '@pierre/ecs/component-store';

export type ActivityState = 'idle' | 'onQuest' | 'resting';

export interface Activity {
  state: ActivityState;
}

export const ActivityDef = simpleComponent<Activity>('activity', {
  state: 'string',
});
