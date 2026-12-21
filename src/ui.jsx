import { useState } from 'react';
import dayjs from 'dayjs';
import { alpha } from '@mui/material/styles';
import { Avatar, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Link, Menu, MenuItem, Stack, Typography } from '@mui/material';
import icons from './icons.gen.js';
import { go } from './store';

export const Icon = ({ i, size = 20, sx }) => <Box component="svg" aria-hidden viewBox="0 0 24 24" sx={{ width: size, height: size, flexShrink: 0, display: 'block', ...sx }} dangerouslySetInnerHTML={{ __html: icons[i] }} />;

export const Label = ({ color = 'default', children, sx }) => (
  <Box component="span" sx={[(t) => {
    const dark = t.palette.mode === 'dark'; const c = t.palette[color];
    return { height: 24, px: 0.75, borderRadius: 0.75, display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', bgcolor: alpha(c?.main ?? t.palette.grey[500], 0.16), color: c ? (dark ? c.light : c.darker) : 'text.secondary' };
  }, sx]}>{children}</Box>
);
const TONES = ['primary', 'secondary', 'info', 'warning', 'error', 'success'];
export const Face = ({ p, size = 40 }) => {
  const tone = TONES[(p.first.charCodeAt(0) * 3 + p.last.charCodeAt(0)) % 6];
  return <Avatar sx={{ width: size, height: size, fontSize: size * 0.38, fontWeight: 700, bgcolor: `${tone}.lighter`, color: `${tone}.darker` }}>{p.first[0]}{p.last[0]}</Avatar>;
};
export const full = (p) => `${p.first} ${p.last}`;
export const fmt = (d, f = 'DD.MM.YYYY.') => (d ? dayjs(d).format(f) : '–');
export const num = (v, d = 1) => (v === '' || v == null || Number.isNaN(+v) ? '–' : (+(+v).toFixed(d)).toLocaleString('sr-Latn-RS', { maximumFractionDigits: d }));
export const parse = (s) => { const n = parseFloat(String(s ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
export const bmi = (w, h) => (w && h ? w / (h / 100) ** 2 : null);
export const bmiClass = (b) => (b == null ? null : b < 18.5 ? ['Ispod normale', 'info'] : b < 25 ? ['Normalna', 'success'] : b < 30 ? ['Prekomerna', 'warning'] : ['Gojaznost', 'error']);
export const plural = (n, a, b, c) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c}`;

// Promena u odnosu na prethodno merenje; namerno neutralna boja, jer pad težine nije svima cilj
export const Delta = ({ now, prev, unit = '' }) => {
  if (now == null || prev == null || now === '' || prev === '') return null;
  const d = +(now - prev).toFixed(1);
  return <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, color: 'text.secondary', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>{d !== 0 && <Icon i={d > 0 ? 'solar:arrow-right-up-linear' : 'solar:arrow-right-down-linear'} size={16} />}{d === 0 ? 'bez promene' : `${d > 0 ? '+' : '−'}${num(Math.abs(d))} ${unit}`}</Box>;
};

export const Head = ({ title, crumbs, action, back }) => (
  <Stack direction="row" sx={{ mb: { xs: 3, md: 5 }, gap: 2, flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between' }}>
    <Stack direction="row" sx={{ gap: 1, minWidth: 0 }}>
      {back && <IconButton aria-label="Nazad" onClick={() => go(back)} sx={{ mt: -0.5, ml: -1 }}><Icon i="solar:alt-arrow-left-linear" /></IconButton>}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h4" component="h1">{title}</Typography>
        {crumbs && <Stack direction="row" component="nav" aria-label="Putanja" sx={{ mt: 1, gap: 1.5, flexWrap: 'wrap', alignItems: 'center', typography: 'body2' }}>
          {crumbs.map(([t, r], i) => [i > 0 && <Box key={'d' + i} sx={{ width: 4, height: 4, borderRadius: 4, bgcolor: 'text.disabled' }} />, r ? <Link key={i} href={'#' + r} underline="hover" color="text.primary">{t}</Link> : <Box key={i} sx={{ color: 'text.secondary' }}>{t}</Box>])}
        </Stack>}
      </Box>
    </Stack>
    {action && <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>{action}</Stack>}
  </Stack>
);

export const RowMenu = ({ items, label = 'Opcije' }) => {
  const [a, setA] = useState(null);
  return (<>
    <IconButton aria-label={label} onClick={(e) => { e.stopPropagation(); setA(e.currentTarget); }}><Icon i="solar:menu-dots-bold" sx={{ transform: 'rotate(90deg)' }} /></IconButton>
    <Menu open={!!a} anchorEl={a} onClose={() => setA(null)} onClick={(e) => e.stopPropagation()} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { sx: { minWidth: 160 } } }}>
      {items.filter(Boolean).map(([t, i, fn, danger]) => <MenuItem key={t} onClick={() => { setA(null); fn(); }} sx={danger && { color: 'error.main', borderTop: 0 }}><Icon i={i} />{t}</MenuItem>)}
    </Menu>
  </>);
};
export const menuIcons = { view: 'solar:eye-bold', edit: 'solar:pen-bold', del: 'solar:trash-bin-trash-bold', copy: 'solar:copy-bold' };

export const Confirm = ({ open, title, children, action = 'Obriši', onClose, onOk }) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent sx={{ color: 'text.secondary' }}>{children}</DialogContent>
    <DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" color="error" onClick={() => { onOk(); onClose(); }}>{action}</Button></DialogActions>
  </Dialog>
);
export const Empty = ({ icon = 'solar:clipboard-list-bold-duotone', title, text, action }) => (
  <Stack sx={{ alignItems: 'center', textAlign: 'center', py: 8, px: 3, m: 3, borderRadius: 2, bgcolor: 'background.neutral' }}>
    <Icon i={icon} size={64} sx={{ color: 'text.disabled', mb: 2 }} /><Typography variant="h6">{title}</Typography>
    {text && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, maxWidth: 380 }}>{text}</Typography>}
    {action && <Box sx={{ mt: 3 }}>{action}</Box>}
  </Stack>
);
export const Section = ({ title, sub, children, sx, action }) => (
  <Card sx={sx}><Stack direction="row" sx={{ px: 3, pt: 3, gap: 2, justifyContent: 'space-between', alignItems: 'flex-start' }}><Box><Typography variant="h6" component="h2">{title}</Typography>{sub && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{sub}</Typography>}</Box>{action}</Stack><Box sx={{ p: 3 }}>{children}</Box></Card>
);
export const Grid = ({ children, min = 200, gap = 2.5, sx }) => <Box sx={{ display: 'grid', gap, gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))`, ...sx }}>{children}</Box>;
export const Info = ({ label, children }) => <Box sx={{ minWidth: 0 }}><Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>{label}</Typography><Typography variant="body2" component="div" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{children || '–'}</Typography></Box>;
