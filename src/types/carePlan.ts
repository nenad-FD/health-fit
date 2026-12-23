import type { ID } from './common';

/** Stavke plana sa pregleda: program, preparat ili prirodni proizvod. Polja drugih vrsta su opciona, da se lista može pretraživati bez provere vrste. */
export type ProductKind = 'Preparat' | 'Čaj' | 'Suplement' | 'Ulje ili krema' | 'Ostalo';
type ItemBase = { id: ID; note: string; programId?: ID; goodId?: ID; name?: string; type?: string; use?: string; when?: string[]; length?: string };
export type ProgramItem = ItemBase & { kind: 'program'; programId: ID };
export type ProductItem = ItemBase & { kind: 'product'; name: string; type: string; use: string; when: string[]; length: string };
export type GoodItem = ItemBase & { kind: 'good'; goodId: ID };
export type PlanItem = ProgramItem | ProductItem | GoodItem;
/** Preparat iz liste za izbor */
export type Product = { id: ID; name: string; type: string; use: string; when: string[]; length: string; note: string };
