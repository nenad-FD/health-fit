import type { Admin } from './admin';
import type { Product } from './carePlan';
import type { Checkup } from './checkup';
import type { Client } from './client';
import type { Good } from './goods';
import type { ClientMealPlan, MealPlanTemplate } from './mealPlan';
import type { FoodList } from './nutrition';
import type { Program } from './program';
import type { Form, FormResponse } from './questionnaire';
import type { Recipe } from './recipe';

/** Svi podaci aplikacije (za sada u localStorage) */
export type DB = {
  clients: Client[]; checkups: Checkup[]; programs: Program[]; admins: Admin[]; foodLists: FoodList[];
  plans: ClientMealPlan[]; mealPlans: MealPlanTemplate[]; recipes: Recipe[]; forms: Form[]; responses: FormResponse[]; products: Product[]; goods: Good[];
};
export type Table = keyof DB;
export type Row<T extends Table> = DB[T][number];
