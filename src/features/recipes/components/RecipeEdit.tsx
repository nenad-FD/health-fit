import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { RECIPE_CATS } from '../constants';
import { newRecipe } from '../lib/recipes';
import type { Recipe } from '@/types';
import type { FormEvent } from 'react';

export function RecipeEdit({ recipe, onClose, onSaved }: { recipe: Recipe | null; onClose: () => void; onSaved?: (id: string) => void }) {
  const { save } = useStore(); const [v, setV] = useState(() => ({ ...newRecipe(), ...recipe, ingredients: (recipe?.ingredients ?? []).join('\n') })); const [err, setErr] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!v.name.trim()) return setErr(true); const id = recipe?.id ?? uid('rc'); save('recipes', { ...v, id, name: v.name.trim(), ingredients: v.ingredients.split('\n').map((x) => x.trim()).filter(Boolean) }, recipe?.id ? 'Recept je sačuvan' : 'Recept je dodat'); onSaved?.(id); onClose(); };
  const F = (k: 'name' | 'cat' | 'time' | 'ingredients' | 'steps' | 'note', label: string, p?: object) => <TextField id={`rc-${k}`} label={label} value={v[k]} onChange={(e) => { setErr(false); setV({ ...v, [k]: e.target.value }); }} fullWidth {...p} />;
  return <Dialog open onClose={onClose} fullWidth maxWidth="sm"><form onSubmit={submit} noValidate><DialogTitle>{recipe?.id ? 'Izmena recepta' : 'Novi recept'}</DialogTitle>
    <DialogContent><Stack sx={{ gap: 2.5, pt: 1 }}>{F('name', 'Naziv', { autoFocus: true, error: err, helperText: err ? 'Unesite naziv' : 'Obroci koji pominju ovaj naziv sami dobijaju link na recept' })}<Stack direction="row" sx={{ gap: 2 }}>{F('cat', 'Kategorija', { select: true, children: Object.keys(RECIPE_CATS).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>) })}{F('time', 'Vreme', { sx: { width: 150, flexShrink: 0 }, slotProps: { htmlInput: { inputMode: 'numeric' }, input: { endAdornment: <InputAdornment position="end">min</InputAdornment> } } })}</Stack>{F('ingredients', 'Sastojci', { multiline: true, minRows: 4, helperText: 'Jedan sastojak u redu' })}{F('steps', 'Priprema', { multiline: true, minRows: 4, helperText: 'Svaki red je jedan korak' })}{F('note', 'Napomena', { placeholder: 'Na primer: uzimati 3 puta dnevno po 1 supenu kašiku' })}</Stack>
      {recipe?.id && <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 2 }}>Recept je u zajedničkoj biblioteci: izmena važi u svim planovima.</Typography>}</DialogContent>
    <DialogActions>{recipe?.id && <Button onClick={() => go('recept-' + recipe.id)} sx={{ mr: 'auto' }}>Otvori ceo recept</Button>}<Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">Sačuvaj</Button></DialogActions></form></Dialog>;
}
