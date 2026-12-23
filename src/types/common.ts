/** Zajednički osnovni tipovi */
export type ID = string;
/** Datum u formatu YYYY-MM-DD */
export type ISODate = string;
/** Boje iz teme koje koriste oznake i ikonice */
export type Tone = 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';
export type LabelColor = Tone | 'default';
/** Status sa nazivom i bojom, npr. { active: ['Aktivan', 'success'] } */
export type StatusMap<K extends string = string> = Record<K, [string, LabelColor]>;
/** Iconify naziv ikonice, npr. 'solar:pen-bold' */
export type IconName = string;
export type Person = { first: string; last: string; email?: string };
export type PublishStatus = 'published' | 'draft';
