import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import dayjs from 'dayjs';
import 'dayjs/locale/sr';
import { Alert, Box, Button, Card, CssBaseline, Stack, ThemeProvider, Typography } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { makeTheme } from './theme';
import { StoreProvider, go, useRoute, useStore } from './store';
import { Layout, roleOf, ROLES } from './layout';
import { Admins, Clients } from './people';
import { CheckupTable, ClientDetail, Progress, Summary, useHistory } from './client';
import { CheckupForm, CheckupView } from './checkup';
import { Programs } from './programs';
import { Builder, ProgramDoc } from './builder';
import { FoodsView, Import, useLists } from './nutrition';
import { MealBuilder, MealPlanView, MealPlans } from './meals';
import { current } from './meals-data';
import { RecipePage, Recipes } from './recipes';
import { FormBuilder, Forms, PortalFill, PortalForms, ResponseView } from './forms';
import { Goods, Home } from './goods';
import { ItemsView, Products, useCurrentPlan } from './plan';
import { Empty, Head, Icon, fmt } from './ui';
import { GOODS } from './features';
dayjs.locale('sr');

function Portal({ route }) {
  const { db } = useStore(); const client = db.clients.find((c) => c.id === 'c1'); const list = useHistory('c1'); const cur = useCurrentPlan(client); const foods = useLists('c1', true); const plan = current(db.plans, 'c1', true)[0];
  if (!client) return <Card><Empty title="Primer klijent je obrisan" text="Vratite primer podatke iz menija da biste videli klijentski prostor." /></Card>;
  const k = route.startsWith('portal-pregled-') && list.find((x) => x.id === route.slice(15));
  if (k) return <CheckupView client={client} checkup={k} portal />;
  if (route === 'portal-upitnici') return <PortalForms clientId="c1" />;
  if (route.startsWith('portal-upitnik-')) return <PortalFill key={route} id={route.slice(15)} />;
  if (GOODS && route === 'portal-dom') return <Home client={client} />;
  if (route === 'portal-namirnice') return <><Head title="Moje namirnice" crumbs={[['Moj prostor'], [foods[0] ? `Lista od ${fmt(foods[0].date)}` : 'Namirnice']]} />{foods[0] ? <FoodsView client={client} list={foods[0]} prev={foods[1]} portal /> : <Card><Empty icon="ph:orange-duotone" title="Lista još nije spremna" text="Pojaviće se ovde kada je nutricionista pošalje." /></Card>}</>;
  if (route === 'portal-ishrana') return <><Head title="Ishrana" crumbs={[['Moj prostor'], ['Plan ishrane']]} />{plan ? <MealPlanView plan={plan} portal /> : <Card><Empty icon="ph:bowl-food-duotone" title="Jelovnik još nije spreman" text="Pojaviće se ovde kada ga nutricionista pošalje." /></Card>}</>;
  if (route === 'portal-pregledi') return <><Head title="Moji pregledi" crumbs={[['Moj prostor'], ['Pregledi']]} />{list.length ? <Stack sx={{ gap: 3 }}><Summary client={client} list={list} /><Progress list={list} /><Card><Typography variant="h6" sx={{ p: 3 }}>Svi pregledi</Typography><CheckupTable client={client} list={list} base="portal-pregled-" readOnly /></Card></Stack> : <Card><Empty title="Još nema pregleda" /></Card>}</>;
  const p = route.startsWith('portal-program-') && db.programs.find((x) => x.id === route.slice(15) && x.status === 'published' && (client.programIds.includes(x.id) || list.some((k) => k.items.some((y) => y.programId === x.id)))); const last = cur.last;
  if (p) return <><Head back="portal" title="Program" crumbs={[['Moj plan', 'portal'], [p.name]]} /><Card><Box sx={{ p: { xs: 2.5, sm: 5 }, maxWidth: 860, mx: 'auto' }}><ProgramDoc p={p} /></Box></Card></>;
  const mine = cur.items.filter((x) => x.kind !== 'program' || db.programs.find((y) => y.id === x.programId)?.status === 'published');
  const todo = db.responses.filter((r) => r.clientId === 'c1' && r.status !== 'done');
  return <><Head title={`Zdravo, ${client.first}`} crumbs={[['Moj prostor'], ['Moj plan']]} />
    {todo.length > 0 && <Alert severity="warning" icon={<Icon i="ph:clipboard-text-duotone" size={24} />} sx={{ mb: 3, borderRadius: 1.5, alignItems: 'center' }} action={<Button variant="contained" color="warning" onClick={() => go(todo.length === 1 ? 'portal-upitnik-' + todo[0].id : 'portal-upitnici')}>Popuni</Button>}>{todo.length === 1 ? `Stigao vam je upitnik „${todo[0].name}“.` : `Imate ${todo.length} upitnika za popunjavanje.`} Popunite pre sledeće kontrole.</Alert>}
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 300px' }, alignItems: 'start' }}>
      <Card>{mine.length ? <><Box sx={{ p: 3, pb: 0 }}><Typography variant="h6" component="h2">Moj plan</Typography>{last && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>Sa pregleda od {fmt(last.date)}</Typography>}</Box><Box sx={{ p: 3 }}><ItemsView items={mine} portal /></Box></> : <Empty icon="ph:list-checks-duotone" title="Plan još nije spreman" text="Pojaviće se ovde posle pregleda." />}</Card>
      <Stack sx={{ gap: 3 }}><Card sx={{ p: 3, bgcolor: 'primary.darker', color: '#fff' }}><Icon i="solar:calendar-mark-bold-duotone" size={40} sx={{ color: 'primary.light', mb: 1.5 }} /><Typography variant="body2">Sledeća kontrola</Typography><Typography variant="h5">{last?.next ? fmt(last.next, 'D. MMMM YYYY.').toLowerCase() : 'Nije zakazana'}</Typography></Card>{last?.plan && <Card sx={{ p: 3 }}><Typography variant="subtitle1">Preporuke sa pregleda</Typography><Typography variant="body2" sx={{ my: 1.5, whiteSpace: 'pre-wrap' }}>{last.plan}</Typography><Button variant="outlined" size="small" onClick={() => go('portal-pregled-' + last.id)}>Otvori pregled</Button></Card>}</Stack>
    </Box></>;
}

function Page({ route }) {
  const { db } = useStore(); const role = roleOf(route);
  if (role === 'super') return <Admins />;
  if (role === 'client') return <Portal route={route} />;
  if (route === 'klijenti') return <Clients />;
  if (route === 'programi') return <Programs />;
  if (route === 'ishrana') return <MealPlans />;
  if (route === 'recepti') return <Recipes />;
  if (route === 'upitnici') return <Forms />;
  if (GOODS && route === 'proizvodi') return <Goods />;
  if (route === 'preparati') return <Products />;
  const [kind, id, a, b] = route.split('-'); const client = db.clients.find((c) => c.id === id); const ck = (x) => db.checkups.find((k) => k.id === x && k.clientId === id);
  if (kind === 'program' && id) return <Builder key={id} id={id} />;
  if (kind === 'ishrana' && id) return <MealBuilder key={id} id={id} />;
  if (kind === 'recept' && id) return <RecipePage key={id} id={id} />;
  if (kind === 'upitnik' && id) return <FormBuilder key={id} id={id} />;
  if (kind === 'odgovori' && id) return <ResponseView id={id} />;
  if (client && kind === 'klijent') return <ClientDetail key={id} client={client} tab={['namirnice', 'ishrana', 'plan', 'upitnici', 'podaci'].includes(a) ? a : 'pregledi'} />;
  if (client && kind === 'uvoz') { const l = a === 'izmena' && db.foodLists.find((x) => x.id === b && x.clientId === id); return <Import key={route} client={client} list={l || undefined} checkup={ck(a)} />; }
  if (client && kind === 'pregled') { if (a === 'novi') return <CheckupForm key={route} client={client} />; if (a === 'izmena' && ck(b)) return <CheckupForm key={route} client={client} checkup={ck(b)} />; if (ck(a)) return <CheckupView client={client} checkup={ck(a)} />; }
  return <Card><Empty title="Stranica nije pronađena" action={<Button variant="contained" onClick={() => go(ROLES.admin.home)}>Nazad na klijente</Button>} /></Card>;
}

const sysMode = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function App() {
  const route = useRoute(); const [mode, setMode] = useState(sysMode);
  useEffect(() => { const f = () => setMode(sysMode()); const o = new MutationObserver(f); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); const q = matchMedia('(prefers-color-scheme: dark)'); q.addEventListener('change', f); return () => { o.disconnect(); q.removeEventListener('change', f); }; }, []);
  const theme = useMemo(() => makeTheme(mode), [mode]);
  return <ThemeProvider theme={theme}><CssBaseline enableColorScheme /><LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="sr"><StoreProvider><Layout route={route} mode={mode} toggleMode={() => setMode((m) => (m === 'dark' ? 'light' : 'dark'))}><Page route={route} /></Layout></StoreProvider></LocalizationProvider></ThemeProvider>;
}
createRoot(document.getElementById('root')).render(<App />);
