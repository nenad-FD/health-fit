import type { ID } from './common';

export type GoodShape = 'pump' | 'bottle' | 'spray' | 'bar' | 'box' | 'jar';
export type Good = { id: ID; name: string; brand: string; cat: string; shape: string; replaces: string; desc: string; ingredients: string; tags: string[]; where: string; warn: string; partner: boolean; image: string };
