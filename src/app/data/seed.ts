import { admins } from '@/features/admins/seed';
import { products } from '@/features/care-plan/seed';
import { checkups } from '@/features/checkups/seed';
import { clients } from '@/features/clients/seed';
import { goods } from '@/features/goods/seed';
import { clientPlans, mealPlans } from '@/features/meal-plans/seed';
import { foodLists } from '@/features/nutrition/seed';
import { programs } from '@/features/programs/seed';
import { forms, responses } from '@/features/questionnaires/seed';
import { recipes } from '@/features/recipes/seed';

import type { DB } from '@/types';

export const seed = (): DB => ({ clients, checkups, programs, admins, foodLists, plans: clientPlans, mealPlans, recipes, forms, responses, products, goods });
