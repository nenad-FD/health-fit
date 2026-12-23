import { useEffect, useMemo, useState } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { Page } from '@/app/AdminRoutes';
import { load } from '@/app/data/persistence';
import { seed } from '@/app/data/seed';
import { Layout } from '@/app/layout/Layout';
import { useRoute } from '@/shared/store/router';
import { StoreProvider } from '@/shared/store/store';
import { makeTheme } from '@/shared/theme/theme';

type Mode = 'light' | 'dark';
const sysMode = (): Mode => (document.documentElement.dataset.theme as Mode) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
export function App() {
  const route = useRoute(); const [mode, setMode] = useState(sysMode);
  useEffect(() => { const f = () => setMode(sysMode()); const o = new MutationObserver(f); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); const q = matchMedia('(prefers-color-scheme: dark)'); q.addEventListener('change', f); return () => { o.disconnect(); q.removeEventListener('change', f); }; }, []);
  const theme = useMemo(() => makeTheme(mode), [mode]);
  return <ThemeProvider theme={theme}><CssBaseline enableColorScheme /><LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="sr"><StoreProvider load={load} seed={seed}><Layout route={route} mode={mode} toggleMode={() => setMode((m) => (m === 'dark' ? 'light' : 'dark'))}><Page route={route} /></Layout></StoreProvider></LocalizationProvider></ThemeProvider>;
}
