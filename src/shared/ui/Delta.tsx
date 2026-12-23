import { Box } from '@mui/material';
import { num } from '@/shared/lib/format';
import { Icon } from './Icon';

// Promena u odnosu na prethodno merenje; namerno neutralna boja, jer pad težine nije svima cilj
type Props = { now: number | string | null | undefined; prev: number | string | null | undefined; unit?: string };
export const Delta = ({ now, prev, unit = '' }: Props) => {
  if (now == null || prev == null || now === '' || prev === '') return null;
  const d = +(+now - +prev).toFixed(1);
  return <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, color: 'text.secondary', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>{d !== 0 && <Icon i={d > 0 ? 'solar:arrow-right-up-linear' : 'solar:arrow-right-down-linear'} size={16} />}{d === 0 ? 'bez promene' : `${d > 0 ? '+' : '−'}${num(Math.abs(d))} ${unit}`}</Box>;
};
