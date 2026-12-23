import dayjs from 'dayjs';
import { check } from '@/features/nutrition';
import { plural } from '@/shared/lib/format';
import { fold, mentions } from '@/shared/lib/text';
import type { Client, ClientMealPlan, FoodList, MealCell, MealPlan, MealPlanTemplate, MealWeek } from '@/types';
import { DAYS, DEFAULT_SLOTS, MEALS } from '../constants';

export type PlanWarning = { n: string; why: string; where: string[] };
export const blankWeek = (): MealWeek => DAYS.map(() => ({}));
export const newPlan = (x?: Partial<MealPlanTemplate>): Omit<MealPlanTemplate, 'id' | 'updatedAt'> => ({ name: '', desc: '', slots: DEFAULT_SLOTS, weeks: [blankWeek()], daily: [], recipes: [], ...x });
export const cell = (plan: MealPlan, w: number, d: number, s: string): MealCell => plan.weeks[w]?.[d]?.[s] ?? { t: '', r: '' };
export const filled = (plan: MealPlan) => plan.weeks.reduce((n, wk) => n + wk.reduce((m, d) => m + plan.slots.filter((s) => d[s]?.t?.trim()).length, 0), 0);
// Trenutna nedelja plana prema datumu početka; posle poslednje nedelje kreće ispočetka
export const weekNow = (plan: MealPlan) => (plan.start ? Math.max(0, Math.floor(dayjs().diff(plan.start, 'day') / 7)) % plan.weeks.length : 0);
/** Planovi klijenta, najnoviji prvi */
export const current = (plans: ClientMealPlan[], clientId: string, onlyPublished?: boolean) => plans.filter((p) => p.clientId === clientId && (!onlyPublished || p.status === 'published')).sort((a, b) => (b.start || '').localeCompare(a.start || '') || b.updatedAt.localeCompare(a.updatedAt));
// Namirnice iz obroka koje su negativne na listi sa uređaja ili spadaju u alergije klijenta
export function planWarnings(plan: MealPlan, list: FoodList | undefined, client: Client | undefined | false | null): PlanWarning[] {
  if (!list || !client) return [];
  const bad: Omit<PlanWarning, 'where'>[] = []; const seen = new Set<string>();
  list.items.forEach((x) => { const k = check(x, client); const why = k.al ? `alergija (${k.al.toLowerCase()})` : x.s === 'X' ? 'negativno na listi namirnica' : null; const n = x.n.replace(/\s*\(.*$/, '').trim(); if (why && n && !seen.has(fold(n))) { seen.add(fold(n)); bad.push({ n, why }); } });
  const out = new Map<string, PlanWarning>(); const hit = (text: string, where: string) => bad.forEach((b) => { if (mentions(text, b.n)) { const o = out.get(b.n) ?? { ...b, where: [] }; o.where.push(where); out.set(b.n, o); } });
  plan.weeks.forEach((wk, w) => wk.forEach((d, i) => plan.slots.forEach((s) => d[s]?.t && hit(d[s].t, `${plan.weeks.length > 1 ? `${w + 1}. nedelja, ` : ''}${DAYS[i].toLowerCase()}, ${s.toLowerCase()}`))));
  plan.daily.forEach((c) => c.t && hit(c.t, 'svaki dan'));
  return [...out.values()];
}
export const slotIcon = (s: string) => (MEALS.find(([n]) => n === s) ?? MEALS[0])[1];
export const weeksN = (n: number) => plural(n, 'nedelja', 'nedelje', 'nedelja');
