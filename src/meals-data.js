// Planovi ishrane: šabloni u biblioteci, kopije dodeljene klijentima i zajednička biblioteka recepata
import dayjs from 'dayjs';
import { DAYS, MEALS, check, fold } from './foods';

export const SLOTS = MEALS.map(([n]) => n);
export const DEFAULT_SLOTS = ['Doručak', 'Užina', 'Ručak', 'Večera'];
export const blankWeek = () => DAYS.map(() => ({}));
export const newPlan = (x) => ({ name: '', desc: '', slots: DEFAULT_SLOTS, weeks: [blankWeek()], daily: [], recipes: [], ...x });
export const cell = (plan, w, d, s) => plan.weeks[w]?.[d]?.[s] ?? { t: '', r: '' };

// Prepoznavanje naziva u slobodnom tekstu, otporno na padeže: „krema protiv anemije“ nalazi „Krem protiv anemije“
const words = (s) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
const stem = (w) => (w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w.length > 3 ? w.slice(0, 3) : w);
export const mentions = (text, name) => {
  const t = words(text); const n = words(name).map(stem); if (!n.length) return false;
  for (let i = 0; i + n.length <= t.length; i++) if (n.every((s, j) => t[i + j].startsWith(s))) return true;
  return false;
};
// Recept uz obrok: ručno izabran (r), isključen (r = '-') ili prepoznat iz teksta
export const recipeOf = (c, recipes) => {
  if (!c?.t?.trim() || c.r === '-') return null; if (c.r) return recipes.find((x) => x.id === c.r) ?? null;
  return recipes.filter((x) => mentions(c.t, x.name) || (x.alias && mentions(c.t, x.alias))).sort((a, b) => b.name.length - a.name.length)[0] ?? null;
};
// Recepti prilagođeni jednom klijentu: plan čuva samo izmenjena polja, ostalo dolazi iz biblioteke.
// alias = naziv iz biblioteke, da obrok koji pominje originalni naziv i dalje nađe recept.
export const RECIPE_FIELDS = ['name', 'ingredients', 'steps', 'note'];
export const libFor = (plan, all) => (plan?.recipeEdits && Object.keys(plan.recipeEdits).length ? all.map((r) => { const e = plan.recipeEdits[r.id]; return e ? { ...r, ...e, alias: r.name, custom: true } : r; }) : all);
const same = (a, b) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
export const diffRecipe = (orig, v) => { const e = Object.fromEntries(RECIPE_FIELDS.filter((k) => !same(orig[k], v[k])).map((k) => [k, v[k]])); return Object.keys(e).length ? e : null; };
// Svi recepti koje klijent vidi: dodati ručno i oni na koje obroci upućuju
export const planRecipes = (plan, all) => {
  const ids = new Set(plan.recipes);
  plan.weeks.forEach((wk) => wk.forEach((d) => Object.values(d).forEach((c) => { const r = recipeOf(c, all); if (r) ids.add(r.id); })));
  plan.daily.forEach((c) => { const r = recipeOf(c, all); if (r) ids.add(r.id); });
  return all.filter((r) => ids.has(r.id));
};
export const filled = (plan) => plan.weeks.reduce((n, wk) => n + wk.reduce((m, d) => m + plan.slots.filter((s) => d[s]?.t?.trim()).length, 0), 0);
// Trenutna nedelja plana prema datumu početka; posle poslednje nedelje kreće ispočetka
export const weekNow = (plan) => (plan.start ? Math.max(0, Math.floor(dayjs().diff(plan.start, 'day') / 7)) % plan.weeks.length : 0);
export const current = (plans, clientId, onlyPublished) => plans.filter((p) => p.clientId === clientId && (!onlyPublished || p.status === 'published')).sort((a, b) => (b.start || '').localeCompare(a.start || '') || b.updatedAt.localeCompare(a.updatedAt));

// Namirnice iz obroka koje su negativne na listi sa uređaja ili spadaju u alergije klijenta
export function planWarnings(plan, list, client) {
  if (!list || !client) return [];
  const bad = []; const seen = new Set();
  list.items.forEach((x) => { const k = check(x, client); const why = k.al ? `alergija (${k.al.toLowerCase()})` : x.s === 'X' ? 'negativno na listi namirnica' : null; const n = x.n.replace(/\s*\(.*$/, '').trim(); if (why && n && !seen.has(fold(n))) { seen.add(fold(n)); bad.push({ n, why }); } });
  const out = new Map(); const hit = (text, where) => bad.forEach((b) => { if (mentions(text, b.n)) { const o = out.get(b.n) ?? { ...b, where: [] }; o.where.push(where); out.set(b.n, o); } });
  plan.weeks.forEach((wk, w) => wk.forEach((d, i) => plan.slots.forEach((s) => d[s]?.t && hit(d[s].t, `${plan.weeks.length > 1 ? `${w + 1}. nedelja, ` : ''}${DAYS[i].toLowerCase()}, ${s.toLowerCase()}`))));
  plan.daily.forEach((c) => c.t && hit(c.t, 'svaki dan'));
  return [...out.values()];
}

// Kategorije recepata: [ikonica, boja]
export const RECIPE_CATS = { 'Doručak': ['ph:coffee-duotone', 'warning'], 'Užina': ['ph:cookie-duotone', 'secondary'], 'Glavno jelo': ['ph:fork-knife-duotone', 'primary'], 'Supe i čorbe': ['ph:cooking-pot-duotone', 'info'], 'Napici': ['ph:pint-glass-duotone', 'success'], 'Dodaci': ['ph:jar-duotone', 'error'] };
export const catOf = (r) => RECIPE_CATS[r?.cat] ?? ['ph:chef-hat-duotone', 'primary'];
export const newRecipe = (x) => ({ name: '', cat: 'Glavno jelo', time: '', serves: '', img: '', ingredients: [], steps: '', note: '', ...x });
// Planovi (šabloni i planovi klijenata) u kojima se recept pojavljuje
export const recipeUse = (id, db) => [...db.mealPlans.map((p) => ({ p, tpl: true })), ...db.plans.map((p) => ({ p, tpl: false }))].filter(({ p }) => planRecipes(p, libFor(p, db.recipes)).some((r) => r.id === id));
const R = (id, name, cat, time, serves, ingredients, steps, note = '') => ({ id, name, cat, time, serves, img: '', ingredients, steps, note });
export const recipes = [
  R('rc1', 'Juneća supa', 'Supe i čorbe', 120, 4, ['Junetina za supu', 'Veza zeleni', 'Crni luk', 'So, biber i začini po želji', 'Dosta mirođije'], 'Skuvati supu sa junetinom, vezom zeleni, crnim lukom, solju, biberom i začinima po želji. U supu staviti dosta mirođije.\nMeso iz supe poslužiti odvojeno, premazano senfom. Kao prilog dodati ren i salatu od rendane sveže šargarepe, začinjenu limunom i sa malo hladno ceđenog ulja.'),
  R('rc2', 'Kalcijumova so', 'Dodaci', 10, '', ['6 supenih kašika susama', '1 kašičica morske soli', '4 kašičice sušenog peršuna'], 'Susam kratko propržiti u tiganju i brzo mešati da ne izgori. Zatim ga u mlinu za kafu kratko samleti sa ostalim sastojcima.\nČuvati u čistoj staklenoj tegli.', 'Koristi se umesto obične soli.'),
  R('rc3', 'Krem protiv anemije', 'Dodaci', 5, '', ['6 supenih kašika sirovog kakao praha', '9 supenih kašika sirovog meda', '9 supenih kašika tahinija (namaz od susama)', '6 supenih kašika sirovog susama'], 'Sve sastojke dobro umešati kašikom, spakovati u staklenu teglicu i držati u frižideru.', 'Uzimati 3 puta dnevno po 1 supenu kašiku.'),
  R('rc4', 'Kaša od ječma', 'Doručak', 45, 1, ['40 g ječma', '1 kašika kakao praha', '1 jabuka', 'Par seckanih oraha', 'Cimet', '2 suve šljive'], 'Ječam potopiti u vodu preko dana. Uveče ga kuvati oko 40 minuta na laganoj vatri, u tri puta većoj količini vode. Poklopiti i ostaviti da odstoji preko noći.\nUjutru dodati kakao, rendanu jabuku, orahe, cimet i seckane suve šljive. Sve sjediniti i poslužiti.'),
  R('rc5', 'Čorba od celera', 'Supe i čorbe', 25, 2, ['1 l vode', '1 kašičica bosiljka', '½ kašičice sveže majčine dušice', '3 stabljike celera, bez korena', '3 šolje brokolija', 'So, biber i ljuta paprika po ukusu', 'Sok od pola limuna', 'Klice i 1 kašičica mlevene čije za ukras'], 'Vodu prokuvati sa bosiljkom i majčinom dušicom. Dodati izblendiran celer i kuvati 15 minuta, zatim dodati brokoli i kuvati još par minuta.\nZačiniti po ukusu. Pri serviranju dodati limunov sok, a po želji klice i mlevenu čiju.'),
  R('rc6', 'Patlidžan sa mesom', 'Glavno jelo', 35, 2, ['1 patlidžan', '1 šargarepa', '1 glavica crnog luka', '½ kafene kašičice masnoće', 'Belo meso, iseckano', 'So i začini po želji'], 'Patlidžan i šargarepu iseći na kockice i izdinstati na luku i masnoći. Dodati so i začine.\nDodati iseckano belo meso i dinstati dok meso ne bude gotovo. Poslužiti uz sveže povrće.'),
  R('rc7', 'Čizkejk borovnica', 'Užina', 10, 1, ['150 g mladog kozijeg ili kravljeg sira, sa što manje mlečne masti', '2 supene kašike lanenog ulja', '1 supena kašika mlevenog lanenog semena', '1 kašičica meda', 'Šaka-dve borovnica'], 'U multipraktiku sjediniti sir i ulje do glatke strukture. Ako je potrebno, dodati malo vode.\nLan samleti, umešati sa medom i dodati u smesu. Dodati borovnice i sve još jednom izblendati.'),
];

const W = (...rows) => DAYS.map((_, d) => Object.fromEntries(DEFAULT_SLOTS.map((s, i) => [s, { t: rows[i][d], r: '' }])));
const sir = 'Parče hleba sa 70 g sira po izboru, može i tvrdi i punomasni, uz turšiju'; const jabuka = 'Pečena jabuka sa kašikom susama ili tahini preliva'; const smokve = 'Par suvih smokvi sa kašičicom tahinija'; const piletina = 'Pečena piletina ili ćuretina 150 g, kuvani smeđi pirinač 60 g, grilovano povrće 200 g';
const supa = 'Juneća supa, 150 g mesa, salata od kupusa sa limunom i malo maslinovog ulja'; const patlidzan = 'Patlidžan sa mesom (150 g mesa) i salata'; const corba = 'Čorba od celera, 2 tanjira, sveže povrće po želji i 30 g prosa skuvanog u čorbi';
const week1 = W(
  ['Ovsene pahuljice 50 g, biljno mleko 200 ml, puna šaka borovnica, orasi 20 g', 'Kaša od ječma', 'Kaša od ječma', 'Čizkejk borovnica', 'Čizkejk borovnica', sir, sir],
  [jabuka, smokve, smokve, 'Jedan grejp', 'Jedan grejp', jabuka, jabuka],
  [piletina, piletina, 'Pastrmka oko 200 g, salata od rendane šargarepe i cvekle i zelena salata sa limunom, začinima i malo maslinovog ulja', supa, supa, patlidzan, patlidzan],
  ['Pastrmka 150 g, kuvana heljda 40 g, salata od kupusa 150 g ili turšija', 'Salata od kupusa sa kiselim mlekom ili kefirom', 'Isto kao za ručak, samo 100 g ribe', corba, corba, '100 g mladog sira sa turšijom, sveže povrće po želji i 40 g kuvane heljde', 'Sardine u sopstvenom soku 150 g, sveže povrće sa limunovim sokom i 40 g kuvane heljde'],
);
const daily = [
  { id: 'd1', t: 'Svako jutro, 15 minuta pre doručka: sok od jednog grejpa i kašičica maslinovog ulja, dobro razmućeni', r: '' },
  { id: 'd2', t: 'Pre užine: puna supena kašika krema protiv anemije', r: 'rc3' },
  { id: 'd3', t: 'Voda sa limunom i đumbirom tokom dana', r: '' },
  { id: 'd4', t: 'Umesto obične soli koristiti kalcijumovu so', r: '' },
  { id: 'd5', t: 'Večera najkasnije do 19h', r: '' },
];
const base = { name: 'Gvožđe i hormonalni balans', desc: 'Lagan jelovnik bogat gvožđem, uz redovne obroke i ranu večeru. Količine su orijentacione, a namirnice iste grupe možete menjati.', slots: DEFAULT_SLOTS, weeks: [week1], daily, recipes: ['rc2'] };
const clone = (x) => JSON.parse(JSON.stringify(x));
const ago = (d) => dayjs().subtract(d, 'day').format('YYYY-MM-DD');
export const mealPlans = [{ id: 'mp1', ...base, updatedAt: ago(9) }];
const jelena = clone(week1); [3, 4].forEach((d) => { jelena[d]['Doručak'].t = 'Čizkejk od malina'; });
export const clientPlans = [{ id: 'm1', clientId: 'c1', source: 'mp1', ...base, weeks: [jelena], start: ago(8), status: 'published', updatedAt: ago(8),
  recipeEdits: { rc7: { name: 'Čizkejk od malina', ingredients: ['150 g mladog kozijeg ili kravljeg sira, sa što manje mlečne masti', '2 supene kašike lanenog ulja', '1 supena kašika mlevenog lanenog semena', '1 kašičica meda', 'Šaka-dve malina, sveže ili smrznute'], steps: 'U multipraktiku sjediniti sir i ulje do glatke strukture. Ako je potrebno, dodati malo vode.\nLan samleti, umešati sa medom i dodati u smesu. Dodati maline i sve još jednom izblendati.' } } }];
