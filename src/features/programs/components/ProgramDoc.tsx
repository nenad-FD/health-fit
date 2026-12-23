import { Stack, Typography } from '@mui/material';
import { plural } from '@/shared/lib/format';
import { Label } from '@/shared/ui';
import { CATEGORIES } from '../constants';
import { DocView } from './doc';
import type { Program } from '@/types';

export const ProgramDoc = ({ p }: { p: Program }) => <><Stack direction="row" sx={{ gap: 1, mb: 1.5 }}><Label color={CATEGORIES[p.category]}>{p.category}</Label>{p.days && <Label>{plural(+p.days, 'dan', 'dana', 'dana')}</Label>}</Stack><Typography variant="h3" component="h1" sx={{ mb: 2 }}>{p.name || 'Program bez naziva'}</Typography><DocView html={p.html} /></>;
