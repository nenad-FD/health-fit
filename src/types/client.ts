import type { ID, ISODate } from './common';

export type ClientStatus = 'active' | 'paused' | 'done';
export type Client = {
  id: ID; first: string; last: string; sex: 'F' | 'M'; dob: ISODate; height: number | null; goal: string; status: ClientStatus;
  programIds: ID[]; email: string; phone: string; allergies: string[]; conditions: string; note: string; createdAt: ISODate;
  /** Prirodni proizvodi koje klijent već koristi (modul je isključen za MVP) */
  swapped?: ID[];
};
