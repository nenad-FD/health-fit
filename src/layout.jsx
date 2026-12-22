import { useState } from 'react';
import dayjs from 'dayjs';
import { alpha } from '@mui/material/styles';
import { Badge, Box, Button, ButtonBase, Dialog, Divider, Drawer, IconButton, InputAdornment, List, ListItemButton, Menu, MenuItem, Popover, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { go, useStore } from './store';
import { Face, Icon, Label, fmt, full } from './ui';
import { GOODS } from './features';

export const ROLES = {
  super: { label: 'Super admin', home: 'admini', who: { first: 'Goran', last: 'Vasić', email: 'goran.vasic@example.com' }, nav: [['Upravljanje', [['admini', 'Administratori', 'solar:shield-user-bold-duotone']]]] },
  admin: { label: 'Admin', home: 'klijenti', who: { first: 'Maja', last: 'Savić', email: 'maja.savic@example.com' }, nav: [['Praksa', [['klijenti', 'Klijenti', 'solar:users-group-rounded-bold-duotone'], ['programi', 'Programi', 'solar:notebook-bold-duotone'], ['ishrana', 'Planovi ishrane', 'ph:bowl-food-duotone'], ['recepti', 'Recepti', 'ph:chef-hat-duotone'], ['upitnici', 'Upitnici', 'ph:clipboard-text-duotone'], ['preparati', 'Preparati', 'ph:pill-duotone'], GOODS && ['proizvodi', 'Prirodni proizvodi', 'ph:hand-soap-duotone']].filter(Boolean)]] },
  client: { label: 'Klijent', home: 'portal', who: { first: 'Jelena', last: 'Marković', email: 'jelena.markovic@example.com' }, nav: [['Moj prostor', [['portal', 'Moj plan', 'ph:list-checks-duotone'], ['portal-ishrana', 'Ishrana', 'ph:bowl-food-duotone'], ['portal-namirnice', 'Namirnice', 'ph:orange-duotone'], GOODS && ['portal-dom', 'Moj dom', 'ph:house-line-duotone'], ['portal-upitnici', 'Upitnici', 'ph:clipboard-text-duotone'], ['portal-pregledi', 'Moji pregledi', 'solar:heart-pulse-bold-duotone']].filter(Boolean)]] },
};
export const roleOf = (r) => (r.startsWith('admini') ? 'super' : r.startsWith('portal') ? 'client' : 'admin');
const isActive = (item, r) => item === r || (item === 'portal' && r.startsWith('portal-program-')) || (item === 'klijenti' && /^(klijent|pregled|uvoz)-/.test(r)) || (item === 'programi' && r.startsWith('program-')) || (item === 'ishrana' && r.startsWith('ishrana-')) || (item === 'recepti' && r.startsWith('recept-')) || (item === 'upitnici' && /^(upitnik|odgovori)-/.test(r)) || (item === 'portal-upitnici' && r.startsWith('portal-upitnik-')) || (item === 'portal-pregledi' && r.startsWith('portal-pregled-'));

const Logo = () => (
  <Stack direction="row" component="a" href="#klijenti" sx={{ alignItems: 'center', gap: 1.25, textDecoration: 'none', color: 'text.primary' }}>
    <Box component="svg" viewBox="0 0 40 40" aria-hidden sx={{ width: 36, height: 36 }}><rect width="40" height="40" rx="11" fill="#00A76F" /><path d="M20 32S7.5 24.5 7.5 16.2A6.7 6.7 0 0 1 20 12.9a6.7 6.7 0 0 1 12.5 3.3C32.5 24.5 20 32 20 32z" fill="#fff" /><path d="M11.5 20.5h4.2l2.4-5 3.6 9 2.3-4h4.5" fill="none" stroke="#007867" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></Box>
    <Typography sx={{ fontFamily: 'Barlow', fontWeight: 800, fontSize: 24, lineHeight: 1, whiteSpace: 'nowrap' }}>Health &amp; Fit</Typography>
  </Stack>
);

function Nav({ role, route, close }) {
  const { reset } = useStore();
  return (
    <Stack sx={{ height: 1, px: 2, pb: 2 }}>
      <Box sx={{ px: 1.5, py: 2.5 }}><Logo /></Box>
      {ROLES[role].nav.map(([g, items]) => <Box key={g} component="nav" aria-label={g}>
        <Typography sx={{ px: 1.5, pt: 2, pb: 1, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary' }}>{g}</Typography>
        {items.map(([r, t, i]) => { const on = isActive(r, route); return (
          <ButtonBase key={r} component="a" href={'#' + r} aria-current={on ? 'page' : undefined} onClick={close} sx={(th) => ({ width: 1, minHeight: 44, mb: 0.5, px: 1.5, gap: 1.5, borderRadius: 1, justifyContent: 'flex-start', fontSize: 14, fontWeight: on ? 600 : 500, color: on ? (th.palette.mode === 'dark' ? 'primary.light' : 'primary.dark') : 'text.secondary', bgcolor: on ? alpha(th.palette.primary.main, 0.1) : 'transparent', '&:hover': { bgcolor: on ? alpha(th.palette.primary.main, 0.16) : 'action.hover' } })}><Icon i={i} size={24} />{t}</ButtonBase>
        ); })}
      </Box>)}
      <Box sx={{ flexGrow: 1 }} />
      <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
        <Typography variant="subtitle2">Prototip sa primer podacima</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>Izmene se čuvaju samo u ovom pregledaču.</Typography>
        <Button size="small" variant="outlined" startIcon={<Icon i="solar:restart-bold" size={16} />} onClick={reset}>Vrati primer podatke</Button>
      </Box>
    </Stack>
  );
}

function RoleSwitch({ role }) {
  const [a, setA] = useState(null); const { who, label } = ROLES[role];
  return (<>
    <ButtonBase aria-label="Promeni ulogu" onClick={(e) => setA(e.currentTarget)} sx={{ gap: 1, px: 1, py: 0.75, borderRadius: 1 }}>
      <Face p={who} size={28} /><Typography variant="subtitle2" sx={{ display: { xs: 'none', sm: 'block' } }}>{full(who)}</Typography>
      <Label color={role === 'super' ? 'secondary' : role === 'admin' ? 'primary' : 'info'}>{label}</Label><Icon i="solar:alt-arrow-down-linear" size={16} />
    </ButtonBase>
    <Menu open={!!a} anchorEl={a} onClose={() => setA(null)}>
      <Typography variant="caption" sx={{ px: 1.25, py: 0.75, display: 'block', color: 'text.secondary' }}>Pogledaj aplikaciju kao</Typography>
      {Object.entries(ROLES).map(([k, r]) => <MenuItem key={k} selected={k === role} onClick={() => { setA(null); go(r.home); }}><Face p={r.who} size={32} /><Box sx={{ minWidth: 170 }}><Typography variant="subtitle2">{full(r.who)}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{r.label}</Typography></Box></MenuItem>)}
    </Menu>
  </>);
}

const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj');
export const match = (hay, q) => fold(hay).includes(fold(q.trim()));

function Search() {
  const [open, setOpen] = useState(false); const [q, setQ] = useState(''); const { db } = useStore();
  const hits = [...db.clients.map((c) => ({ t: full(c), s: c.email, r: 'klijent-' + c.id, g: 'Klijent' })), ...db.programs.map((p) => ({ t: p.name, s: p.category, r: 'program-' + p.id, g: 'Program' }))].filter((x) => match(x.t + ' ' + x.s, q)).slice(0, 7);
  const open1 = (r) => { setOpen(false); setQ(''); go(r); };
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

function Upcoming() {
  const [a, setA] = useState(null); const { db } = useStore(); const today = dayjs().startOf('day');
  const list = db.clients.map((c) => { const k = db.checkups.filter((x) => x.clientId === c.id).sort((x, y) => y.date.localeCompare(x.date))[0]; return k?.next ? { c, d: k.next } : null; }).filter((x) => x && !dayjs(x.d).isBefore(today)).sort((x, y) => x.d.localeCompare(y.d));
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

export function Layout({ route, children, mode, toggleMode }) {
  const role = roleOf(route); const [open, setOpen] = useState(false);
  const nav = <Nav role={role} route={route} close={() => setOpen(false)} />;
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box component="aside" sx={{ width: 280, flexShrink: 0, display: { xs: 'none', lg: 'block' }, position: 'sticky', top: 0, height: '100vh', borderRight: 1, borderColor: 'divider' }}>{nav}</Box>
      <Drawer open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: 280, bgcolor: 'background.default' } } }}>{nav}</Drawer>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Stack component="header" direction="row" sx={(t) => ({ position: 'sticky', top: 0, zIndex: 20, height: 68, px: { xs: 1.5, md: 4 }, alignItems: 'center', gap: 0.5, bgcolor: alpha(t.palette.background.default, 0.9), backdropFilter: 'blur(6px)' })}>
          <IconButton aria-label="Otvori meni" onClick={() => setOpen(true)} sx={{ display: { lg: 'none' } }}><Icon i="solar:hamburger-menu-linear" size={24} /></IconButton>
          <RoleSwitch role={role} /><Box sx={{ flexGrow: 1 }} />
          {role === 'admin' && <><Search /><Upcoming /></>}
          <Tooltip title={mode === 'dark' ? 'Svetla tema' : 'Tamna tema'}><IconButton aria-label="Promeni temu" onClick={toggleMode}><Icon i={mode === 'dark' ? 'solar:sun-2-bold-duotone' : 'solar:moon-bold-duotone'} size={24} /></IconButton></Tooltip>
        </Stack>
        <Box component="main" sx={{ px: { xs: 2, md: 5 }, pt: { xs: 2, md: 3 }, pb: 10, maxWidth: 1320, mx: 'auto' }}>{children}</Box>
      </Box>
    </Box>
  );
}
