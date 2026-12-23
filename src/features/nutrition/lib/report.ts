import { fold, latin } from '@/shared/lib/text';
import type { Client, FoodConflict, FoodItem, FoodList, FoodStatus, LabelColor } from '@/types';

/** Rezultat provere namirnice za klijenta (alergija, otrovno, lekovi) */
export type FoodCheck = { hide: boolean; al?: string; why?: string; toxic?: boolean; drug?: boolean };
export type CheckedFood = FoodItem & FoodCheck;

// Izveštaj sa uređaja: čitanje teksta, provera i pravila prikaza. Bez React-a, da može i na server.
export const STATUS: Record<FoodStatus, { label: string; hint: string; color: Exclude<LabelColor, 'default'>; icon: string }> = {
  P: { label: 'Pozitivno', hint: 'Najbolji izbor za vas', color: 'success', icon: 'solar:check-circle-bold' },
  N: { label: 'Neutralno', hint: 'U redu, u umerenoj količini', color: 'info', icon: 'ph:minus-circle-duotone' },
  X: { label: 'Negativno', hint: 'Izbegavajte za sada', color: 'error', icon: 'solar:close-circle-bold' },
};
/** Grupe namirnica: [naziv, ikonica, boja] */
export type FoodCategory = [string, string, Exclude<LabelColor, 'default'>];
export const CATS: FoodCategory[] = [
  ['Voće i povrće', 'ph:orange-duotone', 'warning'], ['Meso i mesna jela', 'ph:bird-duotone', 'error'], ['Riba i riblja jela', 'ph:fish-duotone', 'info'], ['Jaja', 'ph:egg-duotone', 'warning'],
  ['Mleko i mlečni proizvodi', 'ph:cheese-duotone', 'warning'], ['Pahuljice i zrno od žitarica', 'ph:grains-duotone', 'success'], ['Pekarski proizvodi', 'ph:bread-duotone', 'warning'], ['Čorbe, Supe', 'ph:bowl-steam-duotone', 'error'],
  ['Orasi', 'ph:nut-duotone', 'secondary'], ['Pečurke', 'ph:plant-duotone', 'secondary'], ['Ulje', 'ph:drop-half-bottom-duotone', 'warning'], ['Začini, arome', 'ph:pepper-duotone', 'error'], ['Sosevi i prelivi', 'ph:jar-duotone', 'error'],
  ['Pića', 'ph:coffee-duotone', 'info'], ['Konditorski proizvodi', 'ph:cookie-duotone', 'secondary'], ['Proizvodi, sagorevači masti', 'ph:fire-duotone', 'error'], ['Lekovito bilje', 'ph:flower-lotus-duotone', 'success'], ['Ostalo', 'ph:bowl-food-duotone', 'info'],
];
const key = (s: string) => fold(s).replace(/[^a-z0-9%]+/g, ' ').trim();
const catByKey = new Map(CATS.map(([c]) => [key(c), c]));
const stOf = new Map(Object.entries({ pozitivno: 'P', neutralno: 'N', negativno: 'X' }) as [string, FoodStatus][]);
const RANK: Record<FoodStatus, number> = { P: 0, N: 1, X: 2 };
const strict = (a: Iterable<FoodStatus>) => [...a].sort((x, y) => RANK[y] - RANK[x])[0];
// Očekuje: naslov ocene, zatim naslov grupe, pa po jednu namirnicu u redu
export function parseReport(text: string): { items: FoodItem[]; conflicts: FoodConflict[]; rows: number; skipped: number } {
  let s: FoodStatus | null | undefined = null; let c = 'Ostalo'; let rows = 0; let skipped = 0; const seen = new Map<string, { c: string; n: string; st: Set<FoodStatus> }>();
  for (const raw of text.split(/\r?\n/)) {
    const n = latin(raw.normalize('NFC')).replace(/^\s*(\d+[\t.)]|[-•*·])\s*/, '').replace(/\s+/g, ' ').trim(); if (!n) continue;
    const k = key(n);
    if (stOf.has(k)) { s = stOf.get(k); c = 'Ostalo'; continue; }
    if (catByKey.has(k)) { c = catByKey.get(k)!; continue; }
    if (!s || n.length > 120) { skipped++; continue; }
    rows++; const id = c + '|' + k; if (!seen.has(id)) seen.set(id, { c, n, st: new Set() }); seen.get(id)!.st.add(s);
  }
  const by = new Map<string, Set<FoodStatus>>(); for (const x of seen.values()) { const k = key(x.n); if (!by.has(k)) by.set(k, new Set()); x.st.forEach((v) => by.get(k)!.add(v)); }
  // Ista namirnica sa različitim ocenama: do odluke admina važi stroža
  const conflicts = [...by].filter(([, v]) => v.size > 1).map(([k, v]) => ({ k, n: [...seen.values()].find((x) => key(x.n) === k)!.n, st: (['P', 'N', 'X'] as const).filter((x) => v.has(x)) }));
  return { items: [...seen.values()].map((x) => ({ c: x.c, n: x.n, s: strict(by.get(key(x.n))!) })), conflicts, rows, skipped };
}
export const sameName = (a: string, b: string) => key(a) === key(b);
const TOXIC = new Set(['Đurđevak', 'Kukuta', 'Tatula', 'Tisa', 'Gorocvet', 'Žavornjak', 'Slakovi', 'Bela imela', 'Koštice kajsije', 'Kozokrvnica', 'Planinska arnika', 'Divlji kesten', 'Baštenska ruta', 'Peleni', 'Podbel'].map(key));
const DRUGS = new Set(['Kantarion', 'Grejpfrut', 'Pomelo'].map(key));
type Rule = [RegExp, (n: string, c: string) => boolean];
const ALLERGY: Rule[] = [
  [/orasast|orah/, (n) => /\bora(h|s|sas)|orasc|orahov|badem|pistac|lesnik|makadami|pekan|hickori|marcipan|marzipan|nugat/.test(n)],
  [/kikiriki/, (n) => /kikiriki/.test(n)],
  [/laktoz|mlek/, (n, c) => (c === 'Mleko i mlečni proizvodi' && !/soj/.test(n)) || (/mlek|\bmlecn[aie]|\bsir(?!up|c|ov)|kefir|jogurt|pavlak|maslac\b|istopljen puter|sladoled|slag/.test(n) && !/mlecnice|ckalj|mleko na bazi soje|sojin/.test(n))],
  [/gluten|celijak/, (n, c) => (c === 'Pekarski proizvodi') || /psenic|\braz(en|an|i\b)|jec(am|m)|griz|kus kus|musli|ovs|ovas|testenin|pasta(?! od soj)|nudle|torta|torte|kolac|keks|krofn|vafl|testa|hleb|kiflic|krekeri od p/.test(n)],
  [/jaj/, (n, c) => c === 'Jaja' || /\bjaj|omlet|majonez/.test(n)],
  [/rib/, (n, c) => c === 'Riba i riblja jela' || /\brib(?!iz)|kavijar|bakalar/.test(n)],
  [/soj/, (n) => /soj|tofu/.test(n)],
];
export const allergyOf = (item: Pick<FoodItem, 'n' | 'c'>, client: Pick<Client, 'allergies'>) => (client.allergies || []).find((a) => { const f = fold(a); const r = ALLERGY.find(([re]) => re.test(f)); return r ? r[1](key(item.n), item.c) : key(item.n).includes(key(a)); });
export const check = (item: FoodItem, client: Client): FoodCheck => {
  const al = allergyOf(item, client); if (al) return { hide: true, al, why: `Alergija: ${al.toLowerCase()}` };
  if (TOXIC.has(key(item.n))) return { hide: !item.show, toxic: true, why: 'Otrovno ili rizično za unos' };
  if (DRUGS.has(key(item.n))) return { hide: false, drug: true, why: 'Može da utiče na dejstvo lekova' };
  return { hide: false };
};
export const unclear = (n: string) => (n.match(/\(/g) || []).length !== (n.match(/\)/g) || []).length;
export const split = (list: FoodList, client: Client) => { const ok: CheckedFood[] = []; const out: CheckedFood[] = []; list.items.forEach((x) => { const k = check(x, client); (k.hide ? out : ok).push({ ...x, ...k }); }); return { ok, out }; };
export const changes = (prev: FoodList | undefined, cur: FoodList) => { if (!prev) return []; const m = new Map(prev.items.map((x) => [key(x.n), x.s])); const done = new Set(); return cur.items.filter((x) => { const k = key(x.n); if (done.has(k)) return false; done.add(k); return m.has(k) && m.get(k) !== x.s; }).map((x) => ({ ...x, from: m.get(key(x.n)) })); };
