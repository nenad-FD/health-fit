import type { ID, ISODate } from './common';

export type QuestionType = 'short' | 'long' | 'number' | 'choice' | 'multi' | 'scale' | 'section';
export type Question = { id: ID; type: QuestionType; label: string; hint: string; required?: boolean; options?: string[]; min?: string; max?: string; unit?: string };
export type AnswerValue = string | string[] | number | null;
export type Answers = Record<ID, AnswerValue>;
export type Form = { id: ID; name: string; desc: string; questions: Question[]; updatedAt: ISODate };
export type ResponseStatus = 'sent' | 'progress' | 'done';
/** Upitnik poslat klijentu, sa kopijom pitanja i odgovorima */
export type FormResponse = { id: ID; formId: ID; clientId: ID; name: string; desc: string; questions: Question[]; answers: Answers; status: ResponseStatus; sentAt: ISODate; doneAt?: ISODate };
