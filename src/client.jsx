import { useState } from 'react';
import dayjs from 'dayjs';
import { Box, Button, Card, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { LineChart } from '@mui/x-charts/LineChart';
import { CLIENT_STATUS, GIRTHS, METRICS } from './data';
import { go, useStore } from './store';
import { Confirm, Delta, Empty, Face, Grid, Head, Icon, Info, Label, RowMenu, Section, bmi, bmiClass, fmt, full, menuIcons, num, plural } from './ui';
import { ClientDialog, DeleteClient } from './people';
import { ItemsView, useCurrentPlan } from './plan';
import { FoodsAdmin } from './nutrition';
import { ClientMeals } from './meals';
import { ClientForms } from './forms';

export const useHistory = (id) => { const { db } = useStore(); return db.checkups.filter((k) => k.clientId === id).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)); };

export function Summary({ client, list }) {
  const [a, b] = list; if (!a) return null; const m = bmi(a.weight, client.height); const cls = bmiClass(m);
  const cards = [['Težina', a.weight, b?.weight, 'kg', 'solar:scale-bold-duotone', 'primary'], ['BMI', m, b && bmi(b.weight, client.height), '', 'solar:body-bold-duotone', 'info', cls], ['Masno tkivo', a.fat, b?.fat, '%', 'solar:heart-pulse-bold-duotone', 'warning'], ['Struk', a.waist, b?.waist, 'cm', 'solar:ruler-bold-duotone', 'secondary']];
  return <Grid min={200} gap={3}>{cards.map(([t, v, p, u, i, c, l]) => <Card key={t} sx={{ p: 3, display: 'flex', justifyContent: 'space-between', gap: 1 }}><Box><Typography variant="subtitle2">{t}</Typography><Typography variant="h3" component="p" sx={{ my: 0.5 }}>{num(v)} <Box component="span" sx={{ fontSize: 18 }}>{v != null && u}</Box></Typography>{l ? <Label color={l[1]}>{l[0]}</Label> : <Delta now={v} prev={p} unit={u} />}</Box><Icon i={i} size={44} sx={{ color: `${c}.main` }} /></Card>)}</Grid>;
}

export function Progress({ list }) {
  const t = useTheme(); const [k, setK] = useState('weight'); const opts = [METRICS[0], METRICS[1], GIRTHS[0]]; const m = opts.find((o) => o.k === k);
  const data = [...list].reverse().filter((x) => x[k] != null);
  if (list.length < 2) return null;
  const v = data.map((x) => x[k]); const pad = Math.max(1, (Math.max(...v) - Math.min(...v)) * 0.25);
  return (
    <Section title="Napredak" sub={`${m.label} po pregledima`} action={<ToggleButtonGroup exclusive value={k} onChange={(_, x) => x && setK(x)} aria-label="Merenje">{opts.map((o) => <ToggleButton key={o.k} value={o.k}>{o.k === 'fat' ? 'Masti' : o.label}</ToggleButton>)}</ToggleButtonGroup>}>
      {data.length > 1 ? <LineChart height={260} hideLegend margin={{ left: 0, right: 36, top: 16, bottom: 0 }} grid={{ horizontal: true }} series={[{ data: v, label: m.label, color: t.palette.primary.main, area: true, showMark: true, curve: 'monotoneX', valueFormatter: (x) => `${num(x)} ${m.unit}` }]} xAxis={[{ scaleType: 'point', data: data.map((x) => fmt(x.date, 'DD.MM.YY.')), disableLine: true, disableTicks: true }]} yAxis={[{ min: Math.floor(Math.min(...v) - pad), max: Math.ceil(Math.max(...v) + pad), width: 40, disableLine: true, disableTicks: true, tickNumber: 4, valueFormatter: (x) => num(x) }]}
        sx={{ '& .MuiAreaElement-root': { fillOpacity: 0.12 }, '& .MuiLineElement-root': { strokeWidth: 2.5 }, '& .MuiChartsGrid-line': { strokeDasharray: 3, stroke: t.palette.divider }, '& .MuiChartsAxis-tickLabel': { fill: `${t.palette.text.secondary} !important`, fontSize: '13px !important' } }} /> : <Typography sx={{ color: 'text.secondary' }}>Nema dovoljno merenja za prikaz.</Typography>}
    </Section>
  );
}

export function CheckupTable({ client, list, base, readOnly }) {
  const { remove } = useStore(); const [del, setDel] = useState(null); const sm = { display: { xs: 'none', sm: 'table-cell' } }; const md = { display: { xs: 'none', md: 'table-cell' } };
  return (<>
    <TableContainer><Table><TableHead><TableRow><TableCell>Pregled</TableCell><TableCell align="right">Težina</TableCell><TableCell align="right" sx={sm}>BMI</TableCell><TableCell align="right" sx={md}>Masti</TableCell><TableCell align="right" sx={md}>Struk</TableCell><TableCell align="right" sx={sm}>Pridržavanje</TableCell>{!readOnly && <TableCell />}</TableRow></TableHead>
      <TableBody>{list.map((k, i) => <TableRow key={k.id} hover onClick={() => go(base + k.id)} sx={{ cursor: 'pointer' }}>
        <TableCell><Typography variant="subtitle2" component="a" href={`#${base}${k.id}`} onClick={(e) => e.stopPropagation()} sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>{fmt(k.date)}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{k.type}</Typography></TableCell>
        <TableCell align="right"><Box sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{num(k.weight)} kg</Box><Delta now={k.weight} prev={list[i + 1]?.weight} unit="kg" /></TableCell>
        <TableCell align="right" sx={sm}>{num(bmi(k.weight, client.height))}</TableCell><TableCell align="right" sx={md}>{k.fat != null ? `${num(k.fat)} %` : '–'}</TableCell><TableCell align="right" sx={md}>{k.waist != null ? `${num(k.waist)} cm` : '–'}</TableCell><TableCell align="right" sx={sm}>{k.adherence ? `${k.adherence} %` : '–'}</TableCell>
        {!readOnly && <TableCell align="right" sx={{ width: 56, pl: 0, pr: 1 }}><RowMenu label={`Opcije za pregled ${fmt(k.date)}`} items={[['Otvori', menuIcons.view, () => go(base + k.id)], ['Izmeni', menuIcons.edit, () => go(`pregled-${client.id}-izmena-${k.id}`)], ['Obriši', menuIcons.del, () => setDel(k), true]]} /></TableCell>}
      </TableRow>)}</TableBody></Table></TableContainer>
    <Confirm open={!!del} title="Brisanje pregleda" onClose={() => setDel(null)} onOk={() => remove('checkups', del.id, 'Pregled je obrisan')}>Obrisaćete pregled od {fmt(del?.date)}</Confirm>
  </>);
}

export function ClientDetail({ client, tab = 'pregledi' }) {
  const list = useHistory(client.id); const [edit, setEdit] = useState(false); const [del, setDel] = useState(null);
  const cur = useCurrentPlan(client); const next = list[0]?.next; const add = () => go(`pregled-${client.id}-novi`);
  const addBtn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={add}>Novi pregled</Button>;
  return (<>
    <Head back="klijenti" title={full(client)} crumbs={[['Klijenti', 'klijenti'], [full(client)]]} action={<><Button variant="outlined" startIcon={<Icon i="solar:pen-bold" size={18} />} onClick={() => setEdit(true)}>Izmeni</Button>{addBtn}<RowMenu items={[['Obriši klijenta', menuIcons.del, () => setDel(client), true]]} /></>} />
    <Card sx={{ mb: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ p: 3, gap: 3, alignItems: { sm: 'center' } }}>
        <Face p={client} size={80} />
        <Grid gap={2} sx={{ flexGrow: 1, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: 'repeat(3, minmax(0,1fr))' } }}>
          <Info label="Status"><Label color={CLIENT_STATUS[client.status][1]}>{CLIENT_STATUS[client.status][0]}</Label></Info><Info label="Cilj">{client.goal}</Info><Info label="Godine i visina">{client.dob ? dayjs().diff(client.dob, 'year') : '–'} god, {num(client.height)} cm</Info>
          <Info label="Sledeća kontrola">{next ? fmt(next) : 'Nije zakazana'}</Info><Info label="Trenutni plan">{cur.items.length ? plural(cur.items.length, 'stavka', 'stavke', 'stavki') : 'Nije dodeljen'}</Info><Info label="Telefon">{client.phone}</Info>
        </Grid>
      </Stack>
      {(client.allergies.length > 0 || client.conditions) && <Stack direction="row" sx={{ px: 3, pb: 2.5, gap: 1, flexWrap: 'wrap', alignItems: 'center' }}><Icon i="solar:danger-triangle-bold" sx={{ color: 'warning.main' }} />{client.allergies.map((a) => <Label key={a} color="warning">{a}</Label>)}{client.conditions && <Label color="info">{client.conditions}</Label>}</Stack>}
      <Tabs value={tab} onChange={(_, v) => { location.hash = `klijent-${client.id}` + (v === 'pregledi' ? '' : '-' + v); }} sx={{ px: 3, borderTop: 1, borderColor: 'divider' }}><Tab value="pregledi" label={`Pregledi (${list.length})`} /><Tab value="namirnice" label="Namirnice" /><Tab value="ishrana" label="Ishrana" /><Tab value="plan" label="Plan" /><Tab value="upitnici" label="Upitnici" /><Tab value="podaci" label="Lični podaci" /></Tabs>
    </Card>
    {tab === 'namirnice' && <FoodsAdmin client={client} />}{tab === 'ishrana' && <ClientMeals client={client} />}{tab === 'upitnici' && <ClientForms client={client} />}
    {tab === 'pregledi' && (list.length ? <Stack sx={{ gap: 3 }}><Summary client={client} list={list} /><Progress list={list} /><Card><Stack direction="row" sx={{ p: 3, justifyContent: 'space-between', alignItems: 'center' }}><Typography variant="h6" component="h2">Kontrolni pregledi</Typography></Stack><CheckupTable client={client} list={list} base={`pregled-${client.id}-`} /></Card></Stack>
      : <Card><Empty title="Još nema pregleda" text="Prvi pregled postavlja početne vrednosti sa kojima se porede sve kontrole." action={addBtn} /></Card>)}
    {tab === 'plan' && <Section title="Trenutni plan" sub={cur.last ? `Sa pregleda od ${fmt(cur.last.date)}` : undefined} action={cur.last ? <Button variant="outlined" onClick={() => go(`pregled-${client.id}-izmena-${cur.last.id}`)}>Izmeni na pregledu</Button> : <Button variant="contained" onClick={add}>Novi pregled</Button>}><ItemsView items={cur.items} /></Section>}
    {tab === 'podaci' && <Section title="Lični podaci"><Grid min={220} gap={3}><Info label="Email">{client.email}</Info><Info label="Telefon">{client.phone}</Info><Info label="Datum rođenja">{fmt(client.dob)}</Info><Info label="Pol">{client.sex === 'F' ? 'Ženski' : 'Muški'}</Info><Info label="Visina">{num(client.height)} cm</Info><Info label="Klijent od">{fmt(client.createdAt)}</Info><Info label="Alergije i intolerancije">{client.allergies.join(', ')}</Info><Info label="Dijagnoze i terapija">{client.conditions}</Info><Info label="Napomena">{client.note}</Info></Grid></Section>}
    {edit && <ClientDialog client={client} onClose={() => setEdit(false)} />}<DeleteClient client={del} onClose={() => setDel(null)} after={() => go('klijenti')} />
  </>);
}
