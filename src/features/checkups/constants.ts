import type { MeasureKey, Metric } from '@/types';

export const SYMPTOMS = ['Nadutost', 'Gorušica', 'Zatvor', 'Glavobolja', 'Umor', 'Zadržavanje vode', 'Nesanica', 'Pojačana glad', 'Želja za slatkim'];
export const ACTIVITY = ['Sedeći način života', 'Laka (1–2x nedeljno)', 'Umerena (3–4x nedeljno)', 'Visoka (5+ nedeljno)'];
export const DIGESTION = ['Uredno', 'Usporeno', 'Ubrzano', 'Promenljivo'];
export const APPETITE = ['Smanjen', 'Normalan', 'Pojačan'];
// Merenja koja se prikazuju na pregledu, u istoriji i na grafikonu
export const METRICS: Metric[] = [
  { k: 'weight', label: 'Težina', unit: 'kg' }, { k: 'fat', label: 'Masno tkivo', unit: '%' }, { k: 'muscle', label: 'Mišićna masa', unit: 'kg' },
  { k: 'water', label: 'Voda u telu', unit: '%' }, { k: 'visceral', label: 'Visceralna mast', unit: 'nivo' },
];
export const GIRTHS: Metric[] = [
  { k: 'waist', label: 'Struk', unit: 'cm' }, { k: 'hips', label: 'Kukovi', unit: 'cm' }, { k: 'chest', label: 'Grudi', unit: 'cm' },
  { k: 'arm', label: 'Nadlaktica', unit: 'cm' }, { k: 'thigh', label: 'Butina', unit: 'cm' },
];
/** Sva brojčana polja pregleda */
export const NUMS: MeasureKey[] = [...METRICS, ...GIRTHS, { k: 'sys' as const }, { k: 'dia' as const }, { k: 'pulse' as const }, { k: 'sleep' as const }, { k: 'waterIntake' as const }, { k: 'meals' as const }].map((m) => m.k);
export const LAB_UNITS: Record<string, string> = { 'Glukoza': 'mmol/l', 'HbA1c': '%', 'Insulin': 'mIU/l', 'Holesterol': 'mmol/l', 'LDL': 'mmol/l', 'HDL': 'mmol/l', 'Trigliceridi': 'mmol/l', 'Feritin': 'µg/l', 'Vitamin D': 'nmol/l', 'TSH': 'mIU/l' };
export const SCALE: Record<'energy' | 'stress', string[]> = { energy: ['Veoma niska', 'Niska', 'Srednja', 'Dobra', 'Odlična'], stress: ['Veoma nizak', 'Nizak', 'Srednji', 'Visok', 'Veoma visok'] };
