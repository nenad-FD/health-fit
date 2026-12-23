import { demoItems } from '@/features/goods/seed';
import { ago, ahead } from '@/shared/lib/date';
import type { Checkup } from '@/types';
import { ACTIVITY } from './constants';

type Values = [number, number, number, number, number, number, number, number, number, number];
const K = (id: string, clientId: string, d: number, type: string, v: Values, extra: Partial<Checkup> = {}): Checkup => {
  const [weight, fat, muscle, water, visceral, waist, hips, chest, arm, thigh] = v;
  return { id, clientId, date: ago(d), type, mode: 'Uživo', weight, fat, muscle, water, visceral, waist, hips, chest, arm, thigh, sys: 122, dia: 79, pulse: 72, sleep: 7, waterIntake: 1.8, meals: 4, activity: ACTIVITY[1], digestion: 'Uredno', appetite: 'Normalan', energy: 3, stress: 3, adherence: 80, symptoms: [], labs: [], observations: '', plan: '', next: '', items: [], ...extra };
};
export const checkups: Checkup[] = [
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
