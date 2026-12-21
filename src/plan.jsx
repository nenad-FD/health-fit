// Plan sa kontrole: programi iz biblioteke i pojedinačne stvari (preparati, čajevi...)
import { useMemo, useState } from 'react';
import { alpha } from '@mui/material/styles';
import { Alert, Autocomplete, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, createFilterOptions } from '@mui/material';
import { go, uid, useStore } from './store';
import { Confirm, Empty, Grid, Head, Icon, Label, RowMenu, menuIcons, plural } from './ui';
import { fold } from './foods';
import { Pack } from './goods';
import { GCATS, goodAllergy } from './goods-data';
import { GOODS } from './features';

export const KINDS = { 'Preparat': ['ph:pill-duotone', 'secondary'], 'Čaj': ['ph:tea-bag-duotone', 'success'], 'Suplement': ['ph:flask-duotone', 'info'], 'Ulje ili krema': ['ph:drop-duotone', 'warning'], 'Ostalo': ['ph:package-duotone', 'error'] };
export const WHEN = ['Ujutru natašte', 'Ujutru', 'Pre podne', 'Pre jela', 'Uz jelo', 'Posle jela', 'Po podne', 'Uveče', 'Pred spavanje', 'Po potrebi'];
const PROGRAM = ['solar:notebook-bold-duotone', 'primary'];
const ItemIcon = ({ t: [icon, tone] }) => <Box sx={(t) => ({ width: 48, height: 48, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.12) })}><Icon i={icon} size={28} /></Box>;
const days = (p) => (p?.days ? plural(+p.days, 'dan', 'dana', 'dana') : '');

/** Sve što klijent trenutno ima: stavke sa poslednjeg pregleda i programi dodeljeni iz same stranice programa. */
export function useCurrentPlan(client) {
  const { db } = useStore();
  return useMemo(() => {
    const last = db.checkups.filter((k) => k.clientId === client?.id).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))[0];
    const ids = client?.programIds ?? []; const items = (last?.items ?? []).filter((x) => x.kind !== 'program' || ids.includes(x.programId));
    ids.forEach((id) => { if (!items.some((x) => x.programId === id)) items.push({ id, kind: 'program', programId: id, note: '' }); });
    return { last, items: items.filter((x) => (x.kind === 'program' ? db.programs.some((p) => p.id === x.programId) : x.kind !== 'good' || (GOODS && db.goods.some((g) => g.id === x.goodId)))) };
  }, [db, client]);
}

export function ItemsView({ items, portal }) {
  const { db } = useStore();
  const list = items.map((x) => ({ ...x, p: x.kind === 'program' ? db.programs.find((p) => p.id === x.programId) : null, g: GOODS && x.kind === 'good' ? db.goods.find((g) => g.id === x.goodId) : null })).filter((x) => x.kind !== 'good' || x.g).filter((x) => x.kind !== 'program' || (x.p && (!portal || x.p.status === 'published')));
  if (!list.length) return <Typography variant="body2" sx={{ color: 'text.secondary' }}>Nema dodeljenih stavki.</Typography>;
  return <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>{list.map((x, i) => <Stack key={x.id} component="li" direction="row" sx={{ py: 2, gap: 2, borderTop: i ? '1px dashed' : 0, borderColor: 'divider', '&:first-of-type': { pt: 0 }, '&:last-of-type': { pb: 0 } }}>
    {x.g ? <Box sx={{ width: 48, flexShrink: 0 }}><Pack g={x.g} h={48} r={1.5} /></Box> : <ItemIcon t={x.p ? PROGRAM : KINDS[x.type] ?? KINDS.Ostalo} />}
    <Box sx={{ flexGrow: 1, minWidth: 0 }}><Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center' }}><Typography variant="subtitle1" component="h3">{x.p?.name ?? x.g?.name ?? x.name}</Typography><Label color={x.p ? 'primary' : 'default'}>{x.p ? 'Program' : x.g ? x.g.cat : x.type}</Label>{x.p?.status === 'draft' && <Label color="warning">Nacrt, klijent ga ne vidi</Label>}</Stack>
      {x.p ? <Typography variant="body2" sx={{ color: 'text.secondary' }}>{[days(x.p), x.p.desc].filter(Boolean).join('. ')}</Typography> : x.g ? <Typography variant="body2" sx={{ color: 'text.secondary' }}>{x.g.replaces ? `Umesto: ${x.g.replaces.toLowerCase()}` : x.g.desc}</Typography> : <>
        {x.use && <Typography variant="body2" sx={{ mt: 0.25 }}>{x.use}</Typography>}
        {(x.when?.length > 0 || x.length) && <Stack direction="row" sx={{ gap: 0.75, mt: 1, flexWrap: 'wrap' }}>{x.when?.map((w) => <Label key={w} color="info"><Icon i="ph:clock-duotone" size={15} />{w}</Label>)}{x.length && <Label><Icon i="ph:calendar-blank-duotone" size={15} />{x.length}</Label>}</Stack>}</>}
      {x.note && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.75, whiteSpace: 'pre-wrap' }}>{x.note}</Typography>}
      {x.g && portal && !list.slice(i + 1).some((y) => y.g) && <Button size="small" variant="outlined" sx={{ mt: 1.5 }} onClick={() => go('portal-dom')}>Otvori Moj dom</Button>}
      {x.p && <Button size="small" variant="outlined" sx={{ mt: 1.5 }} onClick={() => go((portal ? 'portal-program-' : 'program-') + x.p.id)}>Otvori program</Button>}</Box></Stack>)}</Box>;
}

const filter = createFilterOptions({ stringify: (o) => fold(o.name), ignoreAccents: true });
export function ItemsEditor({ items, onChange, client, previous }) {
  const { db } = useStore(); const [q, setQ] = useState('');
  const has = (o) => items.some((x) => (o.g === 'Programi' ? x.programId === o.id : o.g === 'Prirodni proizvodi' ? x.goodId === o.id : x.kind === 'product' && fold(x.name) === fold(o.name)));
  const opts = [...db.programs.map((p) => ({ g: 'Programi', id: p.id, name: p.name })), ...db.products.map((p) => ({ ...p, g: 'Preparati i ostalo' })), ...(GOODS ? db.goods : []).map((g) => ({ id: g.id, name: g.name, cat: g.cat, g: 'Prirodni proizvodi' }))].filter((o) => !has(o));
  const add = (o) => { if (!o) return; setQ(''); const name = (typeof o === 'string' ? o : o.name).trim(); if (!name) return;
    const known = typeof o === 'string' ? opts.find((x) => fold(x.name) === fold(name)) : o.g === 'Novo' ? null : o;
    if (!known && has({ name })) return;
    onChange([...items, known?.g === 'Programi' ? { id: uid('i'), kind: 'program', programId: known.id, note: '' } : known?.g === 'Prirodni proizvodi' ? { id: uid('i'), kind: 'good', goodId: known.id, note: '' } : { id: uid('i'), kind: 'product', name: known?.name ?? name, type: known?.type ?? (/caj/.test(fold(name)) ? 'Čaj' : 'Preparat'), use: known?.use ?? '', when: known?.when ?? [], length: known?.length ?? '', note: known?.note ?? '' }]); };
  const set = (id, p) => onChange(items.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const F = (x, k, label, p) => <TextField size="small" id={`${x.id}-${k}`} label={label} value={x[k] ?? ''} onChange={(e) => set(x.id, { [k]: e.target.value })} fullWidth {...p} />;
  return (<Stack sx={{ gap: 2 }}>
    {client.conditions && items.some((x) => x.kind === 'product') && <Alert severity="warning" sx={{ borderRadius: 1.5 }}>Proverite da li preparati idu uz stanje i terapiju klijenta: {client.conditions.toLowerCase()}.{client.allergies.length > 0 && ` Alergije: ${client.allergies.join(', ').toLowerCase()}.`}</Alert>}
    {items.map((x) => { const p = x.kind === 'program' && db.programs.find((y) => y.id === x.programId); const g = GOODS && x.kind === 'good' && db.goods.find((y) => y.id === x.goodId); if (x.kind !== 'product' && !p && !g) return null; const al = g && goodAllergy(g, client); const name = (p || g || x).name; return (
      <Box key={x.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5, p: 2 }}>
        <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 2 }}>{g ? <Box sx={{ width: 48, flexShrink: 0 }}><Pack g={g} h={48} r={1.5} /></Box> : <ItemIcon t={p ? PROGRAM : KINDS[x.type]} />}<Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.3 }}>{name}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{p ? ['Program', days(p), p.status === 'draft' && 'nacrt, klijent ga ne vidi dok ga ne objavite'].filter(Boolean).join(', ') : g ? `${g.cat}${g.replaces ? `, umesto: ${g.replaces.toLowerCase()}` : ''}` : x.type}</Typography></Box><IconButton aria-label={`Ukloni ${name}`} onClick={() => onChange(items.filter((y) => y.id !== x.id))}><Icon i="solar:trash-bin-trash-bold" /></IconButton></Stack>
        {al && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>Sastav se poklapa sa alergijom klijenta: {al.toLowerCase()}.</Alert>}
        {p || g ? F(x, 'note', p ? 'Napomena uz program' : 'Napomena uz proizvod', { placeholder: p ? 'Na primer: početi od ponedeljka' : 'Na primer: prvo zamenite za posteljinu' }) : <Grid min={200} gap={2}>
          {F(x, 'use', 'Kako se koristi', { placeholder: 'Doza i način upotrebe' })}
          <TextField size="small" id={`${x.id}-when`} select label="Kada" value={x.when ?? []} onChange={(e) => set(x.id, { when: e.target.value })} fullWidth slotProps={{ select: { multiple: true, renderValue: (v) => v.join(', ') } }}>{WHEN.map((w) => <MenuItem key={w} value={w} sx={(t) => (x.when?.includes(w) ? { fontWeight: 700, bgcolor: alpha(t.palette.primary.main, 0.12) } : {})}>{w}</MenuItem>)}</TextField>
          {F(x, 'length', 'Koliko dugo', { placeholder: 'Na primer: 30 dana' })}{F(x, 'type', 'Vrsta', { select: true, children: Object.keys(KINDS).map((k) => <MenuItem key={k} value={k}>{k}</MenuItem>) })}
          {F(x, 'note', 'Napomena', { sx: { gridColumn: '1/-1' } })}</Grid>}
      </Box>); })}
    <Autocomplete id="add-item" freeSolo selectOnFocus clearOnBlur={false} handleHomeEndKeys value={null} inputValue={q} onInputChange={(_, v, why) => why !== 'reset' && setQ(v)} options={opts} groupBy={(o) => o.g} getOptionLabel={(o) => o.name ?? o}
      filterOptions={(o, s) => { const r = filter(o, { ...s, inputValue: fold(s.inputValue) }); const t = s.inputValue.trim(); return t && !has({ name: t }) && !o.some((x) => fold(x.name) === fold(t)) ? [...r, { g: 'Novo', name: t }] : r; }}
      onChange={(_, o) => add(o)} renderOption={({ key, ...o }, x) => <Box component="li" key={x.g + (x.id ?? 'novo')} {...o} sx={{ gap: 1.5 }}><Icon i={x.g === 'Programi' ? PROGRAM[0] : x.g === 'Novo' ? 'solar:add-circle-bold' : x.g === 'Prirodni proizvodi' ? GCATS[x.cat][0] : KINDS[x.type][0]} size={22} sx={{ color: 'primary.main' }} />{x.g === 'Novo' ? `Dodaj „${x.name}“` : x.name}</Box>}
      renderInput={(p) => <TextField {...p} label="Dodaj program, preparat, proizvod…" helperText="Izaberite iz liste ili upišite novi naziv i pritisnite Enter" />} />
    {!items.length && previous?.length > 0 && <Button variant="soft" onClick={() => onChange(previous.filter((x) => x.kind !== 'program' || db.programs.some((p) => p.id === x.programId)).map((x, i) => ({ ...x, id: uid('i') + i })))}>Prenesi sa prošlog pregleda ({previous.length})</Button>}
  </Stack>);
}

function ProductDialog({ product, onClose }) {
  const { db, save } = useStore(); const [v, setV] = useState({ name: '', type: 'Preparat', use: '', when: [], length: '', note: '', ...product }); const [err, setErr] = useState('');
  const f = (k, label, p) => <TextField id={'pr-' + k} label={label} value={v[k]} onChange={(e) => { setErr(''); setV({ ...v, [k]: e.target.value }); }} fullWidth {...p} />;
  const submit = (e) => { e.preventDefault(); const name = v.name.trim(); if (!name) return setErr('Unesite naziv'); if (db.products.some((x) => x.id !== product.id && fold(x.name) === fold(name))) return setErr('Već postoji u listi'); save('products', { ...v, name, id: product.id ?? uid('r') }, 'Sačuvano'); onClose(); };
  return <Dialog open onClose={onClose} fullWidth maxWidth="sm"><form onSubmit={submit} noValidate style={{ display: 'contents' }}><DialogTitle>{product.id ? 'Izmena preparata' : 'Novi preparat'}</DialogTitle><DialogContent><Grid min={220} sx={{ pt: 1 }}>{f('name', 'Naziv', { autoFocus: true, error: !!err, helperText: err })}{f('type', 'Vrsta', { select: true, children: Object.keys(KINDS).map((k) => <MenuItem key={k} value={k}>{k}</MenuItem>) })}{f('use', 'Kako se koristi')}{f('when', 'Kada', { select: true, slotProps: { select: { multiple: true, renderValue: (x) => x.join(', ') } }, children: WHEN.map((w) => <MenuItem key={w} value={w}>{w}</MenuItem>) })}{f('length', 'Koliko dugo')}{f('note', 'Napomena')}</Grid><Typography variant="body2" sx={{ color: 'text.secondary', mt: 2 }}>Ovo uputstvo se automatski upisuje kada dodate preparat na pregled i tamo može da se promeni za svakog klijenta.</Typography></DialogContent><DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">Sačuvaj</Button></DialogActions></form></Dialog>;
}

export function Products() {
  const { db, remove } = useStore(); const [q, setQ] = useState(''); const [edit, setEdit] = useState(null); const [del, setDel] = useState(null); const list = db.products.filter((p) => fold(p.name + ' ' + p.type).includes(fold(q))).sort((a, b) => a.name.localeCompare(b.name, 'sr')); const md = { display: { xs: 'none', md: 'table-cell' } };
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj preparat</Button>;
  return (<><Head title="Preparati" crumbs={[['Praksa'], ['Preparati i čajevi']]} action={btn} />
    <Card><Box sx={{ p: 2.5 }}><TextField id="product-search" fullWidth placeholder="Pretraži preparate" value={q} onChange={(e) => setQ(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Pretraži preparate' }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} /></Box>
      {list.length ? <TableContainer><Table><TableHead><TableRow><TableCell>Naziv</TableCell><TableCell sx={md}>Kako se koristi</TableCell><TableCell sx={md}>Kada</TableCell><TableCell /></TableRow></TableHead><TableBody>{list.map((p) => <TableRow key={p.id} hover onClick={() => setEdit(p)} sx={{ cursor: 'pointer' }}><TableCell><Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}><ItemIcon t={KINDS[p.type]} /><Box><Typography variant="subtitle2">{p.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{p.type}</Typography></Box></Stack></TableCell><TableCell sx={md}>{p.use || '–'}</TableCell><TableCell sx={md}>{p.when.join(', ') || '–'}</TableCell><TableCell align="right" sx={{ width: 56, pl: 0, pr: 1 }}><RowMenu label={`Opcije za ${p.name}`} items={[['Izmeni', menuIcons.edit, () => setEdit(p)], ['Obriši', menuIcons.del, () => setDel(p), true]]} /></TableCell></TableRow>)}</TableBody></Table></TableContainer> : <Empty icon="ph:pill-duotone" title={db.products.length ? 'Nema rezultata' : 'Još nema preparata'} text="Preparati upisani na pregledu automatski se dodaju ovde." />}</Card>
    {edit && <ProductDialog product={edit} onClose={() => setEdit(null)} />}<Confirm open={!!del} title="Brisanje preparata" onClose={() => setDel(null)} onOk={() => remove('products', del.id, 'Preparat je obrisan')}><b>{del?.name}</b> se uklanja iz liste za izbor. Na ranijim pregledima ostaje upisan.</Confirm></>);
}
