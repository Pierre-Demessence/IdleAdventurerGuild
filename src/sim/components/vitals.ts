import { simpleComponent } from '@pierre/ecs/component-store';

export interface Vitals {
  hp: number;
  maxHp: number;
}

export const VitalsDef = simpleComponent<Vitals>('vitals', {
  hp: 'number',
  maxHp: 'number',
});
