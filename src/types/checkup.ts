import type { ID, ISODate } from './common';
import type { PlanItem } from './carePlan';

export type Lab = { name: string; value: string; unit: string };
/** Brojčana merenja koja se unose na pregledu */
export type MeasureKey = 'weight' | 'fat' | 'muscle' | 'water' | 'visceral' | 'waist' | 'hips' | 'chest' | 'arm' | 'thigh' | 'sys' | 'dia' | 'pulse' | 'sleep' | 'waterIntake' | 'meals';
export type Measures = { [K in MeasureKey]?: number | null };
export type Checkup = Measures & {
  id: ID; clientId: ID; date: ISODate; type: string; mode: string; activity: string; digestion: string; appetite: string;
  energy: number; stress: number; adherence: number; symptoms: string[]; labs: Lab[]; observations: string; plan: string; next: ISODate; items: PlanItem[];
};
export type Metric = { k: MeasureKey; label: string; unit: string };
