import { useState } from 'react';
import { Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { iso } from '@/shared/lib/date';
import { full } from '@/shared/lib/format';
import { clone } from '@/shared/lib/object';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { DateField } from '@/shared/ui';
import { newPlan } from '../lib/plan';
import type { Client, MealPlanTemplate } from '@/types';
import type { FormEvent } from 'react';

// Dodela plana klijentu: plan se kopira, pa se kod klijenta može menjati bez uticaja na šablon
export function AssignDialog({ plan, client, onClose }: { plan?: MealPlanTemplate; client?: Client; onClose: () => void }) {
  const { db, save } = useStore(); const [tpl, setTpl] = useState(plan?.id ?? db.mealPlans[0]?.id ?? ''); const [who, setWho] = useState(client ?? null); const [start, setStart] = useState(iso); const [send, setSend] = useState(true); const [err, setErr] = useState('');
  const src = db.mealPlans.find((x) => x.id === tpl); const has = who && db.plans.some((p) => p.clientId === who.id);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!who) return setErr('Izaberite klijenta'); if (!start) return setErr('Unesite datum početka');
    const id = uid('m'); const { id: _, updatedAt: __, ...body } = (src ? clone(src) : newPlan()) as MealPlanTemplate; save('plans', { ...body, id, clientId: who.id, source: src?.id ?? '', start, status: src && send ? 'published' : 'draft', updatedAt: iso() }, src ? (send ? `Plan je poslat: ${full(who)}` : 'Plan je dodeljen kao nacrt') : 'Prazan plan je napravljen');
    onClose(); go(src ? `klijent-${who.id}-ishrana` : 'ishrana-' + id); };
  return <Dialog open onClose={onClose} fullWidth maxWidth="xs"><form onSubmit={submit} noValidate><DialogTitle>Dodela plana ishrane</DialogTitle>
    <DialogContent><Stack sx={{ gap: 2.5, pt: 1 }}>
      {!plan && <TextField id="as-tpl" select label="Plan iz biblioteke" value={tpl} onChange={(e) => setTpl(e.target.value)}>{db.mealPlans.map((x) => <MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>)}<Divider /><MenuItem value="">Prazan plan, samo za ovog klijenta</MenuItem></TextField>}
      {!client && <Autocomplete id="as-client" options={db.clients} value={who} getOptionLabel={full} isOptionEqualToValue={(a, b) => a.id === b.id} onChange={(_, x) => { setErr(''); setWho(x); }} renderInput={(x) => <TextField {...x} label="Klijent" error={!who && !!err} />} />}
      <DateField label="Početak" value={start} onChange={(x) => { setErr(''); setStart(x); }} />
      {src && <FormControlLabel control={<Switch checked={send} onChange={(e) => setSend(e.target.checked)} />} label="Odmah pošalji klijentu" />}
      {has && <Typography variant="body2" sx={{ color: 'text.secondary' }}>Klijent već ima plan. Novi plan postaje trenutni, a prethodni ostaje u istoriji.</Typography>}
      {src && <Typography variant="body2" sx={{ color: 'text.secondary' }}>Klijent dobija svoju kopiju plana, koju možete prilagoditi samo njemu.</Typography>}
      {err && <Typography variant="body2" sx={{ color: 'error.main' }}>{err}</Typography>}</Stack></DialogContent>
    <DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">{src ? (send ? 'Pošalji' : 'Dodeli') : 'Napravi'}</Button></DialogActions></form></Dialog>;
}
