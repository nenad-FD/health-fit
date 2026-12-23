import type { Tone } from '@/types';

export const GCATS: Record<string, [string, Tone]> = { 'Lična nega': ['ph:hand-soap-duotone', 'primary'], 'Veš': ['ph:t-shirt-duotone', 'info'], 'Sudovi': ['ph:fork-knife-duotone', 'warning'], 'Čišćenje kuće': ['ph:spray-bottle-duotone', 'secondary'], 'Za bebe': ['ph:baby-duotone', 'error'] };
export const SHAPES: Record<string, string> = { pump: 'Boca sa pumpicom', bottle: 'Boca', spray: 'Sprej', bar: 'Čvrsti sapun', box: 'Kutija', jar: 'Tegla' };
export const TAGS = ['Bez mirisa', 'Bez sulfata', 'Kratak sastav', 'Biorazgradivo', 'Dopuna', 'Sadrži eterična ulja'];
