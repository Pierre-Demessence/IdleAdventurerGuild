/** How each adventurer looks: one of the sheets drawn for their class. */

/** The looks each class has a sheet for, as `tools/compose-characters.py` composes them. */
export const LOOKS = 6;

const ALL: readonly number[] = Array.from({ length: LOOKS }, (_, look) => look);

/** The looks the fewest of a class wear, for a newcomer to draw from. */
export function rarestLooks(worn: readonly number[]): number[] {
  const counts = ALL.map(look => worn.filter(other => other === look).length);
  const fewest = Math.min(...counts);
  return ALL.filter(look => counts[look] === fewest);
}

/**
 * The looks a class should wear, given in the order its members joined. Once it is
 * few enough for all to differ, whoever shares a look with an earlier member takes
 * one nobody wears.
 */
export function apart(worn: readonly number[]): number[] {
  if (worn.length > LOOKS)
    return [...worn];
  const unworn = ALL.filter(look => !worn.includes(look));
  return worn.map((look, i) => (worn.indexOf(look) === i ? look : unworn.shift()!));
}
