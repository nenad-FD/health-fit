import { useState } from 'react';
import { Alert, Box, ButtonBase, Typography } from '@mui/material';
import { fmt } from '@/shared/lib/format';
import type { ReactNode } from 'react';
import type { FoodList } from '@/types';
import type { PlanWarning } from '../lib/plan';

export function Warnings({ warn, list, action }: { warn: PlanWarning[]; list: FoodList | undefined; action?: ReactNode }) {
  const [all, setAll] = useState(false); const shown = all ? warn : warn.slice(0, 3);
  return <Alert severity="warning" sx={{ mb: 3, borderRadius: 1.5 }} action={action}><Typography variant="subtitle2" sx={{ mb: 0.5 }}>Ne slaže se sa listom namirnica{list ? ` od ${fmt(list.date)}` : ''} ({warn.length})</Typography>{shown.map((x) => <Box key={x.n}><b>{x.n}</b>: {x.why}. U obroku: {x.where.join('; ')}.</Box>)}{warn.length > 3 && <ButtonBase onClick={() => setAll(!all)} sx={{ mt: 0.75, typography: 'body2', fontWeight: 600, textDecoration: 'underline' }}>{all ? 'Prikaži manje' : `Prikaži još ${warn.length - 3}`}</ButtonBase>}</Alert>;
}
