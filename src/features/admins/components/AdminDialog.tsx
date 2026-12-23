import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import dayjs from 'dayjs';
import { useForm } from '@/shared/hooks/useForm';
import { uid, useStore } from '@/shared/store/store';
import { Grid } from '@/shared/ui';
import { ADMIN_STATUS } from '../constants';
import type { Admin } from '@/types';
import type { FormEvent } from 'react';

export function AdminDialog({ admin, onClose }: { admin: Partial<Admin>; onClose: () => void }) {
  const { save } = useStore(); const { v, f, check } = useForm<Partial<Admin>>(admin.id ? admin : { first: '', last: '', email: '', phone: '', title: 'Nutricionista', status: 'active' });
  const submit = (e: FormEvent) => { e.preventDefault(); if (!check()) return; save('admins', { count: 0, createdAt: dayjs().format('YYYY-MM-DD'), ...v, id: admin.id || uid('a') }, admin.id ? 'Podaci su sačuvani' : 'Administrator je dodat'); onClose(); };
  return <Dialog open onClose={onClose} maxWidth="sm" fullWidth><form onSubmit={submit} noValidate style={{ display: 'contents' }}><DialogTitle>{admin.id ? 'Izmena administratora' : 'Novi administrator'}</DialogTitle><DialogContent><Grid min={220} sx={{ pt: 1 }}><TextField {...f('first', 'Ime')} autoFocus /><TextField {...f('last', 'Prezime')} /><TextField {...f('email', 'Email', { type: 'email' })} /><TextField {...f('phone', 'Telefon')} /><TextField {...f('title', 'Zvanje')} /><TextField {...f('status', 'Status')} select>{Object.entries(ADMIN_STATUS).map(([k, [t]]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField></Grid></DialogContent><DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">{admin.id ? 'Sačuvaj' : 'Dodaj administratora'}</Button></DialogActions></form></Dialog>;
}
