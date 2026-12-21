// Prirodni proizvodi: katalog (admin) i „Moj dom“ (klijent)
import { useRef, useState } from 'react';
import { alpha } from '@mui/material/styles';
import { Alert, Autocomplete, Box, Button, ButtonBase, Card, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, InputAdornment, LinearProgress, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { uid, useStore } from './store';
import { Confirm, Empty, Grid, Head, Icon, Info, Label, RowMenu, menuIcons, plural } from './ui';
import { fold } from './foods';
import { GCATS, SHAPES, TAGS, goodAllergy } from './goods-data';
import { useCurrentPlan } from './plan';

// Crtež ambalaže dok nema prave fotografije
const ART = {
  pump: ['M34 40h32a8 8 0 0 1 8 8v46a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V48a8 8 0 0 1 8-8z', 'M42 30h16v10H42zM48 18h4v12h-4zM36 12h18a4 4 0 0 1 4 4v3H44v4h-8z', [33, 58, 34, 26]],
  bottle: ['M36 34h28c8 5 12 13 12 22v38a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V56c0-9 4-17 12-22z', 'M39 16h22a3 3 0 0 1 3 3v15H36V19a3 3 0 0 1 3-3z', [31, 58, 38, 28]],
  spray: ['M38 42h24l8 16v36a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V58z', 'M42 30h16v12H42zM30 12h30a8 8 0 0 1 8 8v10H46l-4 12-5-2 3-12-10-4z', [36, 64, 28, 24]],
  bar: ['M22 52h56a12 12 0 0 1 12 12v14a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12V64a12 12 0 0 1 12-12z', 'M26 38a6 6 0 1 1 0 .1zM44 28a8 8 0 1 1 0 .1zM66 36a5 5 0 1 1 0 .1z', [26, 63, 48, 16]],
  box: ['M22 30h56v64a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6z', 'M28 16h44l6 14H22z', [30, 48, 40, 30]],
  jar: ['M22 48h56v40a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z', 'M20 32h60a3 3 0 0 1 3 3v13H17V35a3 3 0 0 1 3-3z', [30, 60, 40, 24]],
};
export function Pack({ g, h = 150, r = 0 }) {
  const tone = GCATS[g.cat]?.[1] ?? 'primary'; const [body, cap, [x, y, w, hh]] = ART[g.shape] ?? ART.bottle;
  if (g.image) return <Box component="img" src={g.image} alt={g.name} sx={{ width: 1, height: h, objectFit: 'cover', display: 'block', borderRadius: r }} />;
  return <Box aria-hidden sx={(t) => ({ height: h, borderRadius: r, bgcolor: alpha(t.palette[tone].main, 0.14), display: 'grid', placeItems: 'center', '& .b': { fill: t.palette[tone].main }, '& .c': { fill: t.palette[tone][t.palette.mode === 'dark' ? 'light' : 'darker'] }, '& .l': { fill: '#fff' }, '& .s': { stroke: t.palette[tone].main } })}><svg viewBox="0 0 100 104" height={h * 0.78}><path className="c" d={cap} /><path className="b" d={body} /><rect className="l" x={x} y={y} width={w} height={hh} rx="3" /><path className="s" d={`M${x + w / 2 - 6} ${y + hh / 2 + 4}c0-7 4-10 12-10 0 7-4 10-12 10z`} fill="none" strokeWidth="2" /></svg></Box>;
}
const Partner = () => <Label color="secondary"><Icon i="ph:handshake-duotone" size={15} />Saradnja</Label>;
const PARTNER_NOTE = 'Nutricionista sarađuje sa ovim proizvođačem. Niste obavezni da kupite baš ovaj proizvod, važan je sastav.';

function GoodCard({ g, onClick, menu, allergy, used }) {
  return <Card sx={{ display: 'flex', flexDirection: 'column' }}><ButtonBase onClick={onClick} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', textAlign: 'left', flexGrow: 1, justifyContent: 'flex-start' }}><Pack g={g} h={170} />
    <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flexGrow: 1 }}><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.35, pr: menu ? 3 : 0 }}>{g.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{g.brand}</Typography>
      {g.replaces && <Stack direction="row" sx={{ gap: 0.75, mt: 1.5, alignItems: 'center', typography: 'body2' }}><Icon i="ph:arrows-left-right-duotone" size={18} sx={{ color: 'primary.main' }} />Umesto: {g.replaces.toLowerCase()}</Stack>}
      <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap', mt: 'auto', pt: 2 }}>{allergy && <Label color="error"><Icon i="solar:danger-triangle-bold" size={15} />Alergija</Label>}{used && <Label color="success"><Icon i="solar:check-circle-bold" size={15} />Koristim</Label>}{g.partner && <Partner />}{g.tags.slice(0, 2).map((x) => <Label key={x}>{x}</Label>)}</Stack></Box></ButtonBase>
    {menu && <Box sx={{ position: 'absolute', right: 6, top: 178 }}>{menu}</Box>}</Card>;
}

function Catalog({ goods, card, children }) {
  const [cat, setCat] = useState(''); const [q, setQ] = useState(''); const list = goods.filter((g) => (!cat || g.cat === cat) && fold([g.name, g.brand, g.replaces, g.ingredients, ...g.tags].join(' ')).includes(fold(q)));
  return <>
    <Stack direction="row" role="group" aria-label="Kategorije" sx={{ gap: 1, mb: 3, flexWrap: 'wrap' }}>{['', ...Object.keys(GCATS)].map((c) => { const on = c === cat; return <ButtonBase key={c} aria-pressed={on} onClick={() => setCat(c)} sx={{ height: 44, px: 1.75, gap: 1, borderRadius: 1.5, typography: 'subtitle2', bgcolor: on ? 'text.primary' : 'background.neutral', color: on ? 'background.paper' : 'text.primary' }}>{c && <Icon i={GCATS[c][0]} size={22} />}{c || 'Sve'}</ButtonBase>; })}</Stack>
    <TextField id="goods-search" fullWidth placeholder="Pretraži po nazivu, sastavu ili onome što menjate" value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 3 }} slotProps={{ htmlInput: { 'aria-label': 'Pretraži proizvode' }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} />
    {list.length ? <Grid min={230} gap={3}>{list.map(card)}</Grid> : goods.length ? <Card><Empty icon="ph:storefront-duotone" title="Nema rezultata" text="Promenite pretragu ili kategoriju." /></Card> : children}</>;
}

const Details = ({ g, allergy }) => <Stack sx={{ gap: 2.5 }}>
  {allergy && <Alert severity="error" sx={{ borderRadius: 1.5 }}>U sastavu ima nešto iz grupe na koju postoji alergija: {allergy.toLowerCase()}. Nemojte koristiti bez dogovora sa nutricionistom.</Alert>}
  {g.warn && <Alert severity="warning" sx={{ borderRadius: 1.5 }}>{g.warn}</Alert>}
  {g.desc && <Typography>{g.desc}</Typography>}
  <Grid min={200}><Info label="Umesto čega">{g.replaces}</Info><Info label="Gde se kupuje">{g.where}</Info></Grid><Info label="Sastav">{g.ingredients}</Info>
  {g.tags.length > 0 && <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>{g.tags.map((x) => <Label key={x}>{x}</Label>)}</Stack>}
  {g.partner && <Box><Partner /><Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>{PARTNER_NOTE}</Typography></Box>}</Stack>;

function GoodDialog({ good, onClose }) {
  const { save } = useStore(); const [v, setV] = useState({ name: '', brand: '', cat: 'Lična nega', shape: 'pump', replaces: '', desc: '', ingredients: '', tags: [], where: '', warn: '', partner: false, image: '', ...good }); const [err, setErr] = useState({}); const file = useRef();
  const set = (p) => { setErr({}); setV((o) => ({ ...o, ...p })); }; const f = (k, label, p) => <TextField id={'g-' + k} label={label} value={v[k]} onChange={(e) => set({ [k]: e.target.value })} error={!!err[k]} helperText={err[k]} fullWidth {...p} />;
  const image = (x) => { if (!x?.type.startsWith('image/')) return; const im = new Image(); im.onload = () => { const s = Math.min(1, 560 / im.width); const c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); set({ image: c.toDataURL('image/webp', 0.75) }); URL.revokeObjectURL(im.src); }; im.src = URL.createObjectURL(x); };
  const submit = (e) => { e.preventDefault(); const er = {}; if (!v.name.trim()) er.name = 'Unesite naziv'; if (!v.ingredients.trim()) er.ingredients = 'Potreban za proveru alergija'; if (Object.keys(er).length) return setErr(er); save('goods', { ...v, name: v.name.trim(), id: good.id ?? uid('g') }, good.id ? 'Proizvod je sačuvan' : 'Proizvod je dodat'); onClose(); };
  return <Dialog open onClose={onClose} fullWidth maxWidth="md"><form onSubmit={submit} noValidate style={{ display: 'contents' }}><DialogTitle>{good.id ? 'Izmena proizvoda' : 'Novi proizvod'}</DialogTitle><DialogContent><Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: '220px minmax(0,1fr)' }, pt: 1 }}>
    <Stack sx={{ gap: 1.5 }}><Pack g={v} h={220} r={1.5} /><Button variant="outlined" startIcon={<Icon i="ri:image-line" />} onClick={() => file.current.click()}>{v.image ? 'Promeni sliku' : 'Dodaj sliku'}</Button>{v.image ? <Button onClick={() => set({ image: '' })}>Ukloni sliku</Button> : f('shape', 'Crtež dok nema slike', { select: true, children: Object.entries(SHAPES).map(([k, t]) => <MenuItem key={k} value={k}>{t}</MenuItem>) })}<input ref={file} type="file" accept="image/*" aria-label="Slika proizvoda" hidden onChange={(e) => { image(e.target.files[0]); e.target.value = ''; }} /></Stack>
    <Grid min={220} gap={2.5} sx={{ alignContent: 'start' }}>{f('name', 'Naziv')}{f('brand', 'Proizvođač')}{f('cat', 'Kategorija', { select: true, children: Object.keys(GCATS).map((k) => <MenuItem key={k} value={k}>{k}</MenuItem>) })}{f('replaces', 'Umesto čega')}
      {f('ingredients', 'Sastav', { multiline: true, minRows: 2, sx: { gridColumn: '1/-1' }, placeholder: 'Kao na deklaraciji, odvojeno zarezom' })}{f('desc', 'Opis i upotreba', { multiline: true, minRows: 2, sx: { gridColumn: '1/-1' } })}
      <Autocomplete id="g-tags" multiple freeSolo options={TAGS} value={v.tags} onChange={(_, x) => set({ tags: x })} renderInput={(p) => <TextField {...p} label="Oznake" helperText="Samo ono što piše na proizvodu" />} sx={{ gridColumn: '1/-1' }} />{f('where', 'Gde se kupuje')}{f('warn', 'Upozorenje')}
      <Box sx={{ gridColumn: '1/-1' }}><FormControlLabel control={<Switch checked={v.partner} onChange={(e) => set({ partner: e.target.checked })} />} label="Sarađujemo sa proizvođačem" /><Typography variant="body2" sx={{ color: 'text.secondary' }}>Klijent uz proizvod vidi oznaku „Saradnja“.</Typography></Box></Grid>
  </Box></DialogContent><DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">Sačuvaj</Button></DialogActions></form></Dialog>;
}

export function Goods() {
  const { db, remove } = useStore(); const [edit, setEdit] = useState(null); const [del, setDel] = useState(null); const n = (g) => db.checkups.filter((k) => k.items.some((x) => x.goodId === g.id)).length;
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj proizvod</Button>;
  return <><Head title="Prirodni proizvodi" crumbs={[['Praksa'], ['Lična nega i kuća']]} action={btn} />
    <Catalog goods={db.goods} card={(g) => <GoodCard key={g.id} g={g} onClick={() => setEdit(g)} menu={<RowMenu label={`Opcije za ${g.name}`} items={[['Izmeni', menuIcons.edit, () => setEdit(g)], ['Obriši', menuIcons.del, () => setDel(g), true]]} />} />}><Card><Empty icon="ph:storefront-duotone" title="Još nema proizvoda" text="Dodajte proizvode koje preporučujete klijentima." action={btn} /></Card></Catalog>
    {edit && <GoodDialog good={edit} onClose={() => setEdit(null)} />}<Confirm open={!!del} title="Brisanje proizvoda" onClose={() => setDel(null)} onOk={() => remove('goods', del.id, 'Proizvod je obrisan')}><b>{del?.name}</b> se uklanja iz kataloga{del && n(del) ? ` i sa ${plural(n(del), 'pregleda', 'pregleda', 'pregleda')} na kojima je preporučen` : ''}.</Confirm></>;
}

export function Home({ client }) {
  const { db, save } = useStore(); const [open, setOpen] = useState(null); const { items } = useCurrentPlan(client); const used = client.swapped ?? [];
  const toggle = (id) => save('clients', { id: client.id, swapped: used.includes(id) ? used.filter((x) => x !== id) : [...used, id] });
  const rec = items.filter((x) => x.kind === 'good').map((x) => ({ ...x, g: db.goods.find((g) => g.id === x.goodId) })); const done = rec.filter((x) => used.includes(x.goodId)).length;
  const sorted = [...db.goods].sort((a, b) => !!goodAllergy(a, client) - !!goodAllergy(b, client));
  return <><Head title="Moj dom" crumbs={[['Moj prostor'], ['Prirodni proizvodi']]} />
    {rec.length > 0 && <Card sx={{ p: 3, mb: 5 }}><Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 2, flexWrap: 'wrap' }}><Typography variant="h6" component="h2">Zamene koje vam je nutricionista preporučio</Typography><Typography variant="subtitle2">{done} od {rec.length}</Typography></Stack><LinearProgress variant="determinate" aria-label="Zamenjeno" value={done / rec.length * 100} sx={{ height: 8, borderRadius: 1, mt: 1.5, mb: 1 }} />
      {rec.map((x, i) => { const on = used.includes(x.goodId); const al = goodAllergy(x.g, client); return <Stack key={x.id} direction="row" sx={{ py: 1.5, gap: { xs: 1, sm: 2 }, alignItems: 'center', borderTop: i ? '1px dashed' : 0, borderColor: 'divider' }}><Checkbox checked={on} onChange={() => toggle(x.goodId)} slotProps={{ input: { 'aria-label': `Zamenjeno: ${x.g.name}` } }} /><Box sx={{ width: 64, flexShrink: 0 }}><Pack g={x.g} h={64} r={1.5} /></Box>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="body2" sx={{ color: 'text.secondary' }}>{x.g.replaces && `Umesto: ${x.g.replaces.toLowerCase()}`}</Typography><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.35 }}>{x.g.name}</Typography>{x.note && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{x.note}</Typography>}{x.g.warn && <Stack direction="row" sx={{ gap: 0.75, mt: 0.5, typography: 'body2' }}><Icon i="solar:danger-triangle-bold" size={18} sx={{ color: 'warning.main', mt: '2px' }} />{x.g.warn}</Stack>}{al && <Label color="error" sx={{ mt: 0.5 }}>Alergija: {al.toLowerCase()}</Label>}</Box><IconButton aria-label={`Detalji: ${x.g.name}`} onClick={() => setOpen(x.g)}><Icon i="solar:info-circle-bold" size={24} /></IconButton></Stack>; })}</Card>}
    <Typography variant="h5" component="h2">Svi proizvodi</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 3, maxWidth: 640 }}>Izbor sa manje mirisa i kraćim sastavom, za stvari koje koristite svaki dan. Potrošite prvo ono što već imate.</Typography>
    <Catalog goods={sorted} card={(g) => <GoodCard key={g.id} g={g} onClick={() => setOpen(g)} allergy={goodAllergy(g, client)} used={used.includes(g.id)} />}><Card><Empty icon="ph:storefront-duotone" title="Katalog je još prazan" /></Card></Catalog>
    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 4 }}>I prirodni sastojci mogu da izazovu alergiju. Novi proizvod za kožu prvo probajte na maloj površini.</Typography>
    <Dialog open={!!open} onClose={() => setOpen(null)} fullWidth maxWidth="sm">{open && <><Pack g={open} h={220} /><DialogTitle sx={{ pb: 2 }}>{open.name}<Typography variant="body2" sx={{ color: 'text.secondary' }}>{open.brand}</Typography></DialogTitle><DialogContent><Details g={open} allergy={goodAllergy(open, client)} /></DialogContent><DialogActions><Button variant="outlined" onClick={() => setOpen(null)}>Zatvori</Button>{(!goodAllergy(open, client) || used.includes(open.id)) && <Button variant="contained" onClick={() => { toggle(open.id); setOpen(null); }}>{used.includes(open.id) ? 'Više ne koristim' : 'Koristim ovo'}</Button>}</DialogActions></>}</Dialog></>;
}
