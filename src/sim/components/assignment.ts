import { simpleComponent } from '@pierre/ecs/component-store';

/**
 * Links an on-quest adventurer to its quest entity. Party membership is derived
 * by querying assignments for a questId — no arrays stored in components.
 */
export interface Assignment {
  questId: number;
}

export const AssignmentDef = simpleComponent<Assignment>('assignment', {
  questId: 'number',
});
