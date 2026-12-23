import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField, Typography } from '@mui/material';
import { fold } from '@/shared/lib/text';
import { uid, useStore } from '@/shared/store/store';
import { Grid } from '@/shared/ui';
import { KINDS, WHEN } from '../constants';
import type { Product } from '@/types';
import type { FormEvent } from 'react';

export function ProductDialog({ product, onClose }: { product: Partial<Product>; onClose: () => void }) {
  const { db, save } = useStore(); const [v, setV] = useState<Omit<Product, 'id'> & { id?: string }>({ name: '', type: 'Preparat', use: '', when: [], length: '', note: '', ...product }); const [err, setErr] = useState('');
  const f = (k: keyof Omit<Product, 'id'>, label: string, p?: object) => <TextField id={'pr-' + k} label={label} value={v[k]} onChange={(e) => { setErr(''); setV({ ...v, [k]: e.target.value }); }} fullWidth {...p} />;
  const submit = (e: FormEvent) => { e.preventDefault(); const name = v.name.trim(); if (!name) return setErr('Unesite naziv'); if (db.products.some((x) => x.id !== product.id && fold(x.name) === fold(name))) return setErr('Već postoji u listi'); save('products', { ...v, name, id: product.id ?? uid('r') }, 'Sačuvano'); onClose(); };
  return <Dialog open onClose={onClose} fullWidth maxWidth="sm"><form onSubmit={submit} noValidate style={{ display: 'contents' }}><DialogTitle>{product.id ? 'Izmena preparata' : 'Novi preparat'}</DialogTitle><DialogContent><Grid min={220} sx={{ pt: 1 }}>{f('name', 'Naziv', { autoFocus: true, error: !!err, helperText: err })}{f('type', 'Vrsta', { select: true, children: Object.keys(KINDS).map((k) => <MenuItem key={k} value={k}>{k}</MenuItem>) })}{f('use', 'Kako se koristi')}{f('when', 'Kada', { select: true, slotProps: { select: { multiple: true, renderValue: (x: unknown) => (x as string[]).join(', ') } }, children: WHEN.map((w) => <MenuItem key={w} value={w}>{w}</MenuItem>) })}{f('length', 'Koliko dugo')}{f('note', 'Napomena')}</Grid><Typography variant="body2" sx={{ color: 'text.secondary', mt: 2 }}>Ovo uputstvo se automatski upisuje kada dodate preparat na pregled i tamo može da se promeni za svakog klijenta.</Typography></DialogContent><DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">Sačuvaj</Button></DialogActions></form></Dialog>;
}
