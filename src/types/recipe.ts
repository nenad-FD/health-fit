import type { ID } from './common';

export type RecipeCategory = 'Doručak' | 'Užina' | 'Glavno jelo' | 'Supe i čorbe' | 'Napici' | 'Dodaci';
export type Recipe = { id: ID; name: string; cat: string; time: number | string; serves: number | string; img: string; ingredients: string[]; steps: string; note: string };
/** Polja recepta koja se mogu prilagoditi jednom klijentu */
export type RecipeField = 'name' | 'ingredients' | 'steps' | 'note';
export type RecipeEdits = Partial<Pick<Recipe, RecipeField>>;
/** Recept u kontekstu plana: alias je naziv iz biblioteke, custom znači da je prilagođen klijentu */
export type PlanRecipe = Recipe & { alias?: string; custom?: boolean };
