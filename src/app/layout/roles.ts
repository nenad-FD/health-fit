import { GOODS } from '@/shared/config/features';
import type { Person } from '@/types';

export type Role = 'super' | 'admin' | 'client';
/** Stavka menija: [ruta, naziv, ikonica] */
export type NavItem = [string, string, string];
type RoleConfig = { label: string; home: string; who: Person; nav: [string, NavItem[]][] };
export const ROLES: Record<Role, RoleConfig> = {
  super: { label: 'Super admin', home: 'admini', who: { first: 'Goran', last: 'Vasić', email: 'goran.vasic@example.com' }, nav: [['Upravljanje', [['admini', 'Administratori', 'solar:shield-user-bold-duotone']]]] },
  admin: { label: 'Admin', home: 'klijenti', who: { first: 'Maja', last: 'Savić', email: 'maja.savic@example.com' }, nav: [['Praksa', [['klijenti', 'Klijenti', 'solar:users-group-rounded-bold-duotone'], ['programi', 'Programi', 'solar:notebook-bold-duotone'], ['ishrana', 'Planovi ishrane', 'ph:bowl-food-duotone'], ['recepti', 'Recepti', 'ph:chef-hat-duotone'], ['upitnici', 'Upitnici', 'ph:clipboard-text-duotone'], ['preparati', 'Preparati', 'ph:pill-duotone'], GOODS && ['proizvodi', 'Prirodni proizvodi', 'ph:hand-soap-duotone']].filter((x): x is NavItem => !!x)]] },
  client: { label: 'Klijent', home: 'portal', who: { first: 'Jelena', last: 'Marković', email: 'jelena.markovic@example.com' }, nav: [['Moj prostor', [['portal', 'Moj plan', 'ph:list-checks-duotone'], ['portal-ishrana', 'Ishrana', 'ph:bowl-food-duotone'], ['portal-namirnice', 'Namirnice', 'ph:orange-duotone'], GOODS && ['portal-dom', 'Moj dom', 'ph:house-line-duotone'], ['portal-upitnici', 'Upitnici', 'ph:clipboard-text-duotone'], ['portal-pregledi', 'Moji pregledi', 'solar:heart-pulse-bold-duotone']].filter((x): x is NavItem => !!x)]] },
};
export const roleOf = (r: string): Role => (r.startsWith('admini') ? 'super' : r.startsWith('portal') ? 'client' : 'admin');
export const isActive = (item: string, r: string) => item === r || (item === 'portal' && r.startsWith('portal-program-')) || (item === 'klijenti' && /^(klijent|pregled|uvoz)-/.test(r)) || (item === 'programi' && r.startsWith('program-')) || (item === 'ishrana' && r.startsWith('ishrana-')) || (item === 'recepti' && r.startsWith('recept-')) || (item === 'upitnici' && /^(upitnik|odgovori)-/.test(r)) || (item === 'portal-upitnici' && r.startsWith('portal-upitnik-')) || (item === 'portal-pregledi' && r.startsWith('portal-pregled-'));
