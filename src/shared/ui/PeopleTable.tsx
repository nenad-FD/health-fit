import { useMemo, useState, type ReactNode } from 'react';
import type { LabelColor, Person as PersonType, StatusMap } from '@/types';
import { Box, Card, InputAdornment, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Tabs, TextField, Typography } from '@mui/material';
import { full } from '@/shared/lib/format';
import { match } from '@/shared/lib/text';
import { Empty } from './Empty';
import { Face } from './Face';
import { Icon } from './Icon';
import { Label } from './Label';
import { RowMenu, type MenuAction } from './RowMenu';

export const Person = ({ p, sub }: { p: PersonType; sub?: string }) => <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}><Face p={p} /><Box><Typography variant="subtitle2" sx={{ whiteSpace: 'nowrap' }}>{full(p)}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{sub}</Typography></Box></Stack>;
type Cell = string | number | null | undefined;
/** Kolona tabele: naslov, vrednost za sortiranje i sadržaj ćelije */
export type Column<R> = { h: string; sort: (r: R) => Cell; cell: (r: R) => ReactNode; align?: 'right'; sx?: object };
type Row = PersonType & { id: string; status: string; email: string; phone: string };
type Props<R extends Row> = {
  rows: R[]; cols: Column<R>[]; statuses: StatusMap; tabs: [string, string][]; extra?: ReactNode; placeholder: string;
  onOpen: (r: R) => void; menu: (r: R) => MenuAction[]; empty: ReactNode;
};
/** Tabela osoba (klijenti, administratori): tabovi po statusu, pretraga, sortiranje i stranice */
export function PeopleTable<R extends Row>({ rows, cols, statuses, tabs, extra, placeholder, onOpen, menu, empty }: Props<R>) {
  const [tab, setTab] = useState('all'); const [q, setQ] = useState(''); const [page, setPage] = useState(0); const [per, setPer] = useState(10); const [sort, setSort] = useState<{ i: number; dir: 'asc' | 'desc' }>({ i: 0, dir: 'asc' });
  const list = useMemo(() => rows.filter((r) => (tab === 'all' || r.status === tab) && match(`${full(r)} ${r.email} ${r.phone}`, q)).sort((a, b) => {
    const f = cols[sort.i].sort; const x = f(a) ?? ''; const y = f(b) ?? ''; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'sr')) * (sort.dir === 'asc' ? 1 : -1);
  }), [rows, tab, q, sort, cols]);
  const last = Math.max(0, Math.ceil(list.length / per) - 1); const pg = Math.min(page, last);
  const colors: Record<string, LabelColor> = { all: 'inherit' as LabelColor };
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
