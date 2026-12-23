import { useState } from 'react';
import { Box, Dialog, IconButton, InputAdornment, List, ListItemButton, TextField, Tooltip, Typography } from '@mui/material';
import { full } from '@/shared/lib/format';
import { match } from '@/shared/lib/text';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Icon, Label } from '@/shared/ui';

export function Search() {
  const [open, setOpen] = useState(false); const [q, setQ] = useState(''); const { db } = useStore();
  const hits = [...db.clients.map((c) => ({ t: full(c), s: c.email, r: 'klijent-' + c.id, g: 'Klijent' })), ...db.programs.map((p) => ({ t: p.name, s: p.category, r: 'program-' + p.id, g: 'Program' }))].filter((x) => match(x.t + ' ' + x.s, q)).slice(0, 7);
  const open1 = (r: string) => { setOpen(false); setQ(''); go(r); };
  return (<>
    <Tooltip title="Pretraži klijente i programe"><IconButton aria-label="Pretraga" onClick={() => setOpen(true)}><Icon i="ri:search-line" /></IconButton></Tooltip>
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}>
      <Box component="form" onSubmit={(e) => { e.preventDefault(); hits[0] && open1(hits[0].r); }} sx={{ p: 2 }}><TextField id="global-search" autoFocus fullWidth placeholder="Ime klijenta ili naziv programa" value={q} onChange={(e) => setQ(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Pretraga' }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} /></Box>
      <List sx={{ px: 1, pb: 2, pt: 0 }}>
        {hits.map((h) => <ListItemButton key={h.r} onClick={() => open1(h.r)} sx={{ borderRadius: 1, gap: 2 }}><Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="subtitle2">{h.t}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{h.s}</Typography></Box><Label color={h.g === 'Klijent' ? 'info' : 'primary'}>{h.g}</Label></ListItemButton>)}
        {!hits.length && <Typography sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>Nema rezultata za „{q}“</Typography>}
      </List>
    </Dialog>
  </>);
}
