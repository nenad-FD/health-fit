import { Box } from '@mui/material';
import { Tile } from '@/shared/ui';
import { catOf } from '../lib/recipes';
import type { PlanRecipe } from '@/types';

export const RecipeTile = ({ r, s = 48 }: { r: Partial<PlanRecipe> | null | undefined; s?: number }) => { const [i, tone] = catOf(r); return r?.img ? <Box component="img" src={r.img} alt="" sx={{ width: s, height: s, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0, display: 'block' }} /> : <Tile i={i} tone={tone} s={s} />; };
