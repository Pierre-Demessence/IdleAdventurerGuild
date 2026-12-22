import type { Archetype } from '../character/archetypes.ts';

import { simpleComponent } from '@pierre/ecs/component-store';

export interface Identity {
  archetype: Archetype;
  /** Which of their class's sheets they are drawn with. */
  look: number;
  name: string;
}

export const IdentityDef = simpleComponent<Identity>('identity', {
  archetype: 'string',
  look: 'number',
  name: 'string',
});
