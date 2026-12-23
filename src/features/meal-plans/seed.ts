import { ago } from '@/shared/lib/date';
import { clone } from '@/shared/lib/object';
import type { ClientMealPlan, DailyRule, MealPlanTemplate, MealWeek } from '@/types';
import { DAYS, DEFAULT_SLOTS } from './constants';

const W = (...rows: string[][]): MealWeek => DAYS.map((_, d) => Object.fromEntries(DEFAULT_SLOTS.map((s, i) => [s, { t: rows[i][d], r: '' }])));
const sir = 'Parče hleba sa 70 g sira po izboru, može i tvrdi i punomasni, uz turšiju'; const jabuka = 'Pečena jabuka sa kašikom susama ili tahini preliva'; const smokve = 'Par suvih smokvi sa kašičicom tahinija'; const piletina = 'Pečena piletina ili ćuretina 150 g, kuvani smeđi pirinač 60 g, grilovano povrće 200 g';
const supa = 'Juneća supa, 150 g mesa, salata od kupusa sa limunom i malo maslinovog ulja'; const patlidzan = 'Patlidžan sa mesom (150 g mesa) i salata'; const corba = 'Čorba od celera, 2 tanjira, sveže povrće po želji i 30 g prosa skuvanog u čorbi';
const week1 = W(
  ['Ovsene pahuljice 50 g, biljno mleko 200 ml, puna šaka borovnica, orasi 20 g', 'Kaša od ječma', 'Kaša od ječma', 'Čizkejk borovnica', 'Čizkejk borovnica', sir, sir],
  [jabuka, smokve, smokve, 'Jedan grejp', 'Jedan grejp', jabuka, jabuka],
  [piletina, piletina, 'Pastrmka oko 200 g, salata od rendane šargarepe i cvekle i zelena salata sa limunom, začinima i malo maslinovog ulja', supa, supa, patlidzan, patlidzan],
  ['Pastrmka 150 g, kuvana heljda 40 g, salata od kupusa 150 g ili turšija', 'Salata od kupusa sa kiselim mlekom ili kefirom', 'Isto kao za ručak, samo 100 g ribe', corba, corba, '100 g mladog sira sa turšijom, sveže povrće po želji i 40 g kuvane heljde', 'Sardine u sopstvenom soku 150 g, sveže povrće sa limunovim sokom i 40 g kuvane heljde'],
);
const daily: DailyRule[] = [
  { id: 'd1', t: 'Svako jutro, 15 minuta pre doručka: sok od jednog grejpa i kašičica maslinovog ulja, dobro razmućeni', r: '' },
  { id: 'd2', t: 'Pre užine: puna supena kašika krema protiv anemije', r: 'rc3' },
  { id: 'd3', t: 'Voda sa limunom i đumbirom tokom dana', r: '' },
  { id: 'd4', t: 'Umesto obične soli koristiti kalcijumovu so', r: '' },
  { id: 'd5', t: 'Večera najkasnije do 19h', r: '' },
];
const base = { name: 'Gvožđe i hormonalni balans', desc: 'Lagan jelovnik bogat gvožđem, uz redovne obroke i ranu večeru. Količine su orijentacione, a namirnice iste grupe možete menjati.', slots: DEFAULT_SLOTS, weeks: [week1], daily, recipes: ['rc2'] };
export const mealPlans: MealPlanTemplate[] = [{ id: 'mp1', ...base, updatedAt: ago(9) }];
const jelena = clone(week1); [3, 4].forEach((d) => { jelena[d]['Doručak'].t = 'Čizkejk od malina'; });
export const clientPlans: ClientMealPlan[] = [{ id: 'm1', clientId: 'c1', source: 'mp1', ...base, weeks: [jelena], start: ago(8), status: 'published', updatedAt: ago(8),
  recipeEdits: { rc7: { name: 'Čizkejk od malina', ingredients: ['150 g mladog kozijeg ili kravljeg sira, sa što manje mlečne masti', '2 supene kašike lanenog ulja', '1 supena kašika mlevenog lanenog semena', '1 kašičica meda', 'Šaka-dve malina, sveže ili smrznute'], steps: 'U multipraktiku sjediniti sir i ulje do glatke strukture. Ako je potrebno, dodati malo vode.\nLan samleti, umešati sa medom i dodati u smesu. Dodati maline i sve još jednom izblendati.' } } }];
