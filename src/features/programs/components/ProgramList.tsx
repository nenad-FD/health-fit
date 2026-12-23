import { useState } from 'react';
import { Box, Button, Card, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { fmt, plural } from '@/shared/lib/format';
import { match } from '@/shared/lib/text';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { Confirm, Empty, Grid, Head, Icon, Info, Label, menuIcons, RowMenu } from '@/shared/ui';
import { CATEGORIES, ICON, PROGRAM_STATUS } from '../constants';
import type { ProgramCategory } from '@/types';
import type { Program } from '@/types';

const Badge = ({ c, s = 48 }: { c: ProgramCategory; s?: number }) => <Box sx={{ width: s, height: s, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, bgcolor: `${CATEGORIES[c]}.lighter`, color: `${CATEGORIES[c]}.dark` }}><Icon i={ICON[c]} size={s * 0.58} /></Box>;
export function Programs() {
  const { db, save, remove } = useStore(); const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [view, setView] = useState('list'); const [del, setDel] = useState<Program | null>(null);
  const create = () => go('program-' + uid('p')); const count = (id: string) => db.clients.filter((c) => c.programIds.includes(id)).length;
  const list = db.programs.filter((p) => (!cat || p.category === cat) && match(p.name + ' ' + (p.desc || ''), q));
  const menu = (p: Program) => <RowMenu label={`Opcije za ${p.name}`} items={[['Izmeni', menuIcons.edit, () => go('program-' + p.id)], ['Napravi kopiju', menuIcons.copy, () => save('programs', { ...p, id: uid('p'), name: p.name + ' (kopija)', status: 'draft', updatedAt: dayjs().format('YYYY-MM-DD') }, 'Kopija je napravljena')], ['Obriši', menuIcons.del, () => setDel(p), true]]} />;
  const sm = { display: { xs: 'none', sm: 'table-cell' } }; const md = { display: { xs: 'none', md: 'table-cell' } };
  const st = (p: Program) => <Label color={PROGRAM_STATUS[p.status][1]}>{PROGRAM_STATUS[p.status][0]}</Label>;
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={create}>Kreiraj program</Button>;
  const bar = <Stack direction="row" sx={{ gap: 2, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
    <TextField id="cat-filter" select label="Kategorija" value={cat} onChange={(e) => setCat(e.target.value)} sx={{ minWidth: 190, flex: { xs: 1, sm: 'none' } }} slotProps={{ select: { displayEmpty: true, renderValue: (x) => (x as string) || 'Sve' }, inputLabel: { shrink: true } }}><MenuItem value="">Sve</MenuItem>{Object.keys(CATEGORIES).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField>
    <ToggleButtonGroup exclusive value={view} onChange={(_, x) => x && setView(x)} aria-label="Prikaz" sx={{ order: { sm: 3 } }}><ToggleButton value="list" aria-label="Lista"><Icon i="solar:list-bold" /></ToggleButton><ToggleButton value="grid" aria-label="Kartice"><Icon i="solar:widget-5-bold" /></ToggleButton></ToggleButtonGroup>
    <TextField id="program-search" fullWidth placeholder="Pretraži programe" value={q} onChange={(e) => setQ(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Pretraži programe' }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} />
  </Stack>;
  const none = <Empty icon="solar:notebook-bold-duotone" title={db.programs.length ? 'Nema rezultata' : 'Još nema programa'} text={db.programs.length ? 'Promenite pretragu ili kategoriju.' : 'Napravite prvi program i dodelite ga klijentima.'} action={!db.programs.length && btn} />;
  return (<>
    <Head title="Programi" crumbs={[['Praksa'], ['Programi'], ['Lista']]} action={btn} />
    {view === 'list' ? <Card><Box sx={{ p: 2.5 }}>{bar}</Box>{list.length ? <TableContainer><Table><TableHead><TableRow><TableCell>Program</TableCell><TableCell sx={md}>Kategorija</TableCell><TableCell align="right" sx={sm}>Trajanje</TableCell><TableCell align="right" sx={md}>Klijenti</TableCell><TableCell sx={md}>Izmenjen</TableCell><TableCell sx={sm}>Status</TableCell><TableCell /></TableRow></TableHead>
      <TableBody>{list.map((p) => <TableRow key={p.id} hover onClick={() => go('program-' + p.id)} sx={{ cursor: 'pointer' }}><TableCell><Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}><Badge c={p.category} /><Box><Typography variant="subtitle2">{p.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.desc}</Typography></Box></Stack></TableCell><TableCell sx={md}>{p.category}</TableCell><TableCell align="right" sx={{ ...sm, whiteSpace: 'nowrap' }}>{p.days ? plural(p.days as number, 'dan', 'dana', 'dana') : '–'}</TableCell><TableCell align="right" sx={md}>{count(p.id)}</TableCell><TableCell sx={md}>{fmt(p.updatedAt)}</TableCell><TableCell sx={sm}>{st(p)}</TableCell><TableCell align="right" sx={{ pl: 0, pr: 1, width: 56 }}>{menu(p)}</TableCell></TableRow>)}</TableBody></Table></TableContainer> : none}</Card>
      : <>{bar}{list.length ? <Grid min={280} gap={3} sx={{ mt: 3 }}>{list.map((p) => <Card key={p.id} onClick={() => go('program-' + p.id)} sx={{ p: 3, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}><Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}><Badge c={p.category} s={56} /><Box sx={{ mr: -1.5, mt: -1 }}>{menu(p)}</Box></Stack><Typography variant="subtitle1">{p.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2, flexGrow: 1 }}>{p.desc}</Typography><Stack direction="row" sx={{ pt: 2, borderTop: '1px dashed', borderColor: 'divider', justifyContent: 'space-between', alignItems: 'center' }}><Info label="Trajanje">{p.days ? plural(p.days as number, 'dan', 'dana', 'dana') : '–'}</Info><Info label="Klijenti">{count(p.id) || '0'}</Info>{st(p)}</Stack></Card>)}</Grid> : <Card sx={{ mt: 3 }}>{none}</Card>}</>}
    <Confirm open={!!del} title="Brisanje programa" onClose={() => setDel(null)} onOk={() => remove('programs', del!.id, 'Program je obrisan')}>Obrisaćete program <b>{del?.name}</b>.{del && count(del.id) > 0 && ` Dodeljen je na ${plural(count(del.id), 'klijenta', 'klijenta', 'klijenata')}, kojima se uklanja iz plana.`}</Confirm>
  </>);
}
