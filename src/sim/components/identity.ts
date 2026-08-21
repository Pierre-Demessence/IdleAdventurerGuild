import type { Archetype } from '../character/archetypes.ts';

import { simpleComponent } from '@pierre/ecs/component-store';

export interface Identity {
  archetype: Archetype;
  name: string;
}

export const IdentityDef = simpleComponent<Identity>('identity', {
  archetype: 'string',
  name: 'string',
});
