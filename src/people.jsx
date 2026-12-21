// Klijenti (admin) i administratori (super admin): ista tabela, različite kolone i forme
import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Autocomplete, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Tabs, TextField, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { ADMIN_STATUS, CLIENT_STATUS, GOALS } from './data';
import { go, uid, useStore } from './store';
import { Confirm, Delta, Empty, Face, Grid, Head, Icon, Label, RowMenu, fmt, full, menuIcons, num, parse, plural } from './ui';
import { match } from './layout';

export const DateField = ({ label, value, onChange, error, helperText, ...p }) => <DatePicker label={label} value={value ? dayjs(value) : null} onChange={(d) => onChange(d?.isValid() ? d.format('YYYY-MM-DD') : '')} format="DD.MM.YYYY" slotProps={{ textField: { fullWidth: true, error, helperText } }} {...p} />;
const Person = ({ p, sub }) => <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}><Face p={p} /><Box><Typography variant="subtitle2" sx={{ whiteSpace: 'nowrap' }}>{full(p)}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{sub}</Typography></Box></Stack>;

function PeopleTable({ rows, cols, statuses, tabs, extra, placeholder, onOpen, menu, empty }) {
  const [tab, setTab] = useState('all'); const [q, setQ] = useState(''); const [page, setPage] = useState(0); const [per, setPer] = useState(10); const [sort, setSort] = useState({ i: 0, dir: 'asc' });
  const list = useMemo(() => rows.filter((r) => (tab === 'all' || r.status === tab) && match(`${full(r)} ${r.email} ${r.phone}`, q)).sort((a, b) => {
    const f = cols[sort.i].sort; const x = f(a) ?? ''; const y = f(b) ?? ''; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'sr')) * (sort.dir === 'asc' ? 1 : -1);
  }), [rows, tab, q, sort, cols]);
  const last = Math.max(0, Math.ceil(list.length / per) - 1); const pg = Math.min(page, last);
  const colors = { all: 'inherit' };
  return (
    <Card>
      <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(0); }} sx={{ px: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {[['all', 'Svi'], ...tabs].map(([k, t]) => <Tab key={k} value={k} iconPosition="end" label={t} icon={<Label color={statuses[k]?.[1] ?? colors[k]} sx={{ ml: 1 }}>{k === 'all' ? rows.length : rows.filter((r) => r.status === k).length}</Label>} />)}
      </Tabs>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ p: 2.5, gap: 2 }}>{extra}<TextField id="people-search" fullWidth placeholder={placeholder} value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} slotProps={{ htmlInput: { 'aria-label': placeholder }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} /></Stack>
      {list.length ? <TableContainer><Table sx={{ minWidth: { md: 860 } }}>
        <TableHead><TableRow>{cols.map((c, i) => <TableCell key={c.h} align={c.align} sx={c.sx}><TableSortLabel active={sort.i === i} direction={sort.i === i ? sort.dir : 'asc'} onClick={() => setSort({ i, dir: sort.i === i && sort.dir === 'asc' ? 'desc' : 'asc' })}>{c.h}</TableSortLabel></TableCell>)}<TableCell sx={{ width: 64 }} /></TableRow></TableHead>
        <TableBody>{list.slice(pg * per, pg * per + per).map((r) => <TableRow key={r.id} hover onClick={() => onOpen(r)} sx={{ cursor: 'pointer' }}>{cols.map((c) => <TableCell key={c.h} align={c.align} sx={c.sx}>{c.cell(r)}</TableCell>)}<TableCell align="right" sx={{ pl: 0, pr: 1 }}><RowMenu items={menu(r)} label={`Opcije za ${full(r)}`} /></TableCell></TableRow>)}</TableBody>
      </Table></TableContainer> : (rows.length ? <Empty title="Nema rezultata" text="Promenite pretragu ili filtere." /> : empty)}
      <TablePagination component="div" count={list.length} page={pg} onPageChange={(_, p) => setPage(p)} rowsPerPage={per} onRowsPerPageChange={(e) => { setPer(+e.target.value); setPage(0); }} rowsPerPageOptions={[5, 10, 25]} labelRowsPerPage="Redova po strani:" labelDisplayedRows={({ from, to, count }) => `${from}–${to} od ${count}`} getItemAriaLabel={(t) => (t === 'next' ? 'Sledeća strana' : 'Prethodna strana')} />
    </Card>
  );
}

const useForm = (init) => {
  const [v, setV] = useState(init); const [err, setErr] = useState({});
  const set = (k, x) => { setV((o) => ({ ...o, [k]: x })); setErr((e) => ({ ...e, [k]: undefined })); };
  const f = (k, label, p = {}) => ({ id: 'f-' + k, label, value: v[k] ?? '', onChange: (e) => set(k, e.target.value), error: !!err[k], helperText: err[k], fullWidth: true, ...p });
  const check = (extra = {}) => { const e = { ...extra }; if (!v.first?.trim()) e.first = 'Unesite ime'; if (!v.last?.trim()) e.last = 'Unesite prezime'; if (!/^\S+@\S+\.\S+$/.test(v.email || '')) e.email = 'Unesite ispravan email'; setErr(e); return !Object.keys(e).length; };
  return { v, set, f, check };
};

export function ClientDialog({ client, onClose }) {
  const { save } = useStore();
  const { v, set, f, check } = useForm(client.id ? { ...client, height: String(client.height ?? '').replace('.', ',') } : { first: '', last: '', email: '', phone: '', dob: '', sex: 'F', height: '', goal: GOALS[0], status: 'active', programIds: [], allergies: [], conditions: '', note: '' });
  const submit = (e) => {
    e.preventDefault(); const h = parse(v.height);
    if (!check(h && h > 80 && h < 250 ? {} : { height: 'Potrebna za BMI (80–250 cm)' })) return;
    const id = client.id || uid('c'); save('clients', { ...v, first: v.first.trim(), last: v.last.trim(), height: h, id, createdAt: client.createdAt || dayjs().format('YYYY-MM-DD') }, client.id ? 'Podaci su sačuvani' : 'Klijent je dodat'); onClose(); if (!client.id) go('klijent-' + id);
  };
  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth><form onSubmit={submit} noValidate style={{ display: 'contents' }}>
      <DialogTitle>{client.id ? 'Izmena podataka klijenta' : 'Novi klijent'}</DialogTitle>
      <DialogContent><Grid min={260} sx={{ pt: 1 }}>
        <TextField {...f('first', 'Ime')} autoFocus /><TextField {...f('last', 'Prezime')} /><TextField {...f('email', 'Email', { type: 'email' })} /><TextField {...f('phone', 'Telefon', { type: 'tel' })} />
        <DateField label="Datum rođenja" value={v.dob} onChange={(d) => set('dob', d)} disableFuture />
        <TextField {...f('sex', 'Pol')} select><MenuItem value="F">Ženski</MenuItem><MenuItem value="M">Muški</MenuItem></TextField>
        <TextField {...f('height', 'Visina')} slotProps={{ htmlInput: { inputMode: 'decimal' }, input: { endAdornment: <InputAdornment position="end">cm</InputAdornment> } }} />
        <TextField {...f('goal', 'Cilj')} select>{GOALS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}</TextField>
        <TextField {...f('status', 'Status')} select>{Object.entries(CLIENT_STATUS).map(([k, [t]]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField>
        <Autocomplete id="f-allergies" multiple freeSolo options={['Laktoza', 'Gluten', 'Orašasti plodovi', 'Jaja', 'Riba', 'Soja']} value={v.allergies} onChange={(_, x) => set('allergies', x)} renderInput={(p) => <TextField {...p} label="Alergije i intolerancije" placeholder="Upišite i Enter" />} />
        <TextField {...f('conditions', 'Dijagnoze i terapija', { multiline: true, rows: 2 })} sx={{ gridColumn: '1/-1' }} /><TextField {...f('note', 'Napomena', { multiline: true, rows: 2 })} sx={{ gridColumn: '1/-1' }} />
      </Grid></DialogContent>
      <DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">{client.id ? 'Sačuvaj' : 'Dodaj klijenta'}</Button></DialogActions>
    </form></Dialog>
  );
}
export const DeleteClient = ({ client, onClose, after }) => { const { db, remove } = useStore(); const n = db.checkups.filter((k) => k.clientId === client?.id).length; return <Confirm open={!!client} title="Brisanje klijenta" onClose={onClose} onOk={() => { remove('clients', client.id, 'Klijent je obrisan'); after?.(); }}>Obrisaćete klijenta <b>{client && full(client)}</b>{n ? <> i {plural(n, 'njegov pregled', 'pregleda', 'pregleda')}</> : null}.</Confirm>; };

export function Clients() {
  const { db } = useStore(); const [edit, setEdit] = useState(null); const [del, setDel] = useState(null); const [goal, setGoal] = useState('');
  const rows = useMemo(() => db.clients.map((c) => { const ks = db.checkups.filter((k) => k.clientId === c.id).sort((a, b) => b.date.localeCompare(a.date)); return { ...c, last_: ks[0], first_: ks.at(-1), program: (([a, ...b]) => a && a.name + (b.length ? ` +${b.length}` : ''))(db.programs.filter((p) => c.programIds.includes(p.id))) }; }), [db]);
  const md = { display: { xs: 'none', md: 'table-cell' } }; const sm = { display: { xs: 'none', sm: 'table-cell' } };
  const cols = useMemo(() => [
    { h: 'Klijent', sort: full, cell: (r) => <Person p={r} sub={r.email} /> },
    { h: 'Cilj', sort: (r) => r.goal, cell: (r) => r.goal, sx: md },
    { h: 'Program', sort: (r) => r.program, cell: (r) => r.program || <Box sx={{ color: 'text.secondary' }}>Nije dodeljen</Box>, sx: md },
    { h: 'Poslednji pregled', sort: (r) => r.last_?.date, cell: (r) => r.last_ ? fmt(r.last_.date) : <Box sx={{ color: 'text.secondary' }}>Nema pregleda</Box>, sx: md },
    { h: 'Težina', align: 'right', sort: (r) => r.last_?.weight ?? 0, cell: (r) => r.last_ ? <Stack sx={{ alignItems: 'flex-end' }}><Box sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{num(r.last_.weight)} kg</Box>{r.first_ !== r.last_ && <Delta now={r.last_.weight} prev={r.first_.weight} unit="kg" />}</Stack> : '–', sx: sm },
    { h: 'Status', sort: (r) => r.status, cell: (r) => <Label color={CLIENT_STATUS[r.status][1]}>{CLIENT_STATUS[r.status][0]}</Label>, sx: sm },
  ], []);
  return (<>
    <Head title="Klijenti" crumbs={[['Praksa'], ['Klijenti'], ['Lista']]} action={<Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj klijenta</Button>} />
    <PeopleTable rows={goal ? rows.filter((r) => r.goal === goal) : rows} cols={cols} statuses={CLIENT_STATUS} tabs={[['active', 'Aktivni'], ['paused', 'Na pauzi'], ['done', 'Završeni']]} placeholder="Pretraži po imenu, emailu ili telefonu" onOpen={(r) => go('klijent-' + r.id)}
      extra={<TextField id="goal-filter" select label="Cilj" value={goal} onChange={(e) => setGoal(e.target.value)} sx={{ minWidth: 200 }} slotProps={{ select: { displayEmpty: true, renderValue: (x) => x || 'Svi ciljevi' }, inputLabel: { shrink: true } }}><MenuItem value="">Svi ciljevi</MenuItem>{GOALS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}</TextField>}
      menu={(r) => [['Otvori', menuIcons.view, () => go('klijent-' + r.id)], ['Novi pregled', 'solar:clipboard-list-bold-duotone', () => go(`pregled-${r.id}-novi`)], ['Izmeni', menuIcons.edit, () => setEdit(db.clients.find((c) => c.id === r.id))], ['Obriši', menuIcons.del, () => setDel(r), true]]}
      empty={<Empty icon="solar:users-group-rounded-bold-duotone" title={goal ? 'Nema klijenata sa ovim ciljem' : 'Još nema klijenata'} text="Dodajte klijenta da biste mogli da beležite preglede i dodelite program." action={<Button variant="contained" onClick={() => setEdit({})}>Dodaj klijenta</Button>} />} />
    {edit && <ClientDialog client={edit} onClose={() => setEdit(null)} />}<DeleteClient client={del} onClose={() => setDel(null)} />
  </>);
}

function AdminDialog({ admin, onClose }) {
  const { save } = useStore(); const { v, f, check } = useForm(admin.id ? admin : { first: '', last: '', email: '', phone: '', title: 'Nutricionista', status: 'active' });
  const submit = (e) => { e.preventDefault(); if (!check()) return; save('admins', { count: 0, createdAt: dayjs().format('YYYY-MM-DD'), ...v, id: admin.id || uid('a') }, admin.id ? 'Podaci su sačuvani' : 'Administrator je dodat'); onClose(); };
  return <Dialog open onClose={onClose} maxWidth="sm" fullWidth><form onSubmit={submit} noValidate style={{ display: 'contents' }}><DialogTitle>{admin.id ? 'Izmena administratora' : 'Novi administrator'}</DialogTitle><DialogContent><Grid min={220} sx={{ pt: 1 }}><TextField {...f('first', 'Ime')} autoFocus /><TextField {...f('last', 'Prezime')} /><TextField {...f('email', 'Email', { type: 'email' })} /><TextField {...f('phone', 'Telefon')} /><TextField {...f('title', 'Zvanje')} /><TextField {...f('status', 'Status')} select>{Object.entries(ADMIN_STATUS).map(([k, [t]]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField></Grid></DialogContent><DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">{admin.id ? 'Sačuvaj' : 'Dodaj administratora'}</Button></DialogActions></form></Dialog>;
}
export function Admins() {
  const { db, save, remove } = useStore(); const [edit, setEdit] = useState(null); const [del, setDel] = useState(null);
  const rows = useMemo(() => db.admins.map((a) => (a.id === 'a1' ? { ...a, count: db.clients.length } : a)), [db]); const sm = { display: { xs: 'none', sm: 'table-cell' } }; const md = { display: { xs: 'none', md: 'table-cell' } };
  const cols = useMemo(() => [
    { h: 'Administrator', sort: full, cell: (r) => <Person p={r} sub={r.email} /> }, { h: 'Zvanje', sort: (r) => r.title, cell: (r) => r.title, sx: md }, { h: 'Telefon', sort: (r) => r.phone, cell: (r) => <Box sx={{ whiteSpace: 'nowrap' }}>{r.phone || '–'}</Box>, sx: md },
    { h: 'Klijenti', align: 'right', sort: (r) => r.count, cell: (r) => r.count, sx: sm }, { h: 'Poslednja prijava', sort: (r) => r.lastSeen, cell: (r) => r.lastSeen ? fmt(r.lastSeen) : 'Još nije', sx: md }, { h: 'Status', sort: (r) => r.status, cell: (r) => <Label color={ADMIN_STATUS[r.status][1]}>{ADMIN_STATUS[r.status][0]}</Label>, sx: sm },
  ], []);
  const raw = (r) => db.admins.find((a) => a.id === r.id);
  return (<>
    <Head title="Administratori" crumbs={[['Upravljanje'], ['Administratori'], ['Lista']]} action={<Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj administratora</Button>} />
    <PeopleTable rows={rows} cols={cols} statuses={ADMIN_STATUS} tabs={[['active', 'Aktivni'], ['blocked', 'Blokirani']]} placeholder="Pretraži administratore" onOpen={(r) => setEdit(raw(r))} empty={<Empty icon="solar:shield-user-bold-duotone" title="Još nema administratora" />}
      menu={(r) => [['Izmeni', menuIcons.edit, () => setEdit(raw(r))], [r.status === 'active' ? 'Blokiraj' : 'Aktiviraj', r.status === 'active' ? 'solar:close-circle-bold' : 'solar:check-circle-bold', () => save('admins', { id: r.id, status: r.status === 'active' ? 'blocked' : 'active' }, r.status === 'active' ? 'Pristup je blokiran' : 'Pristup je aktiviran')], ['Obriši', menuIcons.del, () => setDel(r), true]]} />
    {edit && <AdminDialog admin={edit} onClose={() => setEdit(null)} />}
    <Confirm open={!!del} title="Brisanje administratora" onClose={() => setDel(null)} onOk={() => remove('admins', del.id, 'Administrator je obrisan')}>{del && <><b>{full(del)}</b> gubi pristup aplikaciji.{del.count > 0 && ` Ima ${plural(del.count, 'klijenta', 'klijenta', 'klijenata')}, koje treba dodeliti drugom administratoru.`}</>}</Confirm>
  </>);
}
