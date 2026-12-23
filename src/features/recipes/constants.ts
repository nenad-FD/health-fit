import type { RecipeField, Tone } from '@/types';

// Kategorije recepata: [ikonica, boja]
export const RECIPE_CATS: Record<string, [string, Tone]> = { 'Doručak': ['ph:coffee-duotone', 'warning'], 'Užina': ['ph:cookie-duotone', 'secondary'], 'Glavno jelo': ['ph:fork-knife-duotone', 'primary'], 'Supe i čorbe': ['ph:cooking-pot-duotone', 'info'], 'Napici': ['ph:pint-glass-duotone', 'success'], 'Dodaci': ['ph:jar-duotone', 'error'] };
// Recepti prilagođeni jednom klijentu: plan čuva samo izmenjena polja, ostalo dolazi iz biblioteke.
// alias = naziv iz biblioteke, da obrok koji pominje originalni naziv i dalje nađe recept.
export const RECIPE_FIELDS = ['name', 'ingredients', 'steps', 'note'] as const satisfies readonly RecipeField[];
export const CHEF = 'ph:chef-hat-duotone';
