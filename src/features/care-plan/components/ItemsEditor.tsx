import { useState } from 'react';
import { Alert, Autocomplete, Box, Button, createFilterOptions, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { GCATS, goodAllergy, Pack } from '@/features/goods';
import { GOODS } from '@/shared/config/features';
import { fold } from '@/shared/lib/text';
import { uid, useStore } from '@/shared/store/store';
import { Grid, Icon } from '@/shared/ui';
import { KINDS, PROGRAM, WHEN } from '../constants';
import { days } from '../lib';
import { ItemIcon } from './ItemIcon';
import type { Client, PlanItem } from '@/types';
import type { FilterOptionsState } from '@mui/material';

/** Opcija u listi za dodavanje: program, preparat, proizvod ili novi naziv */
type Option = { g: string; id?: string; name: string; cat?: string; type?: string; use?: string; when?: string[]; length?: string; note?: string };
const filter = createFilterOptions<Option>({ stringify: (o) => fold(o.name), ignoreAccents: true });
export function ItemsEditor({ items, onChange, client, previous }: { items: PlanItem[]; onChange: (items: PlanItem[]) => void; client: Client; previous?: PlanItem[] }) {
  const { db } = useStore(); const [q, setQ] = useState('');
  const has = (o: Partial<Option> & { name: string }) => items.some((x) => (o.g === 'Programi' ? x.programId === o.id : o.g === 'Prirodni proizvodi' ? x.goodId === o.id : x.kind === 'product' && fold(x.name!) === fold(o.name)));
  const opts: Option[] = [...db.programs.map((p) => ({ g: 'Programi', id: p.id, name: p.name })), ...db.products.map((p) => ({ ...p, g: 'Preparati i ostalo' })), ...(GOODS ? db.goods : []).map((g) => ({ id: g.id, name: g.name, cat: g.cat, g: 'Prirodni proizvodi' }))].filter((o) => !has(o));
  const add = (o: Option | string | null) => { if (!o) return; setQ(''); const name = (typeof o === 'string' ? o : o.name).trim(); if (!name) return;
    const known = typeof o === 'string' ? opts.find((x) => fold(x.name) === fold(name)) : o.g === 'Novo' ? null : o;
    if (!known && has({ name })) return;
    onChange([...items, (known?.g === 'Programi' ? { id: uid('i'), kind: 'program', programId: known.id, note: '' } : known?.g === 'Prirodni proizvodi' ? { id: uid('i'), kind: 'good', goodId: known.id, note: '' } : { id: uid('i'), kind: 'product', name: known?.name ?? name, type: known?.type ?? (/caj/.test(fold(name)) ? 'Čaj' : 'Preparat'), use: known?.use ?? '', when: known?.when ?? [], length: known?.length ?? '', note: known?.note ?? '' }) as PlanItem]); };
  const set = (id: string, p: Partial<PlanItem>) => onChange(items.map((x) => (x.id === id ? { ...x, ...p } as PlanItem : x)));
  const F = (x: PlanItem, k: 'note' | 'use' | 'length' | 'type', label: string, p?: object) => <TextField size="small" id={`${x.id}-${k}`} label={label} value={x[k] ?? ''} onChange={(e) => set(x.id, { [k]: e.target.value })} fullWidth {...p} />;
  return (<Stack sx={{ gap: 2 }}>
    {client.conditions && items.some((x) => x.kind === 'product') && <Alert severity="warning" sx={{ borderRadius: 1.5 }}>Proverite da li preparati idu uz stanje i terapiju klijenta: {client.conditions.toLowerCase()}.{client.allergies.length > 0 && ` Alergije: ${client.allergies.join(', ').toLowerCase()}.`}</Alert>}
    {items.map((x) => { const p = x.kind === 'program' && db.programs.find((y) => y.id === x.programId); const g = GOODS && x.kind === 'good' && db.goods.find((y) => y.id === x.goodId); if (x.kind !== 'product' && !p && !g) return null; const al = g && goodAllergy(g, client); const name = (p || g || x).name; return (
      <Box key={x.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5, p: 2 }}>
        <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 2 }}>{g ? <Box sx={{ width: 48, flexShrink: 0 }}><Pack g={g} h={48} r={1.5} /></Box> : <ItemIcon t={p ? PROGRAM : KINDS[x.type!]} />}<Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.3 }}>{name}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{p ? ['Program', days(p), p.status === 'draft' && 'nacrt, klijent ga ne vidi dok ga ne objavite'].filter(Boolean).join(', ') : g ? `${g.cat}${g.replaces ? `, umesto: ${g.replaces.toLowerCase()}` : ''}` : x.type}</Typography></Box><IconButton aria-label={`Ukloni ${name}`} onClick={() => onChange(items.filter((y) => y.id !== x.id))}><Icon i="solar:trash-bin-trash-bold" /></IconButton></Stack>
        {al && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>Sastav se poklapa sa alergijom klijenta: {al.toLowerCase()}.</Alert>}
        {p || g ? F(x, 'note', p ? 'Napomena uz program' : 'Napomena uz proizvod', { placeholder: p ? 'Na primer: početi od ponedeljka' : 'Na primer: prvo zamenite za posteljinu' }) : <Grid min={200} gap={2}>
          {F(x, 'use', 'Kako se koristi', { placeholder: 'Doza i način upotrebe' })}
          <TextField size="small" id={`${x.id}-when`} select label="Kada" value={x.when ?? []} onChange={(e) => set(x.id, { when: e.target.value as unknown as string[] })} fullWidth slotProps={{ select: { multiple: true, renderValue: (v) => (v as string[]).join(', ') } }}>{WHEN.map((w) => <MenuItem key={w} value={w} sx={(t) => (x.when?.includes(w) ? { fontWeight: 700, bgcolor: alpha(t.palette.primary.main, 0.12) } : {})}>{w}</MenuItem>)}</TextField>
          {F(x, 'length', 'Koliko dugo', { placeholder: 'Na primer: 30 dana' })}{F(x, 'type', 'Vrsta', { select: true, children: Object.keys(KINDS).map((k) => <MenuItem key={k} value={k}>{k}</MenuItem>) })}
          {F(x, 'note', 'Napomena', { sx: { gridColumn: '1/-1' } })}</Grid>}
      </Box>); })}
    <Autocomplete id="add-item" freeSolo selectOnFocus clearOnBlur={false} handleHomeEndKeys value={null} inputValue={q} onInputChange={(_, v, why) => why !== 'reset' && setQ(v)} options={opts} groupBy={(o) => o.g} getOptionLabel={(o) => (o as Option).name ?? (o as string)}
      filterOptions={(o, s) => { const r = filter(o, { ...s, inputValue: fold(s.inputValue) } as FilterOptionsState<Option>); const t = s.inputValue.trim(); return t && !has({ name: t }) && !o.some((x) => fold(x.name) === fold(t)) ? [...r, { g: 'Novo', name: t }] : r; }}
      onChange={(_, o) => add(o)} renderOption={({ key, ...o }, x) => <Box component="li" key={x.g + (x.id ?? 'novo')} {...o} sx={{ gap: 1.5 }}><Icon i={x.g === 'Programi' ? PROGRAM[0] : x.g === 'Novo' ? 'solar:add-circle-bold' : x.g === 'Prirodni proizvodi' ? GCATS[x.cat!][0] : KINDS[x.type!][0]} size={22} sx={{ color: 'primary.main' }} />{x.g === 'Novo' ? `Dodaj „${x.name}“` : x.name}</Box>}
      renderInput={(p) => <TextField {...p} label="Dodaj program, preparat, proizvod…" helperText="Izaberite iz liste ili upišite novi naziv i pritisnite Enter" />} />
    {!items.length && (previous?.length ?? 0) > 0 && <Button variant="soft" onClick={() => onChange(previous!.filter((x) => x.kind !== 'program' || db.programs.some((p) => p.id === x.programId)).map((x, i) => ({ ...x, id: uid('i') + i })))}>Prenesi sa prošlog pregleda ({previous!.length})</Button>}
  </Stack>);
}
