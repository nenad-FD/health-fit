import type { Tone } from '@/types';

/** Vrste preparata: [ikonica, boja] */
export const KINDS: Record<string, [string, Tone]> = { 'Preparat': ['ph:pill-duotone', 'secondary'], 'Čaj': ['ph:tea-bag-duotone', 'success'], 'Suplement': ['ph:flask-duotone', 'info'], 'Ulje ili krema': ['ph:drop-duotone', 'warning'], 'Ostalo': ['ph:package-duotone', 'error'] };
export const WHEN = ['Ujutru natašte', 'Ujutru', 'Pre podne', 'Pre jela', 'Uz jelo', 'Posle jela', 'Po podne', 'Uveče', 'Pred spavanje', 'Po potrebi'];
export const PROGRAM: [string, Tone] = ['solar:notebook-bold-duotone', 'primary'];
