import dayjs from 'dayjs';
import type { LabelColor, Person } from '@/types';

type Num = number | string | null | undefined;
export const full = (p: Person) => `${p.first} ${p.last}`;
export const fmt = (d: string | null | undefined, f = 'DD.MM.YYYY.') => (d ? dayjs(d).format(f) : '–');
export const num = (v: Num, d = 1) => (v === '' || v == null || Number.isNaN(+v) ? '–' : (+(+v).toFixed(d)).toLocaleString('sr-Latn-RS', { maximumFractionDigits: d }));
export const parse = (s: Num) => { const n = parseFloat(String(s ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
export const bmi = (w: number | null | undefined, h: number | null | undefined) => (w && h ? w / (h / 100) ** 2 : null);
export const bmiClass = (b: number | null): [string, LabelColor] | null => (b == null ? null : b < 18.5 ? ['Ispod normale', 'info'] : b < 25 ? ['Normalna', 'success'] : b < 30 ? ['Prekomerna', 'warning'] : ['Gojaznost', 'error']);
export const plural = (n: number, a: string, b: string, c: string) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c}`;
