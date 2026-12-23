import type { ID, ISODate } from './common';

export type AdminStatus = 'active' | 'blocked';
export type Admin = { id: ID; first: string; last: string; email: string; phone: string; title: string; status: AdminStatus; count?: number; createdAt: ISODate; lastSeen?: ISODate };
