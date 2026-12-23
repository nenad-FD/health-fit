import type { ID, ISODate, PublishStatus } from './common';
import type { RecipeEdits } from './recipe';

/** Obrok u ćeliji jelovnika: tekst i recept (id, '' = prepoznaj iz teksta, '-' = bez recepta) */
export type MealCell = { t: string; r: string };
export type MealDay = Record<string, MealCell>;
export type MealWeek = MealDay[];
export type DailyRule = { id: ID; t: string; r: string };
/** Šablon plana u biblioteci */
export type MealPlanTemplate = { id: ID; name: string; desc: string; slots: string[]; weeks: MealWeek[]; daily: DailyRule[]; recipes: ID[]; updatedAt: ISODate };
/** Plan dodeljen klijentu (kopija šablona) */
export type ClientMealPlan = MealPlanTemplate & { clientId: ID; source: ID; start: ISODate; status: PublishStatus; recipeEdits?: Record<ID, RecipeEdits> };
/** Bilo koji plan: šablon ili plan klijenta */
export type MealPlan = MealPlanTemplate & Partial<Omit<ClientMealPlan, keyof MealPlanTemplate>>;
