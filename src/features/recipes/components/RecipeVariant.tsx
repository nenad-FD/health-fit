import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { full } from '@/shared/lib/format';
import { Icon, Rows } from '@/shared/ui';
import { diffRecipe } from '../lib/recipes';
import type { Client, Recipe, RecipeEdits } from '@/types';

// Prilagođavanje recepta za jednog klijenta: original u biblioteci ostaje isti
export function RecipeVariant({ orig, edits, client, onSave, onClose }: { orig: Recipe; edits: RecipeEdits | undefined; client: Client | false | '' | null | undefined; onSave: (e: RecipeEdits | null) => void; onClose: () => void }) {
  const [v, setV] = useState(() => ({ ...orig, ...edits })); const d = diffRecipe(orig, v);
  const steps = v.steps ? v.steps.split('\n') : []; const clean = (x: Recipe): Recipe => ({ ...x, name: x.name.trim() || orig.name, ingredients: x.ingredients.map((y) => y.trim()).filter(Boolean), steps: x.steps.split('\n').map((y) => y.trim()).filter(Boolean).join('\n') });
  return <Dialog open onClose={onClose} fullWidth maxWidth="sm" scroll="paper"><DialogTitle component="div" sx={{ pb: 1 }}><Typography variant="h6" component="h2">Recept za klijenta</Typography></DialogTitle>
    <DialogContent dividers>
      <Alert severity="info" icon={<Icon i="ph:note-pencil-duotone" size={22} />} sx={{ mb: 3, borderRadius: 1.5 }}>Menjate recept samo za ovog klijenta{client ? <> (<b>{full(client)}</b>)</> : ''}. Original u biblioteci ostaje isti{orig.name !== v.name ? ` („${orig.name}“)` : ''}.</Alert>
      <TextField id="var-name" label="Naziv" fullWidth value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} helperText={v.name !== orig.name ? `Original: ${orig.name}` : ' '} />
      <Typography variant="subtitle1" component="h3" sx={{ mt: 2, mb: 0.5 }}>Sastojci</Typography>
      <Rows label="Sastojak" items={v.ingredients} was={orig.ingredients} onChange={(ingredients) => setV({ ...v, ingredients })} placeholder="Sastojak i količina" />
      <Typography variant="subtitle1" component="h3" sx={{ mt: 3, mb: 0.5 }}>Priprema</Typography>
      <Rows label="Korak" numbered items={steps} was={orig.steps.split('\n')} onChange={(a) => setV({ ...v, steps: a.join('\n') })} placeholder="Opišite korak" />
      <TextField id="var-note" label="Napomena za klijenta" fullWidth multiline value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} helperText={v.note !== orig.note && orig.note ? `Original: ${orig.note}` : ' '} sx={{ mt: 3 }} />
    </DialogContent>
    <DialogActions>{edits && <Button color="warning" startIcon={<Icon i="ri:arrow-go-back-line" size={18} />} onClick={() => { onSave(null); onClose(); }} sx={{ mr: 'auto' }}>Vrati na original</Button>}<Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" onClick={() => { onSave(diffRecipe(orig, clean(v))); onClose(); }} disabled={!d && !edits}>Sačuvaj</Button></DialogActions>
  </Dialog>;
}
