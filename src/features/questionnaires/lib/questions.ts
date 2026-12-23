import { plural } from '@/shared/lib/format';
import type { Answers, Question, QuestionType } from '@/types';

export const newQuestion = (type: QuestionType, id: string): Question => ({ id, type, label: '', hint: '', required: false, ...(type === 'choice' || type === 'multi' ? { options: ['', ''] } : {}), ...(type === 'scale' ? { min: 'Veoma loše', max: 'Odlično' } : {}), ...(type === 'number' ? { unit: '' } : {}) });
/** Prava pitanja, bez naslova odeljaka */
export const asked = (qs: Question[]) => qs.filter((q) => q.type !== 'section');
export const answered = (q: Question, a: Answers | undefined) => { const v = a?.[q.id]; return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== ''; };
export const missing = (qs: Question[], a: Answers) => asked(qs).filter((q) => q.required && !answered(q, a));
export const questionsN = (n: number) => plural(n, 'pitanje', 'pitanja', 'pitanja');
// Pitanja grupisana po odeljcima; pitanja pre prvog naslova idu u odeljak bez naslova
export type QuestionSection = { s: Question | null; items: Question[] };
export const sections = (qs: Question[]) => qs.reduce<QuestionSection[]>((a, q) => { if (q.type === 'section') a.push({ s: q, items: [] }); else { if (!a.length) a.push({ s: null, items: [] }); a.at(-1)!.items.push(q); } return a; }, []);
/** Redni broj pitanja (naslovi odeljaka nemaju broj) */
export const numbers = (qs: Question[]) => { let n = 0; return Object.fromEntries(qs.map((q) => [q.id, q.type === 'section' ? null : ++n])); };
