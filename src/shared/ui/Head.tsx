import type { ReactNode } from 'react';
import { Box, IconButton, Link, Stack, Typography } from '@mui/material';
import { go } from '@/shared/store/router';
import { Icon } from './Icon';

/** Putanja: [tekst] ili [tekst, ruta] */
export type Crumb = [string] | [string, string];
type Props = { title: string; crumbs?: Crumb[]; action?: ReactNode; back?: string };
/** Naslov stranice sa putanjom, dugmetom nazad i akcijama */
export const Head = ({ title, crumbs, action, back }: Props) => (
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
