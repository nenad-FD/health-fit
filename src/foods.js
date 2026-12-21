// Izveštaj sa uređaja: čitanje teksta, provera i pravila prikaza. Bez React-a, da može i na server.
export const STATUS = {
  P: { label: 'Pozitivno', hint: 'Najbolji izbor za vas', color: 'success', icon: 'solar:check-circle-bold' },
  N: { label: 'Neutralno', hint: 'U redu, u umerenoj količini', color: 'info', icon: 'ph:minus-circle-duotone' },
  X: { label: 'Negativno', hint: 'Izbegavajte za sada', color: 'error', icon: 'solar:close-circle-bold' },
};
export const CATS = [
  ['Voće i povrće', 'ph:orange-duotone', 'warning'], ['Meso i mesna jela', 'ph:bird-duotone', 'error'], ['Riba i riblja jela', 'ph:fish-duotone', 'info'], ['Jaja', 'ph:egg-duotone', 'warning'],
  ['Mleko i mlečni proizvodi', 'ph:cheese-duotone', 'warning'], ['Pahuljice i zrno od žitarica', 'ph:grains-duotone', 'success'], ['Pekarski proizvodi', 'ph:bread-duotone', 'warning'], ['Čorbe, Supe', 'ph:bowl-steam-duotone', 'error'],
  ['Orasi', 'ph:nut-duotone', 'secondary'], ['Pečurke', 'ph:plant-duotone', 'secondary'], ['Ulje', 'ph:drop-half-bottom-duotone', 'warning'], ['Začini, arome', 'ph:pepper-duotone', 'error'], ['Sosevi i prelivi', 'ph:jar-duotone', 'error'],
  ['Pića', 'ph:coffee-duotone', 'info'], ['Konditorski proizvodi', 'ph:cookie-duotone', 'secondary'], ['Proizvodi, sagorevači masti', 'ph:fire-duotone', 'error'], ['Lekovito bilje', 'ph:flower-lotus-duotone', 'success'], ['Ostalo', 'ph:bowl-food-duotone', 'info'],
];
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'đ', е: 'e', ж: 'ž', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'ć', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'č', џ: 'dž', ш: 'š' };
const latin = (s) => s.replace(/[Ѐ-ӿ]/g, (c) => { const l = CYR[c.toLowerCase()]; return !l ? c : c === c.toLowerCase() ? l : l[0].toUpperCase() + l.slice(1); });
export const fold = (s) => latin(s.normalize('NFC')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj').replace(/\s+/g, ' ').trim();
const key = (s) => fold(s).replace(/[^a-z0-9%]+/g, ' ').trim();
const catOf = new Map(CATS.map(([c]) => [key(c), c]));
const stOf = new Map(Object.entries({ pozitivno: 'P', neutralno: 'N', negativno: 'X' }));
const RANK = { P: 0, N: 1, X: 2 };
export const strict = (a) => [...a].sort((x, y) => RANK[y] - RANK[x])[0];

// Očekuje: naslov ocene, zatim naslov grupe, pa po jednu namirnicu u redu
export function parseReport(text) {
  let s = null; let c = 'Ostalo'; let rows = 0; let skipped = 0; const seen = new Map();
  for (const raw of text.split(/\r?\n/)) {
    const n = latin(raw.normalize('NFC')).replace(/^\s*(\d+[\t.)]|[-•*·])\s*/, '').replace(/\s+/g, ' ').trim(); if (!n) continue;
    const k = key(n);
    if (stOf.has(k)) { s = stOf.get(k); c = 'Ostalo'; continue; }
    if (catOf.has(k)) { c = catOf.get(k); continue; }
    if (!s || n.length > 120) { skipped++; continue; }
    rows++; const id = c + '|' + k; if (!seen.has(id)) seen.set(id, { c, n, st: new Set() }); seen.get(id).st.add(s);
  }
  const by = new Map(); for (const x of seen.values()) { const k = key(x.n); if (!by.has(k)) by.set(k, new Set()); x.st.forEach((v) => by.get(k).add(v)); }
  // Ista namirnica sa različitim ocenama: do odluke admina važi stroža
  const conflicts = [...by].filter(([, v]) => v.size > 1).map(([k, v]) => ({ k, n: [...seen.values()].find((x) => key(x.n) === k).n, st: ['P', 'N', 'X'].filter((x) => v.has(x)) }));
  return { items: [...seen.values()].map((x) => ({ c: x.c, n: x.n, s: strict(by.get(key(x.n))) })), conflicts, rows, skipped };
}
export const sameName = (a, b) => key(a) === key(b);

const TOXIC = new Set(['Đurđevak', 'Kukuta', 'Tatula', 'Tisa', 'Gorocvet', 'Žavornjak', 'Slakovi', 'Bela imela', 'Koštice kajsije', 'Kozokrvnica', 'Planinska arnika', 'Divlji kesten', 'Baštenska ruta', 'Peleni', 'Podbel'].map(key));
const DRUGS = new Set(['Kantarion', 'Grejpfrut', 'Pomelo'].map(key));
const ALLERGY = [
  [/orasast|orah/, (n) => /\bora(h|s|sas)|orasc|orahov|badem|pistac|lesnik|makadami|pekan|hickori|marcipan|marzipan|nugat/.test(n)],
  [/kikiriki/, (n) => /kikiriki/.test(n)],
  [/laktoz|mlek/, (n, c) => (c === 'Mleko i mlečni proizvodi' && !/soj/.test(n)) || (/mlek|\bmlecn[aie]|\bsir(?!up|c|ov)|kefir|jogurt|pavlak|maslac\b|istopljen puter|sladoled|slag/.test(n) && !/mlecnice|ckalj|mleko na bazi soje|sojin/.test(n))],
  [/gluten|celijak/, (n, c) => (c === 'Pekarski proizvodi') || /psenic|\braz(en|an|i\b)|jec(am|m)|griz|kus kus|musli|ovs|ovas|testenin|pasta(?! od soj)|nudle|torta|torte|kolac|keks|krofn|vafl|testa|hleb|kiflic|krekeri od p/.test(n)],
  [/jaj/, (n, c) => c === 'Jaja' || /\bjaj|omlet|majonez/.test(n)],
  [/rib/, (n, c) => c === 'Riba i riblja jela' || /\brib(?!iz)|kavijar|bakalar/.test(n)],
  [/soj/, (n) => /soj|tofu/.test(n)],
];
export const allergyOf = (item, client) => (client.allergies || []).find((a) => { const f = fold(a); const r = ALLERGY.find(([re]) => re.test(f)); return r ? r[1](key(item.n), item.c) : key(item.n).includes(key(a)); });
export const check = (item, client) => {
  const al = allergyOf(item, client); if (al) return { hide: true, al, why: `Alergija: ${al.toLowerCase()}` };
  if (TOXIC.has(key(item.n))) return { hide: !item.show, toxic: true, why: 'Otrovno ili rizično za unos' };
  if (DRUGS.has(key(item.n))) return { hide: false, drug: true, why: 'Može da utiče na dejstvo lekova' };
  return { hide: false };
};
export const unclear = (n) => (n.match(/\(/g) || []).length !== (n.match(/\)/g) || []).length;
export const split = (list, client) => { const ok = []; const out = []; list.items.forEach((x) => { const k = check(x, client); (k.hide ? out : ok).push({ ...x, ...k }); }); return { ok, out }; };
export const changes = (prev, cur) => { if (!prev) return []; const m = new Map(prev.items.map((x) => [key(x.n), x.s])); const done = new Set(); return cur.items.filter((x) => { const k = key(x.n); if (done.has(k)) return false; done.add(k); return m.has(k) && m.get(k) !== x.s; }).map((x) => ({ ...x, from: m.get(key(x.n)) })); };

export const DAYS = ['Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota', 'Nedelja'];
export const MEALS = [['Doručak', 'ph:coffee-duotone'], ['Užina', 'ph:orange-duotone'], ['Ručak', 'ph:bowl-steam-duotone'], ['Popodnevna užina', 'ph:nut-duotone'], ['Večera', 'ph:moon-stars-duotone']];
export const emptyWeek = () => DAYS.map(() => MEALS.map(() => ({ foods: [], note: '' })));
export const planIssue = (name, list, client) => {
  const hit = list?.items.filter((x) => key(x.n) === key(name)) ?? []; const al = check(hit[0] ?? { n: name, c: '' }, client);
  if (al.hide) return al.why; if (hit.some((x) => x.s === 'X')) return 'Negativno na trenutnoj listi'; return null;
};

const ROLE = {
  kasa: ['Ovsena kaša sa vodom', 'Kaša od prosa', 'Kuvana heljda', 'Pire od pirinča na vodi', 'Ovsena kaša sa mlekom', 'Griz na vodi', 'Kaša od heljde'],
  voce: ['Ananas', 'Šljiva', 'Sušeno voće', 'Jabuka', 'Kruška', 'Borovnica', 'Kivi', 'Breskva', 'Mandarina', 'Banana'],
  seme: ['Semenke suncokreta', 'Seme bundeve', 'Susam', 'Badem', 'Vodeni orašak', 'Lan', 'Orah'],
  jaja: ['Omlet pripremljen na pari', 'Jela od celih jaja', 'Omlet'], hleb: ['Hleb od pirinčanog brašna', 'Hleb bez kvasca', 'Ražani hleb', 'Integralni dvopek'],
  sir: ['Nemasni sir', 'Ovčji sir', 'Krem sir', 'Tofu (sojin sir)', 'Mocarela sir'], mlecno: ['Kefir (3,5% mlečne masti)', 'Voćni jogurt (bez šećera)', 'Mleko na bazi soje', 'Kiselo mleko', 'Surutka'],
  meso: ['Piletina', 'Ćuretina', 'Zec', 'Kuvana govedina', 'Kuvana meso peradi'], riba: ['Šaran', 'List', 'Riba na pari', 'Zubatica', 'Oslić', 'Losos', 'Smuđ'],
  prilog: ['Mladi krompir', 'Kuvana heljda', 'Kus-kus', 'Krompir kuvan u ljusci', 'Kuvano zrno ječma', 'Smeđi pirinač', 'Ekspandirani pirinač'],
  povrce: ['Povrće pripremljeno na pari', 'Šparoge', 'Dinstano povrće', 'Tikvica', 'Brokoli', 'Šargarepa', 'Krastavac', 'Karfiol'], supa: ['Supa od povrća', 'Pileća supa', 'Krem supa od povrća', 'Čorba sa povrćem'],
};
const WEEK = [['kasa voce seme', 'jaja hleb povrce', 'hleb sir povrce'], ['voce seme', 'voce'], ['meso prilog povrce', 'riba prilog povrce', 'supa meso prilog'], ['mlecno voce', 'mlecno seme'], ['riba povrce', 'supa hleb', 'sir povrce hleb']];
/**
 * Predlog nedelje iz dozvoljenih namirnica. Ovde kasnije ide poziv AI servisa:
 * isti ulaz (ok = dozvoljene namirnice) i isti izlaz (7 dana × 5 obroka, { foods, note }).
 * Rezultat AI servisa obavezno ponovo proveriti kroz planIssue pre objavljivanja.
 */
export function suggestWeek(ok) {
  const s = new Map(ok.filter((x) => x.s !== 'X').map((x) => [key(x.n), x])); const bad = new Set(ok.filter((x) => x.s === 'X').map((x) => key(x.n)));
  const pool = Object.fromEntries(Object.entries(ROLE).map(([r, names]) => { const a = names.filter((n) => s.has(key(n)) && !bad.has(key(n))); const p = a.filter((n) => s.get(key(n)).s === 'P'); return [r, [...p, ...a.filter((n) => !p.includes(n))].slice(0, Math.max(4, p.length))]; }));
  const at = {};
  return DAYS.map((_, d) => { const used = new Set(); return MEALS.map((_, m) => ({ note: '', foods: WEEK[m][d % WEEK[m].length].split(' ').map((r) => { const a = pool[r]; for (let i = 0; i < a.length; i++) { const n = a[(at[r] = (at[r] ?? -1) + 1) % a.length]; if (!used.has(n)) { used.add(n); return n; } } return null; }).filter(Boolean) })); });
}
