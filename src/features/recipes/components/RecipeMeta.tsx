import { Stack } from '@mui/material';
import { plural } from '@/shared/lib/format';
import { Icon, Label } from '@/shared/ui';
import { catOf } from '../lib/recipes';
import type { Recipe } from '@/types';

export const RecipeMeta = ({ r, sx }: { r: Partial<Recipe>; sx?: object }) => <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', alignItems: 'center', color: 'text.secondary', typography: 'body2', ...sx }}>{r.cat && <Label color={catOf(r)[1]}>{r.cat}</Label>}{r.time ? <Stack direction="row" sx={{ gap: 0.5, alignItems: 'center' }}><Icon i="ph:timer-duotone" size={18} />{r.time} min</Stack> : null}{r.serves ? <Stack direction="row" sx={{ gap: 0.5, alignItems: 'center' }}><Icon i="ph:users-duotone" size={18} />{plural(+r.serves, 'porcija', 'porcije', 'porcija')}</Stack> : null}</Stack>;
