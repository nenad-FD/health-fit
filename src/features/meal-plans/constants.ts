export const DAYS = ['Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota', 'Nedelja'];
/** Obroci: [naziv, ikonica] */
export const MEALS: [string, string][] = [['Doručak', 'ph:coffee-duotone'], ['Užina', 'ph:orange-duotone'], ['Ručak', 'ph:bowl-steam-duotone'], ['Popodnevna užina', 'ph:nut-duotone'], ['Večera', 'ph:moon-stars-duotone']];
export const SLOTS = MEALS.map(([n]) => n);
export const DEFAULT_SLOTS = ['Doručak', 'Užina', 'Ručak', 'Večera'];
