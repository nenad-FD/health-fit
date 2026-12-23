import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { Tone } from '@/types';
import { Icon } from './Icon';

/** Kvadrat sa ikonicom na obojenoj podlozi */
export const Tile = ({ i, s = 48, tone = 'primary' }: { i: string; s?: number; tone?: Tone }) => <Box sx={(t) => ({ width: s, height: s, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.1) })}><Icon i={i} size={s * 0.58} /></Box>;
