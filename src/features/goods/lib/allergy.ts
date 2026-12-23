import { allergyOf } from '@/features/nutrition';
import type { Client, Good } from '@/types';

// Latinski nazivi sa deklaracije (INCI) prevedeni na alergene iz kartona klijenta
const INCI: [RegExp, string][] = [[/prunus amygdalus|juglans|corylus|macadamia|anacardium|pistacia|carya/, 'orah badem'], [/arachis/, 'kikiriki'], [/triticum|hordeum|secale/, 'pšenica ječam'], [/glycine soja|glycine max/, 'soja'], [/\blac\b|casein|kazein|lactis/, 'mleko'], [/\bovum\b|egg /, 'jaja']];
export const goodAllergy = (g: Pick<Good, 'name' | 'ingredients'>, client: Client) => { const t = `${g.name} ${g.ingredients}`; return allergyOf({ c: '', n: t + ' ' + INCI.filter(([r]) => r.test(t.toLowerCase())).map(([, x]) => x).join(' ') }, client); };
