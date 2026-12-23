import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Icon, Label } from '@/shared/ui';
import { DAYS } from '../constants';
import { slotIcon } from '../lib/plan';
import type { ReactNode } from 'react';

// Tabela nedelje: obroci u redovima, dani u kolonama (kao papirni plan)
export function WeekGrid({ slots, render, now }: { slots: string[]; render: (slot: string, day: number) => ReactNode; now?: number }) {
  const head = { px: 1.5, py: 1.25, typography: 'subtitle2', borderBottom: 1, borderColor: 'divider' };
  return <Box sx={{ overflowX: 'auto' }}><Box role="table" sx={{ display: 'grid', gridTemplateColumns: '104px repeat(7, minmax(136px, 1fr))', minWidth: 1056 }}>
    <Box role="row" sx={{ display: 'contents' }}><Box sx={{ ...head, position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper' }} />{DAYS.map((d, i) => <Box key={d} role="columnheader" sx={{ ...head, color: now === i ? 'primary.main' : 'text.primary', borderLeft: '1px dashed', borderLeftColor: 'divider' }}>{d}{now === i && <Label color="primary" sx={{ ml: 1 }}>danas</Label>}</Box>)}</Box>
    {slots.map((s, r) => <Box key={s} role="row" sx={{ display: 'contents' }}>
      <Box role="rowheader" sx={{ p: 1.5, position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper', borderTop: r ? '1px dashed' : 0, borderColor: 'divider' }}><Icon i={slotIcon(s)} size={22} sx={{ color: 'primary.main', mb: 0.5 }} /><Typography variant="subtitle2" sx={{ lineHeight: 1.3 }}>{s}</Typography></Box>
      {DAYS.map((d, i) => <Box key={d} role="cell" sx={{ p: 1.5, minHeight: 96, borderTop: r ? '1px dashed' : 0, borderLeft: '1px dashed', borderColor: 'divider', bgcolor: (t) => (now === i ? alpha(t.palette.primary.main, 0.04) : 'transparent') }}>{render(s, i)}</Box>)}
    </Box>)}
  </Box></Box>;
}
