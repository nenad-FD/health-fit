import { Box, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { plural } from '@/shared/lib/format';
import { Icon } from '@/shared/ui';
import type { FoodItem, Tone } from '@/types';
import type { FoodCheck } from '../lib/report';

export const foodsN = (n: number) => plural(n, 'namirnica', 'namirnice', 'namirnica');
export const Food = ({ x, color }: { x: FoodItem & Partial<FoodCheck>; color?: Tone }) => <Box component="li" sx={(t) => ({ px: 1.25, py: 0.5, borderRadius: 1, fontSize: 14, fontWeight: 500, bgcolor: color ? alpha(t.palette[color].main, 0.1) : 'background.neutral', display: 'inline-flex', gap: 0.75, alignItems: 'center', overflowWrap: 'anywhere' })}>{x.n}{x.drug && <Tooltip title={x.why + '. Pitajte nutricionistu.'}><Box component="span" tabIndex={0} role="img" aria-label={x.why} sx={{ color: 'warning.main' }}><Icon i="solar:danger-triangle-bold" size={16} /></Box></Tooltip>}</Box>;
export const ulSx = { m: 0, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 0.75 };
