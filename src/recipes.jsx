// Recepti: zajednička biblioteka (lista sa kategorijama) i stranica jednog recepta
import { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { alpha } from '@mui/material/styles';
import { Box, Button, ButtonBase, Card, InputAdornment, InputBase, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { go, uid, useStore } from './store';
import { Confirm, Empty, Grid, Head, Icon, Label, RowMenu, full, menuIcons, plural } from './ui';
import { fold } from './foods';
import { RECIPE_CATS, catOf, newRecipe, recipeUse } from './meals-data';
import { RecipeMeta, RecipeView, Rows, Tile } from './meals';

const iso = () => dayjs().format('YYYY-MM-DD');
const plansN = (n) => plural(n, 'plan', 'plana', 'planova');

// Slika se smanjuje na 1000 px i čuva u pregledaču, kao slike u programima
const readImage = (f, done) => { if (!f?.type.startsWith('image/')) return; const r = new FileReader(); r.onload = () => { const im = new window.Image(); im.onload = () => { const s = Math.min(1, 1000 / im.width); const cv = document.createElement('canvas'); cv.width = im.width * s; cv.height = im.height * s; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); done(cv.toDataURL('image/webp', 0.8)); }; im.src = r.result; }; r.readAsDataURL(f); };

function Cover({ r, h = 150 }) {
  const [i, tone] = catOf(r);
  return r.img ? <Box component="img" src={r.img} alt="" sx={{ width: 1, height: h, objectFit: 'cover', display: 'block' }} />
    : <Box sx={(t) => ({ height: h, display: 'grid', placeItems: 'center', color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.08) })}><Icon i={i} size={h * 0.4} /></Box>;
}

export function Recipes() {
  const { db, save } = useStore(); const [cat, setCat] = useState(''); const [q, setQ] = useState(''); const [del, setDel] = useState(null);
  const uses = useMemo(() => Object.fromEntries(db.recipes.map((r) => [r.id, recipeUse(r.id, db).length])), [db]);
  const list = db.recipes.filter((r) => (!cat || r.cat === cat) && fold([r.name, r.note, ...r.ingredients].join(' ')).includes(fold(q))).sort((a, b) => a.name.localeCompare(b.name, 'sr-Latn'));
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => go('recept-' + uid('rc'))}>Novi recept</Button>;
  const n = (c) => db.recipes.filter((r) => !c || r.cat === c).length;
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

function DeleteRecipe({ r, onClose, after }) {
  const { db, remove } = useStore(); const n = r ? recipeUse(r.id, db).length : 0;
  return <Confirm open={!!r} title="Brisanje recepta" onClose={onClose} onOk={() => { remove('recipes', r.id, 'Recept je obrisan'); after?.(); }}>Obrisaćete recept <b>{r?.name}</b>.{n > 0 && ` Koristi se u ${plansN(n)}: obroci ostaju, ali bez linka na recept.`}</Confirm>;
}

export function RecipePage({ id }) {
  const { db, save } = useStore(); const stored = db.recipes.find((r) => r.id === id);
  const [r, setR] = useState(() => stored ?? { id, ...newRecipe() }); const [state, setState] = useState(stored ? 'saved' : 'new'); const [preview, setPreview] = useState(false); const [del, setDel] = useState(null); const [over, setOver] = useState(false);
  const latest = useRef(r); latest.current = r; const dirty = useRef(false); const file = useRef();
  const change = (x) => { dirty.current = true; setState('dirty'); setR((o) => ({ ...o, ...x })); };
  const clean = (c) => ({ ...c, name: c.name.trim() || 'Recept bez naziva', ingredients: c.ingredients.map((x) => x.trim()).filter(Boolean), steps: c.steps.split('\n').map((x) => x.trim()).filter(Boolean).join('\n') });
  const flush = () => { if (!dirty.current) return; dirty.current = false; save('recipes', clean(latest.current)); setState('saved'); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 700); return () => clearTimeout(t); }, [r]);
  useEffect(() => () => flush(), []);
  const uses = recipeUse(id, db); const client = (p) => db.clients.find((c) => c.id === p.clientId);
  const num = (k) => (e) => change({ [k]: e.target.value.replace(/\D/g, '').slice(0, 3) });
  const steps = r.steps ? r.steps.split('\n') : [];
  return (<>
    <Head back="recepti" title={stored ? 'Recept' : 'Novi recept'} crumbs={[['Recepti', 'recepti'], [r.name || 'Novi recept']]} action={<>
      <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 0.75, mr: 1, color: 'text.secondary', typography: 'body2' }}>{state === 'saved' && <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'success.main' }} />}{{ saved: 'Sačuvano', dirty: 'Čuvanje…', new: 'Čuva se automatski' }[state]}</Stack>
      <Button variant="outlined" startIcon={<Icon i="solar:eye-bold" />} onClick={() => setPreview(true)}>Kako vidi klijent</Button></>} />
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 320px' }, alignItems: 'start' }}>
      <Card>
        {r.img ? <Box sx={{ position: 'relative' }}><Box component="img" src={r.img} alt="" sx={{ width: 1, height: { xs: 200, sm: 300 }, objectFit: 'cover', display: 'block' }} /><Stack direction="row" sx={{ position: 'absolute', right: 16, bottom: 16, gap: 1 }}><Button size="small" variant="contained" color="inherit" onClick={() => file.current.click()} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>Promeni sliku</Button><Button size="small" variant="contained" color="inherit" onClick={() => change({ img: '' })} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>Ukloni</Button></Stack></Box>
          : <ButtonBase onClick={() => file.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); readImage(e.dataTransfer.files[0], (img) => change({ img })); }} sx={(t) => ({ width: 1, height: 160, gap: 1.5, color: 'text.secondary', borderBottom: '1px dashed', borderColor: over ? 'primary.main' : 'divider', bgcolor: over ? alpha(t.palette.primary.main, 0.08) : 'background.neutral', '&:hover': { color: 'primary.main' } })}><Icon i="ph:image-duotone" size={32} /><Box sx={{ textAlign: 'left' }}><Typography variant="subtitle2">Dodaj sliku</Typography><Typography variant="caption">Prevucite fotografiju ili kliknite. Nije obavezno.</Typography></Box></ButtonBase>}
        <input ref={file} type="file" accept="image/*" hidden aria-label="Slika recepta" onChange={(e) => { readImage(e.target.files[0], (img) => change({ img })); e.target.value = ''; }} />
        <Box sx={{ p: { xs: 2.5, sm: 4 } }}>
          <InputBase id="rc-name" multiline fullWidth autoFocus={!stored} placeholder="Naziv recepta" value={r.name} onChange={(e) => change({ name: e.target.value.replace(/\n/g, '') })} inputProps={{ 'aria-label': 'Naziv recepta' }} sx={{ typography: 'h3', p: 0 }} />
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>Obroci u planovima koji pomenu ovaj naziv sami dobijaju link na recept.</Typography>
          <Box sx={{ display: 'grid', gap: 2, mt: 3, gridTemplateColumns: { xs: '1fr 1fr', sm: '2fr 1fr 1fr' } }}>
            <TextField id="rc-cat" select label="Kategorija" value={r.cat} onChange={(e) => change({ cat: e.target.value })} sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }} slotProps={{ select: { renderValue: (c) => <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}><Icon i={RECIPE_CATS[c][0]} sx={{ color: RECIPE_CATS[c][1] + '.main' }} />{c}</Stack> } }}>{Object.entries(RECIPE_CATS).map(([c, [i, tone]]) => <MenuItem key={c} value={c}><Icon i={i} sx={{ color: tone + '.main' }} />{c}</MenuItem>)}</TextField>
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
