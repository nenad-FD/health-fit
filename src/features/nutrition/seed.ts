import { ago } from '@/shared/lib/date';
import sample from './data/primer-izvestaja.txt?raw';
import type { FoodList, FoodStatus } from '@/types';
import { parseReport } from './lib/report';

// Dve liste za istog klijenta, da se vidi kako izgleda promena između dva merenja
const report = parseReport(sample);
const BEFORE: Record<string, FoodStatus> = { 'Losos': 'P', 'Banana': 'N', 'Kuvani krompir': 'X', 'Ćuretina': 'N', 'Cvekla': 'N', 'Šargarepa': 'X', 'Sočivo': 'N', 'Kefir (3,5% mlečne masti)': 'N' };
export const foodLists: FoodList[] = [
  { id: 'l2', clientId: 'c1', checkupId: 'k5', date: ago(5), file: 'izvestaj-decembar.txt', status: 'published', items: report.items, conflicts: report.conflicts },
  { id: 'l1', clientId: 'c1', checkupId: 'k3', date: ago(76), file: 'izvestaj-oktobar.txt', status: 'published', items: report.items.map((x) => (BEFORE[x.n] ? { ...x, s: BEFORE[x.n] } : x)), conflicts: [] },
];
