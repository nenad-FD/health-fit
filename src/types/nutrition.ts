import type { ID, ISODate, PublishStatus } from './common';

/** Ocena namirnice sa uređaja: pozitivno, neutralno, negativno */
export type FoodStatus = 'P' | 'N' | 'X';
export type FoodItem = { c: string; n: string; s: FoodStatus; show?: boolean };
export type FoodConflict = { k: string; n: string; st: FoodStatus[] };
export type FoodList = { id: ID; clientId: ID; checkupId: ID; date: ISODate; file: string; status: PublishStatus; items: FoodItem[]; conflicts: FoodConflict[] };
