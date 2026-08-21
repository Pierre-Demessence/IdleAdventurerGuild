import { simpleComponent } from '@pierre/ecs/component-store';

/**
 * A guild adventurer — the star of the simulation. Slice 0 keeps this
 * deliberately thin; stats, class, traits, equipment and relationships
 * arrive in later slices (see docs/ideas.md).
 */
export interface Adventurer {
  hp: number;
  level: number;
  maxHp: number;
  name: string;
}

export const AdventurerDef = simpleComponent<Adventurer>('adventurer', {
  hp: 'number',
  level: 'number',
  maxHp: 'number',
  name: 'string',
});
