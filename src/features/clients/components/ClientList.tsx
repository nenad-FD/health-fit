import { useMemo, useState } from 'react';
import { Box, Button, MenuItem, Stack, TextField } from '@mui/material';
import { fmt, full, num } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Delta, Empty, Head, Icon, Label, menuIcons, PeopleTable, Person } from '@/shared/ui';
import { CLIENT_STATUS, GOALS } from '../constants';
import { ClientDialog } from './ClientDialog';
import { DeleteClient } from './DeleteClient';
import type { Checkup, Client } from '@/types';
import type { Column } from '@/shared/ui/PeopleTable';

/** Klijent sa poslednjim i prvim pregledom i nazivom programa, za tabelu */
type ClientRow = Client & { last_?: Checkup; first_?: Checkup; program?: string };

export function Clients() {
  const { db } = useStore(); const [edit, setEdit] = useState<Partial<Client> | null>(null); const [del, setDel] = useState<Client | null>(null); const [goal, setGoal] = useState('');
  const rows = useMemo(() => db.clients.map((c) => { const ks = db.checkups.filter((k) => k.clientId === c.id).sort((a, b) => b.date.localeCompare(a.date)); return { ...c, last_: ks[0], first_: ks.at(-1), program: (([a, ...b]) => a && a.name + (b.length ? ` +${b.length}` : ''))(db.programs.filter((p) => c.programIds.includes(p.id))) }; }), [db]);
  const md = { display: { xs: 'none', md: 'table-cell' } }; const sm = { display: { xs: 'none', sm: 'table-cell' } };
  const cols = useMemo<Column<ClientRow>[]>(() => [
    { h: 'Klijent', sort: full, cell: (r) => <Person p={r} sub={r.email} /> },
    { h: 'Cilj', sort: (r) => r.goal, cell: (r) => r.goal, sx: md },
    { h: 'Program', sort: (r) => r.program, cell: (r) => r.program || <Box sx={{ color: 'text.secondary' }}>Nije dodeljen</Box>, sx: md },
    { h: 'Poslednji pregled', sort: (r) => r.last_?.date, cell: (r) => r.last_ ? fmt(r.last_.date) : <Box sx={{ color: 'text.secondary' }}>Nema pregleda</Box>, sx: md },
    { h: 'Težina', align: 'right', sort: (r) => r.last_?.weight ?? 0, cell: (r) => r.last_ ? <Stack sx={{ alignItems: 'flex-end' }}><Box sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{num(r.last_.weight)} kg</Box>{r.first_ !== r.last_ && <Delta now={r.last_.weight} prev={r.first_!.weight} unit="kg" />}</Stack> : '–', sx: sm },
    { h: 'Status', sort: (r) => r.status, cell: (r) => <Label color={CLIENT_STATUS[r.status][1]}>{CLIENT_STATUS[r.status][0]}</Label>, sx: sm },
  ], []);
  return (<>
    <Head title="Klijenti" crumbs={[['Praksa'], ['Klijenti'], ['Lista']]} action={<Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj klijenta</Button>} />
    <PeopleTable rows={goal ? rows.filter((r) => r.goal === goal) : rows} cols={cols} statuses={CLIENT_STATUS} tabs={[['active', 'Aktivni'], ['paused', 'Na pauzi'], ['done', 'Završeni']]} placeholder="Pretraži po imenu, emailu ili telefonu" onOpen={(r) => go('klijent-' + r.id)}
      extra={<TextField id="goal-filter" select label="Cilj" value={goal} onChange={(e) => setGoal(e.target.value)} sx={{ minWidth: 200 }} slotProps={{ select: { displayEmpty: true, renderValue: (x) => (x as string) || 'Svi ciljevi' }, inputLabel: { shrink: true } }}><MenuItem value="">Svi ciljevi</MenuItem>{GOALS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}</TextField>}
      menu={(r) => [['Otvori', menuIcons.view, () => go('klijent-' + r.id)], ['Novi pregled', 'solar:clipboard-list-bold-duotone', () => go(`pregled-${r.id}-novi`)], ['Izmeni', menuIcons.edit, () => setEdit(db.clients.find((c) => c.id === r.id) ?? null)], ['Obriši', menuIcons.del, () => setDel(r), true]]}
      empty={<Empty icon="solar:users-group-rounded-bold-duotone" title={goal ? 'Nema klijenata sa ovim ciljem' : 'Još nema klijenata'} text="Dodajte klijenta da biste mogli da beležite preglede i dodelite program." action={<Button variant="contained" onClick={() => setEdit({})}>Dodaj klijenta</Button>} />} />
    {edit && <ClientDialog client={edit} onClose={() => setEdit(null)} />}<DeleteClient client={del} onClose={() => setDel(null)} />
  </>);
}
