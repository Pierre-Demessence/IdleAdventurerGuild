import { simpleComponent } from '@pierre/ecs/component-store';

/** An adventurer's personal purse — their cut of quest rewards, spent on gear. */
export interface Wallet {
  gold: number;
}

export const WalletDef = simpleComponent<Wallet>('wallet', {
  gold: 'number',
});
