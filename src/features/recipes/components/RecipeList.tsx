import { useMemo, useState } from 'react';
import { Box, Button, ButtonBase, Card, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { plural } from '@/shared/lib/format';
import { fold } from '@/shared/lib/text';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { Empty, Grid, Head, Icon, menuIcons, RowMenu } from '@/shared/ui';
import { RECIPE_CATS } from '../constants';
import { catOf, plansN, recipeUse } from '../lib/recipes';
import { DeleteRecipe } from './DeleteRecipe';
import { RecipeMeta } from './RecipeMeta';
import type { Recipe } from '@/types';

function Cover({ r, h = 150 }: { r: Recipe; h?: number }) {
  const [i, tone] = catOf(r);
  return r.img ? <Box component="img" src={r.img} alt="" sx={{ width: 1, height: h, objectFit: 'cover', display: 'block' }} />
    : <Box sx={(t) => ({ height: h, display: 'grid', placeItems: 'center', color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.08) })}><Icon i={i} size={h * 0.4} /></Box>;
}
export function Recipes() {
  const { db, save } = useStore(); const [cat, setCat] = useState(''); const [q, setQ] = useState(''); const [del, setDel] = useState<Recipe | null>(null);
  const uses = useMemo(() => Object.fromEntries(db.recipes.map((r) => [r.id, recipeUse(r.id, db).length])), [db]);
  const list = db.recipes.filter((r) => (!cat || r.cat === cat) && fold([r.name, r.note, ...r.ingredients].join(' ')).includes(fold(q))).sort((a, b) => a.name.localeCompare(b.name, 'sr-Latn'));
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => go('recept-' + uid('rc'))}>Novi recept</Button>;
  const n = (c: string) => db.recipes.filter((r) => !c || r.cat === c).length;
  return (<>
    <Head title="Recepti" crumbs={[['Praksa'], ['Recepti']]} action={btn} />
    {db.recipes.length > 0 && <>
      <Stack direction="row" role="group" aria-label="Kategorije" sx={{ gap: 1, mb: 3, flexWrap: 'wrap' }}>{['', ...Object.keys(RECIPE_CATS)].map((c) => { const on = c === cat; return <ButtonBase key={c} aria-pressed={on} onClick={() => setCat(c)} sx={{ height: 44, px: 1.75, gap: 1, borderRadius: 1.5, typography: 'subtitle2', bgcolor: on ? 'text.primary' : 'background.neutral', color: on ? 'background.paper' : 'text.primary' }}>{c && <Icon i={RECIPE_CATS[c][0]} size={22} />}{c || 'Svi'}<Box component="span" sx={{ opacity: 0.6, fontWeight: 500 }}>{n(c)}</Box></ButtonBase>; })}</Stack>
      <TextField id="recipe-search" fullWidth placeholder="Pretraži po nazivu ili sastojku" value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 3, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: 1.5 } }} slotProps={{ htmlInput: { 'aria-label': 'Pretraži recepte' }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} />
    </>}
    {list.length ? <Grid min={260} gap={3}>{list.map((r) => <Card key={r.id} onClick={() => go('recept-' + r.id)} sx={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', position: 'relative', transition: 'box-shadow .2s', '&:hover': { boxShadow: 12 } }}>
      <Cover r={r} />
      <Box sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', borderRadius: 5, boxShadow: 2 }}><RowMenu label={`Opcije za ${r.name}`} items={[['Izmeni', menuIcons.edit, () => go('recept-' + r.id)], ['Napravi kopiju', menuIcons.copy, () => save('recipes', { ...r, id: uid('rc'), name: r.name + ' (kopija)' }, 'Kopija je napravljena')], ['Obriši', menuIcons.del, () => setDel(r), true]]} /></Box>
      <Box sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>{r.name}</Typography>
        <RecipeMeta r={r} sx={{ gap: 1.5, flexGrow: 1, alignContent: 'flex-start' }} />
        <Stack direction="row" sx={{ mt: 2, pt: 1.5, borderTop: '1px dashed', borderColor: 'divider', justifyContent: 'space-between', typography: 'caption', color: 'text.secondary' }}><span>{plural(r.ingredients.length, 'sastojak', 'sastojka', 'sastojaka')}</span><span>{uses[r.id] ? `U ${plansN(uses[r.id])}` : 'Nije u planovima'}</span></Stack>
      </Box>
    </Card>)}</Grid> : <Card><Empty icon="ph:chef-hat-duotone" title={db.recipes.length ? 'Nema rezultata' : 'Još nema recepata'} text={db.recipes.length ? 'Promenite pretragu ili kategoriju.' : 'Recepti se koriste u planovima ishrane. Obrok koji pomene naziv recepta sam dobija link.'} action={!db.recipes.length && btn} /></Card>}
    <DeleteRecipe r={del} onClose={() => setDel(null)} />
  </>);
}
