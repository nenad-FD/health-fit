import type { ID, ISODate, PublishStatus } from './common';

export type ProgramCategory = 'Detoks' | 'Mršavljenje' | 'Dobijanje mase' | 'Terapijska ishrana' | 'Održavanje';
export type Program = { id: ID; name: string; category: ProgramCategory; days: number | string | null; status: PublishStatus; desc: string; html: string; updatedAt: ISODate };
