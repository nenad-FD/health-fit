import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Icon } from '@/shared/ui';
import type { Tone } from '@/types';

export const ItemIcon = ({ t: [icon, tone] }: { t: [string, Tone] }) => <Box sx={(t) => ({ width: 48, height: 48, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.12) })}><Icon i={icon} size={28} /></Box>;
