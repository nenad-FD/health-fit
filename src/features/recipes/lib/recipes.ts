import { plural } from '@/shared/lib/format';
import { mentions } from '@/shared/lib/text';
import type { DB, MealCell, MealPlan, PlanRecipe, Recipe, RecipeEdits, Tone } from '@/types';
import { RECIPE_CATS, RECIPE_FIELDS } from '../constants';

// Recept uz obrok: ručno izabran (r), isključen (r = '-') ili prepoznat iz teksta
export const recipeOf = <R extends PlanRecipe>(c: Partial<MealCell> | undefined, recipes: R[]): R | null => {
  if (!c?.t?.trim() || c.r === '-') return null; if (c.r) return recipes.find((x) => x.id === c.r) ?? null;
  return recipes.filter((x) => mentions(c.t!, x.name) || (x.alias && mentions(c.t!, x.alias))).sort((a, b) => b.name.length - a.name.length)[0] ?? null;
};
/** Recepti iz biblioteke sa izmenama koje plan klijenta ima za pojedine recepte */
export const libFor = (plan: MealPlan | undefined, all: Recipe[]): PlanRecipe[] => (plan?.recipeEdits && Object.keys(plan.recipeEdits).length ? all.map((r) => { const e = plan.recipeEdits![r.id]; return e ? { ...r, ...e, alias: r.name, custom: true } : r; }) : all);
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
/** Samo polja u kojima se v razlikuje od originala; null ako razlike nema */
export const diffRecipe = (orig: Recipe, v: Pick<Recipe, (typeof RECIPE_FIELDS)[number]>): RecipeEdits | null => { const e = Object.fromEntries(RECIPE_FIELDS.filter((k) => !same(orig[k], v[k])).map((k) => [k, v[k]])); return Object.keys(e).length ? e : null; };
// Svi recepti koje klijent vidi: dodati ručno i oni na koje obroci upućuju
export const planRecipes = <R extends PlanRecipe>(plan: MealPlan, all: R[]): R[] => {
  const ids = new Set(plan.recipes);
  plan.weeks.forEach((wk) => wk.forEach((d) => Object.values(d).forEach((c) => { const r = recipeOf(c, all); if (r) ids.add(r.id); })));
  plan.daily.forEach((c) => { const r = recipeOf(c, all); if (r) ids.add(r.id); });
  return all.filter((r) => ids.has(r.id));
};
export const catOf = (r: Partial<Recipe> | null | undefined): [string, Tone] => RECIPE_CATS[r?.cat ?? ''] ?? ['ph:chef-hat-duotone', 'primary'];
export const newRecipe = (x?: Partial<Recipe>): Omit<Recipe, 'id'> & Partial<Recipe> => ({ name: '', cat: 'Glavno jelo', time: '', serves: '', img: '', ingredients: [], steps: '', note: '', ...x });
// Planovi (šabloni i planovi klijenata) u kojima se recept pojavljuje
export const recipeUse = (id: string, db: DB) => [...db.mealPlans.map((p) => ({ p: p as MealPlan, tpl: true })), ...db.plans.map((p) => ({ p: p as MealPlan, tpl: false }))].filter(({ p }) => planRecipes(p, libFor(p, db.recipes)).some((r) => r.id === id));
export const plansN = (n: number) => plural(n, 'plan', 'plana', 'planova');
