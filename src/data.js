import dayjs from 'dayjs';
import { demoItems, goods } from './goods-data';
import sample from './primer-izvestaja.txt?raw';
import { parseReport, split, suggestWeek } from './foods';
const ago = (d) => dayjs().subtract(d, 'day').format('YYYY-MM-DD');
const ahead = (d) => dayjs().add(d, 'day').format('YYYY-MM-DD');

export const GOALS = ['Mršavljenje', 'Dobijanje mase', 'Održavanje', 'Zdravstveni razlozi', 'Sportska ishrana'];
export const CLIENT_STATUS = { active: ['Aktivan', 'success'], paused: ['Na pauzi', 'warning'], done: ['Završen', 'default'] };
export const PROGRAM_STATUS = { published: ['Objavljen', 'success'], draft: ['Nacrt', 'default'] };
export const CATEGORIES = { 'Detoks': 'warning', 'Mršavljenje': 'primary', 'Dobijanje mase': 'secondary', 'Terapijska ishrana': 'info', 'Održavanje': 'success' };
export const SYMPTOMS = ['Nadutost', 'Gorušica', 'Zatvor', 'Glavobolja', 'Umor', 'Zadržavanje vode', 'Nesanica', 'Pojačana glad', 'Želja za slatkim'];
export const ACTIVITY = ['Sedeći način života', 'Laka (1–2x nedeljno)', 'Umerena (3–4x nedeljno)', 'Visoka (5+ nedeljno)'];
export const DIGESTION = ['Uredno', 'Usporeno', 'Ubrzano', 'Promenljivo'];
export const APPETITE = ['Smanjen', 'Normalan', 'Pojačan'];

// Merenja koja se prikazuju na pregledu, u istoriji i na grafikonu
export const METRICS = [
  { k: 'weight', label: 'Težina', unit: 'kg' }, { k: 'fat', label: 'Masno tkivo', unit: '%' }, { k: 'muscle', label: 'Mišićna masa', unit: 'kg' },
  { k: 'water', label: 'Voda u telu', unit: '%' }, { k: 'visceral', label: 'Visceralna mast', unit: 'nivo' },
];
export const GIRTHS = [
  { k: 'waist', label: 'Struk', unit: 'cm' }, { k: 'hips', label: 'Kukovi', unit: 'cm' }, { k: 'chest', label: 'Grudi', unit: 'cm' },
  { k: 'arm', label: 'Nadlaktica', unit: 'cm' }, { k: 'thigh', label: 'Butina', unit: 'cm' },
];

const A = '<p></p>';
const row = (c, t = 'td') => `<tr>${c.map((x) => `<${t}><p>${x}</p></${t}>`).join('')}</tr>`;
const table = (head, rows) => `<table><tbody>${row(head, 'th')}${rows.map((r) => row(r)).join('')}</tbody></table>`;
const ul = (a) => `<ul>${a.map((x) => `<li><p>${x}</p></li>`).join('')}</ul>`;
const ol = (a) => `<ol>${a.map((x) => `<li><p>${x}</p></li>`).join('')}</ol>`;
export const tasks = (a) => `<ul data-type="taskList">${a.map((x) => `<li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>${x}</p></div></li>`).join('')}</ul>`;
const note = (tone, x) => `<div data-callout="${tone}"><p>${x}</p></div>`;
export const day = (n, r = [['Doručak', '', ''], ['Užina', '', ''], ['Ručak', '', ''], ['Užina', '', ''], ['Večera', '', '']]) => `<h2>Dan ${n}</h2>` + table(['Obrok', 'Šta se jede', 'Količina'], r);

export const BLOCKS = [
  { id: 'day', title: 'Dan u programu', hint: 'Tabela sa pet obroka', icon: 'solar:calendar-bold', html: (n) => day(n) + A },
  { id: 'recipe', title: 'Recept', hint: 'Sastojci i priprema', icon: 'solar:chef-hat-bold-duotone', html: () => '<h3>Naziv recepta</h3><p><strong>Sastojci</strong></p>' + ul(['Sastojak i količina', 'Sastojak i količina']) + '<p><strong>Priprema</strong></p>' + ol(['Prvi korak', 'Drugi korak']) + A },
  { id: 'foods', title: 'Dozvoljeno i izbegavati', hint: 'Dve liste namirnica', icon: 'solar:list-bold', html: () => table(['Dozvoljeno', 'Izbegavati'], [['', ''], ['', ''], ['', '']]) + A },
  { id: 'check', title: 'Dnevna lista navika', hint: 'Stavke za štikliranje', icon: 'solar:clipboard-list-bold-duotone', html: () => '<h3>Svakog dana</h3>' + tasks(['Popiti 2 litra vode', 'Šetnja 30 minuta', 'Sedam sati sna']) + A },
  { id: 'info', title: 'Napomena', hint: 'Istaknut savet', icon: 'solar:info-circle-bold', html: () => note('info', 'Upišite napomenu za klijenta.') + A },
  { id: 'warn', title: 'Upozorenje', hint: 'Alergije, lekovi, kada prekinuti', icon: 'solar:danger-triangle-bold', html: () => note('warning', 'Upišite upozorenje.') + A },
];

const citrus = '<p>Sedmodnevni lagani jelovnik sa mnogo citrusa, povrća i tečnosti, osmišljen kao podrška normalnoj cirkulaciji limfe i manjem zadržavanju vode.</p>'
  + note('warning', '<strong>Pre početka:</strong> grejpfrut može da utiče na dejstvo nekih lekova. Ako uzimate terapiju, proverite sa lekarom ili farmaceutom. Program nije namenjen trudnicama, dojiljama i osobama sa bolestima bubrega.')
  + '<h2>Svakog dana</h2>' + tasks(['Čaša mlake vode sa sokom od pola limuna', 'Ukupno 2 litra tečnosti, raspoređeno tokom dana', 'Brza šetnja 30 minuta', 'Bez dodate soli posle 18 časova'])
  + day(1, [['Doručak', 'Ovsena kaša sa pomorandžom i lanom', '50 g ovsa, 1 pomorandža'], ['Užina', 'Grejpfrut i bademi', '½ ploda, 15 g'], ['Ručak', 'Piletina sa limunom i pečenim povrćem', '150 g, 250 g'], ['Užina', 'Kefir', '200 ml'], ['Večera', 'Salata od komorača, pomorandže i rukole', '300 g']])
  + day(2, [['Doručak', 'Grčki jogurt sa mandarinom i orasima', '200 g, 2 ploda, 15 g'], ['Užina', 'Štapići šargarepe i humus', '100 g, 40 g'], ['Ručak', 'Oslić na limunu sa blitvom i krompirom', '180 g, 250 g'], ['Užina', 'Pomorandža', '1 plod'], ['Večera', 'Supa od bundeve sa đumbirom', '350 ml']])
  + '<h3>Citrus voda za ceo dan</h3><p><strong>Sastojci</strong></p>' + ul(['1,5 l vode', '½ limuna i ½ pomorandže, na kolutove', '5 listova nane', '2 kolutića svežeg đumbira']) + '<p><strong>Priprema</strong></p>' + ol(['Citruse dobro oprati i iseći sa korom.', 'Sve sastojke staviti u bokal i preliti vodom.', 'Ostaviti u frižideru najmanje dva sata.'])
  + table(['Dozvoljeno', 'Izbegavati'], [['Limun, pomorandža, mandarina', 'Gazirana i zaslađena pića'], ['Zeleno lisnato povrće', 'Suhomesnati proizvodi'], ['Riba, piletina, mahunarke', 'Gotova jela i grickalice'], ['Laneno seme, orasi, bademi', 'Alkohol']])
  + note('info', 'Ako se tokom programa javi vrtoglavica, slabost ili mučnina, prekinite program i javite se na kontrolu.');
const simple = (intro, d1, habits) => `<p>${intro}</p><h2>Principi</h2>` + tasks(habits) + day(1, d1);

const programs = [
  { id: 'p1', name: 'Čišćenje limfe sa citrusima', category: 'Detoks', days: 7, status: 'published', desc: 'Lagani jelovnik sa citrusima, povrćem i dovoljno tečnosti.', html: citrus, updatedAt: ago(1) },
  { id: 'p2', name: 'Mediteranski plan za mršavljenje', category: 'Mršavljenje', days: 28, status: 'published', desc: 'Umeren deficit, riba dva puta nedeljno, maslinovo ulje i integralne žitarice.', updatedAt: ago(6), html: simple('Četiri nedelje uravnotežene ishrane sa umerenim kalorijskim deficitom.', [['Doručak', 'Integralni hleb, sveži sir, paradajz', '60 g, 80 g'], ['Užina', 'Jabuka', '1 plod'], ['Ručak', 'Losos sa povrćem na žaru', '160 g, 250 g'], ['Užina', 'Jogurt', '180 ml'], ['Večera', 'Salata sa leblebijama', '300 g']], ['Povrće uz svaki glavni obrok', 'Dve kašike maslinovog ulja dnevno', 'Riba dva puta nedeljno']) },
  { id: 'p3', name: 'Niskoglikemijski jelovnik', category: 'Terapijska ishrana', days: 21, status: 'published', desc: 'Za klijente sa insulinskom rezistencijom, uz redovne obroke.', updatedAt: ago(12), html: simple('Obroci sa sporijim oslobađanjem glukoze i redovnim razmacima između njih.', [['Doručak', 'Omlet sa spanaćem i raženi hleb', '2 jaja, 40 g'], ['Užina', 'Orasi', '20 g'], ['Ručak', 'Sočivo sa povrćem', '300 g'], ['Užina', 'Bobičasto voće', '120 g'], ['Večera', 'Ćuretina i brokoli', '150 g, 200 g']], ['Pauza između obroka tri do četiri sata', 'Šetnja 15 minuta posle ručka']) },
  { id: 'p4', name: 'Čista mišićna masa', category: 'Dobijanje mase', days: 56, status: 'published', desc: 'Blagi suficit i raspoređen unos proteina oko treninga.', updatedAt: ago(20), html: simple('Osam nedelja sa blagim kalorijskim suficitom, usklađeno sa treninzima snage.', [['Doručak', 'Ovsena kaša, banana, kikiriki puter', '80 g, 1 kom, 20 g'], ['Užina', 'Skyr i bademi', '200 g, 20 g'], ['Ručak', 'Junetina, pirinač, salata', '180 g, 90 g'], ['Užina', 'Sendvič sa ćuretinom', '1 kom'], ['Večera', 'Jaja i integralni tost', '3 kom, 60 g']], ['Izvor proteina u svakom obroku', 'Obrok u roku od dva sata posle treninga']) },
  { id: 'p5', name: 'Održavanje posle programa', category: 'Održavanje', days: 30, status: 'draft', desc: 'Prelazni period sa više slobode u izboru obroka.', updatedAt: ago(3), html: simple('Postepeno vraćanje namirnica i učenje slobodnog izbora obroka.', undefined, ['Merenje jednom nedeljno', 'Jedan slobodan obrok nedeljno']) },
];

const C = (id, first, last, sex, dob, height, goal, status, programId, extra = {}) => ({ id, first, last, sex, dob, height, goal, status, programIds: programId ? [programId] : [], email: `${first}.${last}@example.com`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj'), phone: '060 555 ' + String(100 + +id.slice(1) * 37).padStart(4, '0'), allergies: [], conditions: '', note: '', createdAt: ago(160), ...extra });
const clients = [
  C('c1', 'Jelena', 'Marković', 'F', '1989-04-12', 168, 'Mršavljenje', 'active', 'p1', { allergies: ['Orašasti plodovi'], conditions: 'Hipotireoza, pod terapijom', note: 'Radi u smenama, obroke nosi na posao.', swapped: ['g4'] }),
  C('c2', 'Nikola', 'Petrović', 'M', '1992-09-30', 184, 'Dobijanje mase', 'active', 'p4'),
  C('c3', 'Milica', 'Jovanović', 'F', '1978-01-22', 163, 'Zdravstveni razlozi', 'active', 'p3', { conditions: 'Insulinska rezistencija' }),
  C('c4', 'Stefan', 'Ilić', 'M', '1985-06-05', 179, 'Mršavljenje', 'paused', 'p2', { allergies: ['Laktoza'] }),
  C('c5', 'Ana', 'Đorđević', 'F', '1996-11-17', 171, 'Sportska ishrana', 'active', 'p4'),
  C('c6', 'Dragan', 'Stojanović', 'M', '1970-03-08', 176, 'Zdravstveni razlozi', 'active', 'p3', { conditions: 'Povišen krvni pritisak' }),
  C('c7', 'Ivana', 'Nikolić', 'F', '1983-07-26', 166, 'Održavanje', 'done', 'p2'),
  C('c8', 'Marko', 'Pavlović', 'M', '1999-12-02', 181, 'Mršavljenje', 'active', 'p2'),
  C('c9', 'Tamara', 'Kostić', 'F', '1991-02-14', 170, 'Mršavljenje', 'active', '', { createdAt: ago(2) }),
];
const K = (id, clientId, d, type, v, extra = {}) => {
  const [weight, fat, muscle, water, visceral, waist, hips, chest, arm, thigh] = v;
  return { id, clientId, date: ago(d), type, mode: 'Uživo', weight, fat, muscle, water, visceral, waist, hips, chest, arm, thigh, sys: 122, dia: 79, pulse: 72, sleep: 7, waterIntake: 1.8, meals: 4, activity: ACTIVITY[1], digestion: 'Uredno', appetite: 'Normalan', energy: 3, stress: 3, adherence: 80, symptoms: [], labs: [], observations: '', plan: '', next: '', items: [], ...extra };
};
const checkups = [
  K('k1', 'c1', 148, 'Prvi pregled', [82.4, 36.2, 28.1, 45.8, 8, 94, 111, 101, 32, 64], { adherence: 0, energy: 2, stress: 4, symptoms: ['Umor', 'Nadutost'], plan: 'Uvesti redovan doručak i vodu. Dnevnik ishrane prve dve nedelje.' }),
  K('k2', 'c1', 112, 'Kontrolni pregled', [80.1, 35.1, 28.2, 46.5, 8, 91.5, 109.5, 100, 31.5, 63], { adherence: 70, plan: 'Nastaviti istim tempom, povećati unos povrća za večeru.' }),
  K('k3', 'c1', 76, 'Kontrolni pregled', [78.3, 34, 28.4, 47.2, 7, 89, 108, 98.5, 31, 62], { adherence: 85, energy: 4 }),
  K('k4', 'c1', 40, 'Kontrolni pregled', [77.6, 33.5, 28.4, 47.4, 7, 88, 107, 98, 30.5, 61.5], { adherence: 60, stress: 4, symptoms: ['Zadržavanje vode', 'Želja za slatkim'], observations: 'Stres na poslu, više preskočenih obroka.' }),
  K('k5', 'c1', 5, 'Kontrolni pregled', [75.8, 32.3, 28.7, 48.3, 6, 85.5, 105.5, 96.5, 30, 60.5], { adherence: 88, energy: 4, stress: 2, sleep: 7.5, waterIntake: 2.2, symptoms: ['Zadržavanje vode'], items: [
    { id: 'i1', kind: 'program', programId: 'p1', note: 'Početi od ponedeljka.' },
    { id: 'i2', kind: 'product', name: 'Limphosan', type: 'Preparat', use: 'Prema uputstvu na pakovanju', when: ['Pre jela'], length: '30 dana', note: '' },
    { id: 'i3', kind: 'product', name: 'Čaj broj 6', type: 'Čaj', use: 'Prema uputstvu na pakovanju', when: ['Ujutru', 'Uveče'], length: '21 dan', note: 'Bez šećera.' },
    { id: 'i4', kind: 'product', name: 'Magnezijum citrat', type: 'Suplement', use: 'Prema uputstvu na pakovanju', when: ['Pred spavanje'], length: '30 dana', note: 'Najmanje 4 sata razmaka od terapije za štitnu žlezdu.' },
    ...demoItems,
  ], next: ahead(9), labs: [{ name: 'Glukoza', value: '5,1', unit: 'mmol/l' }, { name: 'Feritin', value: '24', unit: 'µg/l' }], observations: 'Napredak stabilan, bolja organizacija obroka. Proveriti feritin na sledećoj kontroli.', plan: 'Sedam dana programa sa citrusima, zamenice za orašaste plodove: suncokret i bundeva. Zatim povratak na standardni jelovnik.' }),
  K('k6', 'c2', 90, 'Prvi pregled', [74.2, 14.1, 36.5, 58, 3, 80, 96, 99, 33, 55]), K('k7', 'c2', 18, 'Kontrolni pregled', [77.9, 14.6, 38.4, 58.2, 3, 81.5, 97.5, 102, 35, 57], { next: ahead(3) }),
  K('k8', 'c3', 64, 'Prvi pregled', [79, 37.4, 26.2, 44.9, 10, 97, 110, 103, 32, 62]), K('k9', 'c3', 12, 'Kontrolni pregled', [76.4, 36, 26.4, 45.8, 9, 94, 108.5, 101.5, 31, 61], { next: ahead(16) }),
  K('k10', 'c4', 71, 'Prvi pregled', [98.5, 29.8, 38.2, 51, 13, 106, 108, 112, 37, 64]),
  K('k11', 'c5', 33, 'Prvi pregled', [63.2, 21.5, 27.9, 55.3, 2, 70, 95, 88, 28, 56], { next: ahead(6) }),
  K('k12', 'c6', 102, 'Prvi pregled', [92.7, 30.4, 35.1, 50.1, 15, 108, 105, 110, 34, 58], { sys: 146, dia: 92 }), K('k13', 'c6', 25, 'Kontrolni pregled', [89.6, 29, 35.2, 51.2, 14, 104.5, 103.5, 108, 33.5, 57.5], { sys: 138, dia: 86, next: ahead(1) }),
  K('k14', 'c7', 60, 'Kontrolni pregled', [64.1, 27.3, 25.3, 52, 4, 74, 98, 92, 28, 57]),
  K('k15', 'c8', 20, 'Prvi pregled', [95.3, 27.1, 39.8, 52.8, 9, 101, 109, 110, 38, 66], { next: ahead(12) }),
];
const R = (id, name, type, when, note = '') => ({ id, name, type, use: 'Prema uputstvu na pakovanju', when, length: '', note });
const products = [R('r1', 'Limphosan', 'Preparat', ['Pre jela']), R('r2', 'Čaj broj 6', 'Čaj', ['Ujutru', 'Uveče']), R('r3', 'Magnezijum citrat', 'Suplement', ['Pred spavanje']), R('r4', 'Vitamin D3', 'Suplement', ['Uz jelo']), R('r5', 'Čaj od koprive', 'Čaj', ['Pre podne'])];
const admins = [
  { id: 'a1', first: 'Maja', last: 'Savić', email: 'maja.savic@example.com', phone: '060 555 2010', title: 'Nutricionista', status: 'active', createdAt: ago(310), lastSeen: ago(0) },
  { id: 'a2', first: 'Vladimir', last: 'Tomić', email: 'vladimir.tomic@example.com', phone: '060 555 2034', title: 'Dijetetičar', status: 'active', count: 14, createdAt: ago(205), lastSeen: ago(1) },
  { id: 'a3', first: 'Sanja', last: 'Ristić', email: 'sanja.ristic@example.com', phone: '060 555 2058', title: 'Sportski nutricionista', status: 'active', count: 22, createdAt: ago(180), lastSeen: ago(4) },
  { id: 'a4', first: 'Petar', last: 'Lukić', email: 'petar.lukic@example.com', phone: '060 555 2071', title: 'Nutricionista', status: 'blocked', count: 3, createdAt: ago(96), lastSeen: ago(47) },
];
export const ADMIN_STATUS = { active: ['Aktivan', 'success'], blocked: ['Blokiran', 'error'] };
// Dve liste za istog klijenta, da se vidi kako izgleda promena između dva merenja
const report = parseReport(sample);
const BEFORE = { 'Losos': 'P', 'Banana': 'N', 'Kuvani krompir': 'X', 'Ćuretina': 'N', 'Cvekla': 'N', 'Šargarepa': 'X', 'Sočivo': 'N', 'Kefir (3,5% mlečne masti)': 'N' };
const foodLists = [
  { id: 'l2', clientId: 'c1', checkupId: 'k5', date: ago(5), file: 'izvestaj-decembar.txt', status: 'published', items: report.items, conflicts: report.conflicts },
  { id: 'l1', clientId: 'c1', checkupId: 'k3', date: ago(76), file: 'izvestaj-oktobar.txt', status: 'published', items: report.items.map((x) => (BEFORE[x.n] ? { ...x, s: BEFORE[x.n] } : x)), conflicts: [] },
];
const week = suggestWeek(split(foodLists[0], clients[0]).ok); week[2][1].foods = ['Banana', 'Semenke suncokreta'];
const plans = [{ id: 'm1', clientId: 'c1', status: 'published', updatedAt: ago(30), week }];
export const seed = () => ({ clients, checkups, programs, admins, foodLists, plans, products, goods });
