import { Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem, TextField } from '@mui/material';
import dayjs from 'dayjs';
import { useForm } from '@/shared/hooks/useForm';
import { parse } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { DateField, Grid } from '@/shared/ui';
import { CLIENT_STATUS, GOALS } from '../constants';
import type { Client } from '@/types';
import type { FormEvent } from 'react';

/** Podaci forme: visina je tekst dok se kuca */
type ClientForm = Omit<Partial<Client>, 'height'> & { height: string };

export function ClientDialog({ client, onClose }: { client: Partial<Client>; onClose: () => void }) {
  const { save } = useStore();
  const { v, set, f, check } = useForm<ClientForm>(client.id ? { ...client, height: String(client.height ?? '').replace('.', ',') } : { first: '', last: '', email: '', phone: '', dob: '', sex: 'F', height: '', goal: GOALS[0], status: 'active', programIds: [], allergies: [], conditions: '', note: '' });
  const submit = (e: FormEvent) => {
    e.preventDefault(); const h = parse(v.height);
    if (!check(h && h > 80 && h < 250 ? {} : { height: 'Potrebna za BMI (80–250 cm)' })) return;
    const id = client.id || uid('c'); save('clients', { ...v, first: v.first!.trim(), last: v.last!.trim(), height: h, id, createdAt: client.createdAt || dayjs().format('YYYY-MM-DD') }, client.id ? 'Podaci su sačuvani' : 'Klijent je dodat'); onClose(); if (!client.id) go('klijent-' + id);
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
