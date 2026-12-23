import { useEffect, useRef, useState } from 'react';
import { Box, Button, ButtonBase, Card, InputAdornment, InputBase, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { full } from '@/shared/lib/format';
import { readImage } from '@/shared/lib/image';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Head, Icon, Label, menuIcons, Rows, Tile } from '@/shared/ui';
import { RECIPE_CATS } from '../constants';
import { newRecipe, recipeUse } from '../lib/recipes';
import { DeleteRecipe } from './DeleteRecipe';
import { RecipeView } from './RecipeView';
import type { ChangeEvent } from 'react';
import type { MealPlan, Recipe } from '@/types';

export function RecipePage({ id }: { id: string }) {
  const { db, save } = useStore(); const stored = db.recipes.find((r) => r.id === id);
  const [r, setR] = useState<Recipe>(() => stored ?? ({ id, ...newRecipe() } as Recipe)); const [state, setState] = useState(stored ? 'saved' : 'new'); const [preview, setPreview] = useState(false); const [del, setDel] = useState<Recipe | null>(null); const [over, setOver] = useState(false);
  const latest = useRef(r); latest.current = r; const dirty = useRef(false); const file = useRef<HTMLInputElement>(null);
  const change = (x: Partial<Recipe>) => { dirty.current = true; setState('dirty'); setR((o) => ({ ...o, ...x })); };
  const clean = (c: Recipe): Recipe => ({ ...c, name: c.name.trim() || 'Recept bez naziva', ingredients: c.ingredients.map((x) => x.trim()).filter(Boolean), steps: c.steps.split('\n').map((x) => x.trim()).filter(Boolean).join('\n') });
  const flush = () => { if (!dirty.current) return; dirty.current = false; save('recipes', clean(latest.current)); setState('saved'); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 700); return () => clearTimeout(t); }, [r]);
  useEffect(() => () => flush(), []);
  const uses = recipeUse(id, db); const client = (p: MealPlan) => db.clients.find((c) => c.id === p.clientId);
  const num = (k: 'time' | 'serves') => (e: ChangeEvent<HTMLInputElement>) => change({ [k]: e.target.value.replace(/\D/g, '').slice(0, 3) });
  const steps = r.steps ? r.steps.split('\n') : [];
  return (<>
    <Head back="recepti" title={stored ? 'Recept' : 'Novi recept'} crumbs={[['Recepti', 'recepti'], [r.name || 'Novi recept']]} action={<>
      <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 0.75, mr: 1, color: 'text.secondary', typography: 'body2' }}>{state === 'saved' && <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'success.main' }} />}{{ saved: 'Sačuvano', dirty: 'Čuvanje…', new: 'Čuva se automatski' }[state]}</Stack>
      <Button variant="outlined" startIcon={<Icon i="solar:eye-bold" />} onClick={() => setPreview(true)}>Kako vidi klijent</Button></>} />
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 320px' }, alignItems: 'start' }}>
      <Card>
        {r.img ? <Box sx={{ position: 'relative' }}><Box component="img" src={r.img} alt="" sx={{ width: 1, height: { xs: 200, sm: 300 }, objectFit: 'cover', display: 'block' }} /><Stack direction="row" sx={{ position: 'absolute', right: 16, bottom: 16, gap: 1 }}><Button size="small" variant="contained" color="inherit" onClick={() => file.current!.click()} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>Promeni sliku</Button><Button size="small" variant="contained" color="inherit" onClick={() => change({ img: '' })} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>Ukloni</Button></Stack></Box>
          : <ButtonBase onClick={() => file.current!.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); readImage(e.dataTransfer.files[0], (img) => change({ img })); }} sx={(t) => ({ width: 1, height: 160, gap: 1.5, color: 'text.secondary', borderBottom: '1px dashed', borderColor: over ? 'primary.main' : 'divider', bgcolor: over ? alpha(t.palette.primary.main, 0.08) : 'background.neutral', '&:hover': { color: 'primary.main' } })}><Icon i="ph:image-duotone" size={32} /><Box sx={{ textAlign: 'left' }}><Typography variant="subtitle2">Dodaj sliku</Typography><Typography variant="caption">Prevucite fotografiju ili kliknite. Nije obavezno.</Typography></Box></ButtonBase>}
        <input ref={file} type="file" accept="image/*" hidden aria-label="Slika recepta" onChange={(e) => { readImage(e.target.files![0], (img) => change({ img })); e.target.value = ''; }} />
        <Box sx={{ p: { xs: 2.5, sm: 4 } }}>
          <InputBase id="rc-name" multiline fullWidth autoFocus={!stored} placeholder="Naziv recepta" value={r.name} onChange={(e) => change({ name: e.target.value.replace(/\n/g, '') })} inputProps={{ 'aria-label': 'Naziv recepta' }} sx={{ typography: 'h3', p: 0 }} />
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>Obroci u planovima koji pomenu ovaj naziv sami dobijaju link na recept.</Typography>
          <Box sx={{ display: 'grid', gap: 2, mt: 3, gridTemplateColumns: { xs: '1fr 1fr', sm: '2fr 1fr 1fr' } }}>
            <TextField id="rc-cat" select label="Kategorija" value={r.cat} onChange={(e) => change({ cat: e.target.value })} sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }} slotProps={{ select: { renderValue: (c) => <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}><Icon i={RECIPE_CATS[c as string][0]} sx={{ color: RECIPE_CATS[c as string][1] + '.main' }} />{c as string}</Stack> } }}>{Object.entries(RECIPE_CATS).map(([c, [i, tone]]) => <MenuItem key={c} value={c}><Icon i={i} sx={{ color: tone + '.main' }} />{c}</MenuItem>)}</TextField>
            <TextField id="rc-time" label="Priprema" value={r.time} onChange={num('time')} slotProps={{ htmlInput: { inputMode: 'numeric' }, input: { endAdornment: <InputAdornment position="end">min</InputAdornment> } }} />
            <TextField id="rc-serves" label="Porcija" value={r.serves} onChange={num('serves')} slotProps={{ htmlInput: { inputMode: 'numeric' } }} />
          </Box>
          <Typography variant="h6" component="h2" sx={{ mt: 4, mb: 1 }}>Sastojci</Typography>
          <Rows label="Sastojak" items={r.ingredients} onChange={(ingredients) => change({ ingredients })} placeholder="Na primer: 40 g ječma" />
          <Typography variant="h6" component="h2" sx={{ mt: 4, mb: 1 }}>Priprema</Typography>
          <Rows label="Korak" numbered items={steps} onChange={(a) => change({ steps: a.join('\n') })} placeholder="Opišite korak" />
          <TextField id="rc-note" label="Napomena za klijenta" fullWidth multiline value={r.note} onChange={(e) => change({ note: e.target.value })} placeholder="Na primer: uzimati 3 puta dnevno po 1 supenu kašiku" sx={{ mt: 4 }} />
        </Box>
      </Card>
      <Stack sx={{ gap: 3, position: { md: 'sticky' }, top: { md: 84 } }}>
        <Card sx={{ p: 3 }}><Typography variant="subtitle1" component="h2">Koristi se u</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>{uses.length ? 'Izmena recepta važi u svim ovim planovima, osim u onome što je klijentu prilagođeno.' : 'Recept još nije ni u jednom planu.'}</Typography>
          <Stack sx={{ gap: 0.5, mx: -1 }}>{uses.map(({ p, tpl }) => { const c = !tpl && client(p); return <ButtonBase key={p.id} onClick={() => go(tpl ? 'ishrana-' + p.id : `klijent-${p.clientId}-ishrana`)} sx={{ p: 1, gap: 1.5, borderRadius: 1.5, justifyContent: 'flex-start', textAlign: 'left', '&:hover': { bgcolor: 'action.hover' } }}><Tile i={tpl ? 'ph:bowl-food-duotone' : 'solar:user-bold-duotone'} s={36} tone={tpl ? 'primary' : 'info'} /><Box sx={{ minWidth: 0, flexGrow: 1 }}><Typography variant="subtitle2" noWrap>{tpl ? p.name : c ? full(c) : 'Klijent'}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap component="div">{tpl ? 'Šablon u biblioteci' : p.name}</Typography></Box>{!tpl && p.recipeEdits?.[id] && <Tooltip title="Klijent ima svoju verziju recepta. Izmene polja koja su prilagođena ne stižu do njega."><span><Label color="warning">Prilagođeno</Label></span></Tooltip>}{!tpl && p.status === 'published' && <Label color="success">Vidi</Label>}</ButtonBase>; })}</Stack></Card>
        {stored && <Button color="error" variant="outlined" startIcon={<Icon i={menuIcons.del} />} onClick={() => setDel(stored)}>Obriši recept</Button>}
      </Stack>
    </Box>
    <RecipeView r={preview ? clean(r) : null} onClose={() => setPreview(false)} />
    <DeleteRecipe r={del} onClose={() => setDel(null)} after={() => { dirty.current = false; go('recepti'); }} />
  </>);
}
