import type { Stats } from '../character/derive.ts';

import { simpleComponent } from '@pierre/ecs/component-store';

export const StatsDef = simpleComponent<Stats>('stats', {
  dex: 'number',
  int: 'number',
  str: 'number',
  vit: 'number',
});
