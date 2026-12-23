import { useState } from 'react';
import { Badge, Box, Divider, IconButton, List, ListItemButton, Popover, Tooltip, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { fmt, full } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Face, Icon, Label } from '@/shared/ui';
import type { Client } from '@/types';

export function Upcoming() {
  const [a, setA] = useState<HTMLElement | null>(null); const { db } = useStore(); const today = dayjs().startOf('day');
  const list = db.clients.map((c) => { const k = db.checkups.filter((x) => x.clientId === c.id).sort((x, y) => y.date.localeCompare(x.date))[0]; return k?.next ? { c, d: k.next } : null; }).filter((x): x is { c: Client; d: string } => !!x && !dayjs(x.d).isBefore(today)).sort((x, y) => x.d.localeCompare(y.d));
  const soon = list.filter((x) => dayjs(x.d).diff(today, 'day') <= 7).length;
  return (<>
    <Tooltip title="Zakazane kontrole"><IconButton aria-label="Zakazane kontrole" onClick={(e) => setA(e.currentTarget)}><Badge badgeContent={soon} color="error"><Icon i="solar:bell-bing-bold-duotone" size={24} /></Badge></IconButton></Tooltip>
    <Popover open={!!a} anchorEl={a} onClose={() => setA(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { sx: { width: 340 } } }}>
      <Typography variant="h6" sx={{ p: 2 }}>Zakazane kontrole</Typography><Divider />
      <List sx={{ p: 1, maxHeight: 360, overflow: 'auto' }}>{list.map(({ c, d }) => { const n = dayjs(d).diff(today, 'day'); return <ListItemButton key={c.id} sx={{ borderRadius: 1, gap: 1.5 }} onClick={() => { setA(null); go('klijent-' + c.id); }}><Face p={c} size={36} /><Box sx={{ flexGrow: 1 }}><Typography variant="subtitle2">{full(c)}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{fmt(d)}</Typography></Box><Label color={n <= 7 ? 'warning' : 'default'}>{n === 0 ? 'danas' : n === 1 ? 'sutra' : `za ${n} dana`}</Label></ListItemButton>; })}
        {!list.length && <Typography variant="body2" sx={{ p: 2, color: 'text.secondary' }}>Nema zakazanih kontrola.</Typography>}</List>
    </Popover>
  </>);
}
