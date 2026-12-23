import { useMemo, useState } from 'react';
import { Box, Button } from '@mui/material';
import { fmt, full, plural } from '@/shared/lib/format';
import { useStore } from '@/shared/store/store';
import { Confirm, Empty, Head, Icon, Label, menuIcons, PeopleTable, Person } from '@/shared/ui';
import { ADMIN_STATUS } from '../constants';
import { AdminDialog } from './AdminDialog';
import type { Admin } from '@/types';
import type { Column } from '@/shared/ui/PeopleTable';

export function Admins() {
  const { db, save, remove } = useStore(); const [edit, setEdit] = useState<Partial<Admin> | null>(null); const [del, setDel] = useState<Admin | null>(null);
  const rows = useMemo(() => db.admins.map((a) => (a.id === 'a1' ? { ...a, count: db.clients.length } : a)), [db]); const sm = { display: { xs: 'none', sm: 'table-cell' } }; const md = { display: { xs: 'none', md: 'table-cell' } };
  const cols = useMemo<Column<Admin>[]>(() => [
    { h: 'Administrator', sort: full, cell: (r) => <Person p={r} sub={r.email} /> }, { h: 'Zvanje', sort: (r) => r.title, cell: (r) => r.title, sx: md }, { h: 'Telefon', sort: (r) => r.phone, cell: (r) => <Box sx={{ whiteSpace: 'nowrap' }}>{r.phone || '–'}</Box>, sx: md },
    { h: 'Klijenti', align: 'right', sort: (r) => r.count, cell: (r) => r.count, sx: sm }, { h: 'Poslednja prijava', sort: (r) => r.lastSeen, cell: (r) => r.lastSeen ? fmt(r.lastSeen) : 'Još nije', sx: md }, { h: 'Status', sort: (r) => r.status, cell: (r) => <Label color={ADMIN_STATUS[r.status][1]}>{ADMIN_STATUS[r.status][0]}</Label>, sx: sm },
  ], []);
  const raw = (r: Admin) => db.admins.find((a) => a.id === r.id);
  return (<>
    <Head title="Administratori" crumbs={[['Upravljanje'], ['Administratori'], ['Lista']]} action={<Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj administratora</Button>} />
    <PeopleTable rows={rows} cols={cols} statuses={ADMIN_STATUS} tabs={[['active', 'Aktivni'], ['blocked', 'Blokirani']]} placeholder="Pretraži administratore" onOpen={(r) => setEdit(raw(r) ?? null)} empty={<Empty icon="solar:shield-user-bold-duotone" title="Još nema administratora" />}
      menu={(r) => [['Izmeni', menuIcons.edit, () => setEdit(raw(r) ?? null)], [r.status === 'active' ? 'Blokiraj' : 'Aktiviraj', r.status === 'active' ? 'solar:close-circle-bold' : 'solar:check-circle-bold', () => save('admins', { id: r.id, status: r.status === 'active' ? 'blocked' : 'active' }, r.status === 'active' ? 'Pristup je blokiran' : 'Pristup je aktiviran')], ['Obriši', menuIcons.del, () => setDel(r), true]]} />
    {edit && <AdminDialog admin={edit} onClose={() => setEdit(null)} />}
    <Confirm open={!!del} title="Brisanje administratora" onClose={() => setDel(null)} onOk={() => remove('admins', del!.id, 'Administrator je obrisan')}>{del && <><b>{full(del)}</b> gubi pristup aplikaciji.{del.count! > 0 && ` Ima ${plural(del.count!, 'klijenta', 'klijenta', 'klijenata')}, koje treba dodeliti drugom administratoru.`}</>}</Confirm>
  </>);
}
