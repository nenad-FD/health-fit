import { plural } from '@/shared/lib/format';
import type { Program } from '@/types';

export const days = (p: Pick<Program, 'days'> | null | undefined) => (p?.days ? plural(+p.days, 'dan', 'dana', 'dana') : '');
