import { useState } from 'react';
import { Alert, Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { iso } from '@/shared/lib/date';
import { full } from '@/shared/lib/format';
import { clone } from '@/shared/lib/object';
import { uid, useStore } from '@/shared/store/store';
import { asked, questionsN } from '../lib/questions';
import type { Client, Form } from '@/types';
import type { FormEvent } from 'react';

// Slanje: klijent dobija kopiju pitanja, pa kasnije izmene šablona ne menjaju poslate upitnike
export function SendDialog({ form, client, onClose }: { form?: Form; client?: Client; onClose: () => void }) {
  const { db, save, notify } = useStore(); const [fid, setFid] = useState(form?.id ?? db.forms[0]?.id ?? ''); const [who, setWho] = useState(client ? [client] : []); const [err, setErr] = useState('');
  const f = db.forms.find((x) => x.id === fid) ?? form; const open = who.filter((c) => db.responses.some((r) => r.clientId === c.id && r.formId === fid && r.status !== 'done'));
  const submit = (e: FormEvent) => { e.preventDefault(); if (!f) return setErr('Izaberite upitnik'); if (!who.length) return setErr('Izaberite klijenta');
    who.forEach((c, i) => save('responses', { id: uid('o') + i, formId: f.id, clientId: c.id, name: f.name.trim() || 'Upitnik', desc: f.desc, questions: clone(f.questions), answers: {}, status: 'sent', sentAt: iso() }));
    notify(who.length === 1 ? `Upitnik je poslat: ${full(who[0])}` : `Upitnik je poslat klijentima: ${who.length}`); onClose(); };
  return <Dialog open onClose={onClose} fullWidth maxWidth="xs"><form onSubmit={submit} noValidate><DialogTitle>Slanje upitnika</DialogTitle>
    <DialogContent><Stack sx={{ gap: 2.5, pt: 1 }}>
      {!form && <TextField id="send-form" select label="Upitnik" value={fid} onChange={(e) => setFid(e.target.value)}>{db.forms.map((x) => <MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>)}</TextField>}
      {!client && <Autocomplete id="send-clients" multiple options={db.clients} value={who} getOptionLabel={(c: Client) => full(c)} isOptionEqualToValue={(a, b) => a.id === b.id} onChange={(_, x) => { setErr(''); setWho(x); }} renderInput={(x) => <TextField {...x} label="Klijenti" />} />}
      {f && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{f.name}: {questionsN(asked(f.questions).length)}. Klijent ga vidi u svom prostoru pod „Upitnici“.</Typography>}
      {open.length > 0 && <Alert severity="info" sx={{ borderRadius: 1.5 }}>{open.map(full).join(', ')} već {open.length === 1 ? 'ima' : 'imaju'} ovaj upitnik koji nije popunjen.</Alert>}
      {err && <Typography variant="body2" sx={{ color: 'error.main' }}>{err}</Typography>}</Stack></DialogContent>
    <DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit" disabled={!db.forms.length && !form}>Pošalji</Button></DialogActions></form></Dialog>;
}
