/** Those who work at the guild: on the map, never on the roster. */
export type StaffRole = 'keeper' | 'shopkeeper';

export const STAFF_NAMES: Readonly<Record<StaffRole, string>> = { keeper: 'Marta', shopkeeper: 'Osric' };
