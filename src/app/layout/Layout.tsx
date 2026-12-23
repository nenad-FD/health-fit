import { useState } from 'react';
import { Box, Button, ButtonBase, Drawer, IconButton, Menu, MenuItem, Stack, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Search } from '@/app/layout/GlobalSearch';
import { Upcoming } from '@/app/layout/UpcomingCheckups';
import { isActive, roleOf, ROLES } from '@/app/layout/roles';
import { full } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Face, Icon, Label } from '@/shared/ui';
import type { ReactNode } from 'react';
import type { Role } from './roles';

const Logo = () => (
  <Stack direction="row" component="a" href="#klijenti" sx={{ alignItems: 'center', gap: 1.25, textDecoration: 'none', color: 'text.primary' }}>
    <Box component="svg" viewBox="0 0 40 40" aria-hidden sx={{ width: 36, height: 36 }}><rect width="40" height="40" rx="11" fill="#00A76F" /><path d="M20 32S7.5 24.5 7.5 16.2A6.7 6.7 0 0 1 20 12.9a6.7 6.7 0 0 1 12.5 3.3C32.5 24.5 20 32 20 32z" fill="#fff" /><path d="M11.5 20.5h4.2l2.4-5 3.6 9 2.3-4h4.5" fill="none" stroke="#007867" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></Box>
    <Typography sx={{ fontFamily: 'Barlow', fontWeight: 800, fontSize: 24, lineHeight: 1, whiteSpace: 'nowrap' }}>Health &amp; Fit</Typography>
  </Stack>
);
function Nav({ role, route, close }: { role: Role; route: string; close: () => void }) {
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
function RoleSwitch({ role }: { role: Role }) {
  const [a, setA] = useState<HTMLElement | null>(null); const { who, label } = ROLES[role];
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
export function Layout({ route, children, mode, toggleMode }: { route: string; children: ReactNode; mode: 'light' | 'dark'; toggleMode: () => void }) {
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
