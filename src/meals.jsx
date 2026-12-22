// Planovi ishrane: biblioteka šablona, builder, dodela klijentu i prikaz za klijenta
import { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { alpha } from '@mui/material/styles';
import { Alert, Autocomplete, Box, Button, ButtonBase, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, IconButton, InputAdornment, InputBase, Menu, MenuItem, Stack, Switch, Tab, Tabs, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import { go, uid, useStore } from './store';
import { Confirm, Empty, Grid, Head, Icon, Info, Label, RowMenu, fmt, full, menuIcons, plural } from './ui';
import { DateField } from './people';
import { DAYS, MEALS } from './foods';
import { useLists } from './nutrition';
import { match } from './layout';
import { RECIPE_CATS, SLOTS, blankWeek, catOf, cell, current, diffRecipe, filled, libFor, newPlan, newRecipe, planRecipes, planWarnings, recipeOf, weekNow } from './meals-data';

const todayIdx = () => (dayjs().day() + 6) % 7;
const iso = () => dayjs().format('YYYY-MM-DD');
const clone = (x) => JSON.parse(JSON.stringify(x));
const slotIcon = (s) => (MEALS.find(([n]) => n === s) ?? MEALS[0])[1];
const weeksN = (n) => plural(n, 'nedelja', 'nedelje', 'nedelja');
const CHEF = 'ph:chef-hat-duotone';
const searchSlot = (label) => ({ htmlInput: { 'aria-label': label }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } });
export const Tile = ({ i, s = 48, tone = 'primary' }) => <Box sx={(t) => ({ width: s, height: s, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.1) })}><Icon i={i} size={s * 0.58} /></Box>;

export const RecipeTile = ({ r, s = 48 }) => { const [i, tone] = catOf(r); return r?.img ? <Box component="img" src={r.img} alt="" sx={{ width: s, height: s, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0, display: 'block' }} /> : <Tile i={i} tone={tone} s={s} />; };
export const RecipeMeta = ({ r, sx }) => <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', alignItems: 'center', color: 'text.secondary', typography: 'body2', ...sx }}>{r.cat && <Label color={catOf(r)[1]}>{r.cat}</Label>}{r.time ? <Stack direction="row" sx={{ gap: 0.5, alignItems: 'center' }}><Icon i="ph:timer-duotone" size={18} />{r.time} min</Stack> : null}{r.serves ? <Stack direction="row" sx={{ gap: 0.5, alignItems: 'center' }}><Icon i="ph:users-duotone" size={18} />{plural(+r.serves, 'porcija', 'porcije', 'porcija')}</Stack> : null}</Stack>;

export const DayPick = ({ day, setDay, mark }) => <Stack direction="row" role="group" aria-label="Dan u nedelji" sx={{ gap: 1, mb: 3, overflowX: 'auto', p: '2px' }}>{DAYS.map((d, i) => { const on = i === day; return <ButtonBase key={d} aria-pressed={on} aria-label={d} onClick={() => setDay(i)} sx={{ flex: '1 0 60px', py: 1.25, borderRadius: 1.5, flexDirection: 'column', bgcolor: on ? 'text.primary' : 'background.neutral', color: on ? 'background.paper' : 'text.primary' }}><Typography variant="subtitle2"><Box component="span" sx={{ display: { xs: 'inline', md: 'none' } }}>{d.slice(0, 3)}</Box><Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>{d}</Box></Typography><Box sx={{ fontSize: 13, opacity: 0.8, minHeight: 20 }}>{mark && i === todayIdx() ? 'danas' : ''}</Box></ButtonBase>; })}</Stack>;

// Tabela nedelje: obroci u redovima, dani u kolonama (kao papirni plan)
function WeekGrid({ slots, render, now }) {
  const head = { px: 1.5, py: 1.25, typography: 'subtitle2', borderBottom: 1, borderColor: 'divider' };
  return <Box sx={{ overflowX: 'auto' }}><Box role="table" sx={{ display: 'grid', gridTemplateColumns: '104px repeat(7, minmax(136px, 1fr))', minWidth: 1056 }}>
    <Box role="row" sx={{ display: 'contents' }}><Box sx={{ ...head, position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper' }} />{DAYS.map((d, i) => <Box key={d} role="columnheader" sx={{ ...head, color: now === i ? 'primary.main' : 'text.primary', borderLeft: '1px dashed', borderLeftColor: 'divider' }}>{d}{now === i && <Label color="primary" sx={{ ml: 1 }}>danas</Label>}</Box>)}</Box>
    {slots.map((s, r) => <Box key={s} role="row" sx={{ display: 'contents' }}>
      <Box role="rowheader" sx={{ p: 1.5, position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper', borderTop: r ? '1px dashed' : 0, borderColor: 'divider' }}><Icon i={slotIcon(s)} size={22} sx={{ color: 'primary.main', mb: 0.5 }} /><Typography variant="subtitle2" sx={{ lineHeight: 1.3 }}>{s}</Typography></Box>
      {DAYS.map((d, i) => <Box key={d} role="cell" sx={{ p: 1.5, minHeight: 96, borderTop: r ? '1px dashed' : 0, borderLeft: '1px dashed', borderColor: 'divider', bgcolor: (t) => (now === i ? alpha(t.palette.primary.main, 0.04) : 'transparent') }}>{render(s, i)}</Box>)}
    </Box>)}
  </Box></Box>;
}

export function RecipeView({ r, onClose }) {
  return <Dialog open={!!r} onClose={onClose} fullWidth maxWidth="sm">{r && <>
    <DialogTitle component="div" sx={{ display: 'flex', gap: 2, alignItems: 'center', pr: 1.5 }}>{!r.img && <RecipeTile r={r} s={44} />}<Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="h5" component="h2">{r.name || 'Recept bez naziva'}</Typography><RecipeMeta r={r} sx={{ mt: 0.5 }} /></Box><IconButton aria-label="Zatvori" onClick={onClose} sx={{ alignSelf: 'flex-start' }}><Icon i="solar:close-circle-bold" /></IconButton></DialogTitle>
    <DialogContent>{r.img && <Box component="img" src={r.img} alt="" sx={{ width: 1, height: 240, objectFit: 'cover', borderRadius: 2, mb: 3, display: 'block' }} />}{r.note && <Alert severity="info" icon={<Icon i="ph:info-duotone" size={22} />} sx={{ mb: 3, borderRadius: 1.5 }}>{r.note}</Alert>}
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>Sastojci</Typography>
      <Box component="ul" sx={{ m: 0, mt: 1, mb: 3, p: 0, listStyle: 'none', display: 'grid', gap: 1 }}>{r.ingredients.map((x, i) => <Stack key={i} component="li" direction="row" sx={{ gap: 1.25, alignItems: 'flex-start' }}><Icon i="solar:check-circle-bold" size={18} sx={{ color: 'primary.main', mt: '2px' }} /><Typography variant="body2">{x}</Typography></Stack>)}</Box>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>Priprema</Typography>
      <Stack component="ol" sx={{ m: 0, mt: 1, p: 0, listStyle: 'none', gap: 2, counterReset: 'k' }}>{r.steps.split('\n').filter((x) => x.trim()).map((x, i) => <Stack key={i} component="li" direction="row" sx={{ gap: 1.5 }}><Box sx={{ width: 26, height: 26, borderRadius: 26, flexShrink: 0, display: 'grid', placeItems: 'center', bgcolor: 'text.primary', color: 'background.paper', fontSize: 13, fontWeight: 700 }}>{i + 1}</Box><Typography variant="body2" sx={{ pt: '3px' }}>{x}</Typography></Stack>)}</Stack>
    </DialogContent></>}
  </Dialog>;
}

// Lista redova koja se uređuje na mestu: Enter dodaje novi red, Backspace u praznom redu ga briše
export function Rows({ items, onChange, placeholder, numbered, label, was }) {
  const refs = useRef([]); const [focus, setFocus] = useState(null);
  useEffect(() => { if (focus != null) { refs.current[focus]?.focus(); setFocus(null); } }, [focus]);
  const set = (i, x) => onChange(items.map((y, j) => (j === i ? x : y)));
  const rows = items.length ? items : [''];
  // Poređenje sa originalom: novi ili izmenjen red, šta je bilo na tom mestu i šta je uklonjeno
  const changed = (x, i) => was && x.trim() && !was.includes(x) ? (was[i] && !rows.includes(was[i]) ? `bilo: ${was[i]}` : 'dodato') : null;
  const shown = new Set(rows.map((x, i) => changed(x, i)).filter((t) => t?.startsWith('bilo: ')).map((t) => t.slice(6)));
  const gone = was ? was.filter((x) => x.trim() && !rows.includes(x) && !shown.has(x)) : [];
  return <Stack sx={{ gap: 0.5 }}>{rows.map((x, i) => <Stack key={i} direction="row" sx={{ gap: 1.5, alignItems: 'flex-start', py: 0.75, borderBottom: '1px dashed', borderColor: 'divider', '&:hover .del, &:focus-within .del': { opacity: 1 } }}>
    {numbered ? <Box sx={{ width: 26, height: 26, borderRadius: 26, flexShrink: 0, display: 'grid', placeItems: 'center', bgcolor: 'text.primary', color: 'background.paper', fontSize: 13, fontWeight: 700 }}>{i + 1}</Box> : <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'primary.main', mt: '4px' }} />}
    <Box sx={{ flexGrow: 1, minWidth: 0 }}><InputBase inputRef={(el) => { refs.current[i] = el; }} multiline fullWidth value={x} placeholder={placeholder} inputProps={{ 'aria-label': `${label} ${i + 1}` }} sx={{ p: 0, fontSize: 15, lineHeight: 1.6, ...(changed(x, i) && { color: 'warning.dark', fontWeight: 600 }) }}
      onChange={(e) => (items.length ? set(i, e.target.value.replace(/\n/g, '')) : onChange([e.target.value.replace(/\n/g, '')]))}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const a = [...rows]; a.splice(i + 1, 0, ''); onChange(a); setFocus(i + 1); } else if (e.key === 'Backspace' && !x && rows.length > 1) { e.preventDefault(); onChange(rows.filter((_, j) => j !== i)); setFocus(Math.max(0, i - 1)); } }} />{changed(x, i) && <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>{changed(x, i) === 'dodato' ? 'Dodato za klijenta' : changed(x, i).replace('bilo: ', 'Bilo: ')}</Typography>}</Box>
    {rows.length > 1 && <IconButton size="small" className="del" aria-label={`Ukloni: ${label} ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))} sx={{ opacity: 0, '@media (hover: none)': { opacity: 1 } }}><Icon i="solar:close-circle-bold" size={18} /></IconButton>}
  </Stack>)}
    {gone.length > 0 && <Typography variant="caption" sx={{ color: 'text.secondary', pt: 0.75 }}>Uklonjeno iz originala: {gone.join(', ')}</Typography>}
    <Button startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => { onChange([...rows, '']); setFocus(rows.length); }} sx={{ alignSelf: 'flex-start', ml: -1, mt: 0.5 }}>{numbered ? 'Dodaj korak' : 'Dodaj sastojak'}</Button></Stack>;
}

// Prilagođavanje recepta za jednog klijenta: original u biblioteci ostaje isti
function RecipeVariant({ orig, edits, client, onSave, onClose }) {
  const [v, setV] = useState(() => ({ ...orig, ...edits })); const d = diffRecipe(orig, v);
  const steps = v.steps ? v.steps.split('\n') : []; const clean = (x) => ({ ...x, name: x.name.trim() || orig.name, ingredients: x.ingredients.map((y) => y.trim()).filter(Boolean), steps: x.steps.split('\n').map((y) => y.trim()).filter(Boolean).join('\n') });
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

// Prikaz plana onako kako ga vidi klijent
export function MealPlanView({ plan, portal }) {
  const { db } = useStore(); const lib = useMemo(() => libFor(plan, db.recipes), [plan, db.recipes]); const recipes = useMemo(() => planRecipes(plan, lib), [plan, lib]);
  const now = weekNow(plan); const [w, setW] = useState(now); const [day, setDay] = useState(todayIdx); const [mode, setMode] = useState('day'); const [open, setOpen] = useState(null);
  const wk = Math.min(w, plan.weeks.length - 1); const meals = plan.slots.map((s) => [s, cell(plan, wk, day, s)]).filter(([, c]) => c.t.trim());
  const RecipeBtn = ({ c }) => { const r = recipeOf(c, lib); return r && <Button size="small" variant="soft" startIcon={<Icon i={CHEF} size={18} />} onClick={() => setOpen(r)} sx={{ mt: 1.25 }}>Recept: {r.name}</Button>; };
  return <>
    <Card sx={{ p: { xs: 2.5, sm: 3 }, mb: 3, display: 'flex', gap: 2.5, alignItems: 'center', flexWrap: 'wrap' }}>
      <Tile i="ph:bowl-food-duotone" s={64} />
      <Box sx={{ flex: '1 1 260px', minWidth: 0 }}><Typography variant="h5" component="h2">{plan.name || 'Plan ishrane'}</Typography>{plan.desc && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, maxWidth: 680 }}>{plan.desc}</Typography>}</Box>
      <Stack direction="row" sx={{ gap: 3 }}>{plan.start && <Info label="Počinje">{fmt(plan.start)}</Info>}<Info label="Trajanje">{plan.weeks.length > 1 ? weeksN(plan.weeks.length) : 'Nedelju dana, ponavlja se'}</Info></Stack>
    </Card>
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) 320px' }, alignItems: 'start' }}>
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" sx={{ mb: 2, gap: 2, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {plan.weeks.length > 1 ? <Tabs value={wk} onChange={(_, v) => setW(v)} variant="scrollable" sx={{ minHeight: 40 }}>{plan.weeks.map((_, i) => <Tab key={i} value={i} label={`${i + 1}. nedelja${portal && i === now ? ' (sada)' : ''}`} sx={{ minHeight: 40 }} />)}</Tabs> : <Typography variant="h6" component="h3">Jelovnik</Typography>}
          <ToggleButtonGroup size="small" exclusive value={mode} onChange={(_, v) => v && setMode(v)} aria-label="Prikaz jelovnika"><ToggleButton value="day" sx={{ px: 1.5, gap: 0.75 }}><Icon i="ph:list-checks-duotone" size={18} />Dan</ToggleButton><ToggleButton value="week" sx={{ px: 1.5, gap: 0.75 }}><Icon i="ph:table-duotone" size={18} />Nedelja</ToggleButton></ToggleButtonGroup>
        </Stack>
        {mode === 'day' ? <><DayPick day={day} setDay={setDay} mark={wk === now} />
          <Card>{meals.map(([s, c], i) => <Stack key={s} direction="row" sx={{ p: { xs: 2.5, sm: 3 }, gap: 2, borderTop: i ? '1px dashed' : 0, borderColor: 'divider' }}><Tile i={slotIcon(s)} /><Box sx={{ minWidth: 0 }}><Typography variant="body2" sx={{ color: 'text.secondary' }}>{s}</Typography><Typography variant="subtitle1" component="p" sx={{ whiteSpace: 'pre-wrap' }}>{c.t}</Typography><RecipeBtn c={c} /></Box></Stack>)}{!meals.length && <Empty icon="ph:bowl-food-duotone" title="Nema obroka za ovaj dan" />}</Card></>
          : <Card><WeekGrid slots={plan.slots} now={wk === now ? todayIdx() : -1} render={(s, d) => { const c = cell(plan, wk, d, s); const r = recipeOf(c, lib); return <><Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{c.t || '–'}</Typography>{r && <Chip size="small" icon={<Icon i={CHEF} size={16} />} label={r.name} onClick={() => setOpen(r)} sx={{ mt: 1, maxWidth: 1, height: 'auto', py: 0.5, '& .MuiChip-label': { whiteSpace: 'normal' } }} />}</>; }} /></Card>}
      </Box>
      <Stack sx={{ gap: 3 }}>
        {plan.daily.length > 0 && <Card sx={{ p: 3 }}><Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 2 }}><Icon i="ph:sun-horizon-duotone" size={28} sx={{ color: 'warning.main' }} /><Typography variant="h6" component="h3">Svaki dan</Typography></Stack>
          <Stack component="ul" sx={{ m: 0, p: 0, listStyle: 'none', gap: 1.75 }}>{plan.daily.map((c) => { const r = recipeOf(c, lib); return <Stack key={c.id} component="li" direction="row" sx={{ gap: 1.25 }}><Icon i="solar:check-circle-bold" size={20} sx={{ color: 'primary.main', mt: '1px' }} /><Box><Typography variant="body2">{c.t}</Typography>{r && <ButtonBase onClick={() => setOpen(r)} sx={{ mt: 0.5, typography: 'caption', fontWeight: 600, color: 'primary.main', gap: 0.5 }}><Icon i={CHEF} size={15} />Recept: {r.name}</ButtonBase>}</Box></Stack>; })}</Stack></Card>}
        {recipes.length > 0 && <Card sx={{ p: 1.5 }}><Typography variant="h6" component="h3" sx={{ p: 1.5, pb: 1 }}>Recepti</Typography>{recipes.map((r) => <ButtonBase key={r.id} onClick={() => setOpen(r)} sx={{ width: 1, p: 1.5, gap: 1.5, borderRadius: 1.5, justifyContent: 'flex-start', textAlign: 'left', '&:hover': { bgcolor: 'action.hover' } }}><RecipeTile r={r} s={40} /><Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="subtitle2">{r.name}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{[r.cat, r.time && `${r.time} min`].filter(Boolean).join(', ') || plural(r.ingredients.length, 'sastojak', 'sastojka', 'sastojaka')}</Typography></Box><Icon i="solar:alt-arrow-right-linear" sx={{ color: 'text.disabled' }} /></ButtonBase>)}</Card>}
      </Stack>
    </Box>
    <RecipeView r={open} onClose={() => setOpen(null)} />
  </>;
}

function Warnings({ warn, list, action }) {
  const [all, setAll] = useState(false); const shown = all ? warn : warn.slice(0, 3);
  return <Alert severity="warning" sx={{ mb: 3, borderRadius: 1.5 }} action={action}><Typography variant="subtitle2" sx={{ mb: 0.5 }}>Ne slaže se sa listom namirnica{list ? ` od ${fmt(list.date)}` : ''} ({warn.length})</Typography>{shown.map((x) => <Box key={x.n}><b>{x.n}</b>: {x.why}. U obroku: {x.where.join('; ')}.</Box>)}{warn.length > 3 && <ButtonBase onClick={() => setAll(!all)} sx={{ mt: 0.75, typography: 'body2', fontWeight: 600, textDecoration: 'underline' }}>{all ? 'Prikaži manje' : `Prikaži još ${warn.length - 3}`}</ButtonBase>}</Alert>;
}

function RecipeEdit({ recipe, onClose, onSaved }) {
  const { save } = useStore(); const [v, setV] = useState(() => ({ ...newRecipe(), ...recipe, ingredients: (recipe?.ingredients ?? []).join('\n') })); const [err, setErr] = useState(false);
  const submit = (e) => { e.preventDefault(); if (!v.name.trim()) return setErr(true); const id = recipe?.id ?? uid('rc'); save('recipes', { ...v, id, name: v.name.trim(), ingredients: v.ingredients.split('\n').map((x) => x.trim()).filter(Boolean) }, recipe?.id ? 'Recept je sačuvan' : 'Recept je dodat'); onSaved?.(id); onClose(); };
  const F = (k, label, p) => <TextField id={`rc-${k}`} label={label} value={v[k]} onChange={(e) => { setErr(false); setV({ ...v, [k]: e.target.value }); }} fullWidth {...p} />;
  return <Dialog open onClose={onClose} fullWidth maxWidth="sm"><form onSubmit={submit} noValidate><DialogTitle>{recipe?.id ? 'Izmena recepta' : 'Novi recept'}</DialogTitle>
    <DialogContent><Stack sx={{ gap: 2.5, pt: 1 }}>{F('name', 'Naziv', { autoFocus: true, error: err, helperText: err ? 'Unesite naziv' : 'Obroci koji pominju ovaj naziv sami dobijaju link na recept' })}<Stack direction="row" sx={{ gap: 2 }}>{F('cat', 'Kategorija', { select: true, children: Object.keys(RECIPE_CATS).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>) })}{F('time', 'Vreme', { sx: { width: 150, flexShrink: 0 }, slotProps: { htmlInput: { inputMode: 'numeric' }, input: { endAdornment: <InputAdornment position="end">min</InputAdornment> } } })}</Stack>{F('ingredients', 'Sastojci', { multiline: true, minRows: 4, helperText: 'Jedan sastojak u redu' })}{F('steps', 'Priprema', { multiline: true, minRows: 4, helperText: 'Svaki red je jedan korak' })}{F('note', 'Napomena', { placeholder: 'Na primer: uzimati 3 puta dnevno po 1 supenu kašiku' })}</Stack>
      {recipe?.id && <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 2 }}>Recept je u zajedničkoj biblioteci: izmena važi u svim planovima.</Typography>}</DialogContent>
    <DialogActions>{recipe?.id && <Button onClick={() => go('recept-' + recipe.id)} sx={{ mr: 'auto' }}>Otvori ceo recept</Button>}<Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">Sačuvaj</Button></DialogActions></form></Dialog>;
}

function RecipePick({ c, r, lib, onChange, onNew, onCustomize }) {
  const [a, setA] = useState(null); const pick = (x) => { setA(null); onChange({ r: x }); };
  return <>{r ? <Chip size="small" icon={<Icon i={CHEF} size={16} />} label={r.custom ? `${r.name} ✎` : r.name} onClick={(e) => setA(e.currentTarget)} sx={{ maxWidth: 1, height: 'auto', py: 0.5, '& .MuiChip-label': { whiteSpace: 'normal' } }} /> : <Button size="small" startIcon={<Icon i={CHEF} size={16} />} onClick={(e) => setA(e.currentTarget)} sx={{ color: 'text.secondary', px: 1, minWidth: 0, fontWeight: 500 }}>Recept</Button>}
    <Menu open={!!a} anchorEl={a} onClose={() => setA(null)} slotProps={{ paper: { sx: { maxHeight: 360, minWidth: 220 } } }}>
      {r && onCustomize && [<MenuItem key="cu" onClick={() => { setA(null); onCustomize(r); }}><Icon i="ph:note-pencil-duotone" />Prilagodi za klijenta</MenuItem>, <Divider key="cd" />]}<MenuItem selected={c.r === '-'} onClick={() => pick('-')}>Bez recepta</MenuItem>{c.r && c.r !== '-' && <MenuItem onClick={() => pick('')}>Prepoznaj iz teksta</MenuItem>}<Divider />
      {lib.map((x) => <MenuItem key={x.id} selected={r?.id === x.id} onClick={() => pick(x.id)}><Icon i={CHEF} />{x.name}{x.custom && <Label color="warning" sx={{ ml: 1 }}>Prilagođeno</Label>}</MenuItem>)}<Divider />
      <MenuItem onClick={() => { setA(null); onNew((id) => onChange({ r: id })); }}><Icon i="solar:add-circle-bold" />Novi recept</MenuItem>
    </Menu></>;
}

const tools = { opacity: 0, transition: 'opacity .15s', '@media (hover: none)': { opacity: 1 } };
function CellEdit({ c, lib, onChange, onNext, onNew, onCustomize, label }) {
  const r = recipeOf(c, lib);
  return <Stack sx={{ height: 1, position: 'relative', '&:hover .tools, &:focus-within .tools': { opacity: 1 } }}>
    <InputBase multiline fullWidth value={c.t} onChange={(e) => onChange({ t: e.target.value })} placeholder="Dodaj obrok" inputProps={{ 'aria-label': label }} sx={{ fontSize: 14, lineHeight: 1.5, p: 0, flexGrow: 1, alignItems: 'flex-start' }} />
    <Box className="tools" sx={{ ...tools, ...(r && { opacity: 1 }), mt: 1, ml: r ? 0 : -1, minWidth: 0 }}><RecipePick c={c} r={r} lib={lib} onChange={onChange} onNew={onNew} onCustomize={onCustomize} /></Box>
    {onNext && c.t.trim() && <Tooltip title="Kopiraj u sledeći dan"><IconButton size="small" aria-label={`Kopiraj u sledeći dan: ${label}`} onClick={onNext} className="tools" sx={{ ...tools, position: 'absolute', right: -10, bottom: -8, bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.paper' } }}><Icon i="ri:arrow-right-line" size={16} /></IconButton></Tooltip>}
  </Stack>;
}

// Dodela plana klijentu: plan se kopira, pa se kod klijenta može menjati bez uticaja na šablon
export function AssignDialog({ plan, client, onClose }) {
  const { db, save } = useStore(); const [tpl, setTpl] = useState(plan?.id ?? db.mealPlans[0]?.id ?? ''); const [who, setWho] = useState(client ?? null); const [start, setStart] = useState(iso); const [send, setSend] = useState(true); const [err, setErr] = useState('');
  const src = db.mealPlans.find((x) => x.id === tpl); const has = who && db.plans.some((p) => p.clientId === who.id);
  const submit = (e) => { e.preventDefault(); if (!who) return setErr('Izaberite klijenta'); if (!start) return setErr('Unesite datum početka');
    const id = uid('m'); const { id: _, updatedAt: __, ...body } = src ? clone(src) : newPlan(); save('plans', { ...body, id, clientId: who.id, source: src?.id ?? '', start, status: src && send ? 'published' : 'draft', updatedAt: iso() }, src ? (send ? `Plan je poslat: ${full(who)}` : 'Plan je dodeljen kao nacrt') : 'Prazan plan je napravljen');
    onClose(); go(src ? `klijent-${who.id}-ishrana` : 'ishrana-' + id); };
  return <Dialog open onClose={onClose} fullWidth maxWidth="xs"><form onSubmit={submit} noValidate><DialogTitle>Dodela plana ishrane</DialogTitle>
    <DialogContent><Stack sx={{ gap: 2.5, pt: 1 }}>
      {!plan && <TextField id="as-tpl" select label="Plan iz biblioteke" value={tpl} onChange={(e) => setTpl(e.target.value)}>{db.mealPlans.map((x) => <MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>)}<Divider /><MenuItem value="">Prazan plan, samo za ovog klijenta</MenuItem></TextField>}
      {!client && <Autocomplete id="as-client" options={db.clients} value={who} getOptionLabel={full} isOptionEqualToValue={(a, b) => a.id === b.id} onChange={(_, x) => { setErr(''); setWho(x); }} renderInput={(x) => <TextField {...x} label="Klijent" error={!who && !!err} />} />}
      <DateField label="Početak" value={start} onChange={(x) => { setErr(''); setStart(x); }} />
      {src && <FormControlLabel control={<Switch checked={send} onChange={(e) => setSend(e.target.checked)} />} label="Odmah pošalji klijentu" />}
      {has && <Typography variant="body2" sx={{ color: 'text.secondary' }}>Klijent već ima plan. Novi plan postaje trenutni, a prethodni ostaje u istoriji.</Typography>}
      {src && <Typography variant="body2" sx={{ color: 'text.secondary' }}>Klijent dobija svoju kopiju plana, koju možete prilagoditi samo njemu.</Typography>}
      {err && <Typography variant="body2" sx={{ color: 'error.main' }}>{err}</Typography>}</Stack></DialogContent>
    <DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit">{src ? (send ? 'Pošalji' : 'Dodeli') : 'Napravi'}</Button></DialogActions></form></Dialog>;
}

export function MealBuilder({ id }) {
  const { db, save } = useStore(); const table = db.plans.some((x) => x.id === id) ? 'plans' : 'mealPlans'; const stored = db[table].find((x) => x.id === id);
  const [p, setP] = useState(() => stored ?? { id, ...newPlan(), updatedAt: iso() }); const [state, setState] = useState(stored ? 'saved' : 'new');
  const [w, setW] = useState(0); const [edit, setEdit] = useState(null); const [preview, setPreview] = useState(false); const [assign, setAssign] = useState(false); const [delWeek, setDelWeek] = useState(null); const [variant, setVariant] = useState(null);
  const latest = useRef(p); latest.current = p; const dirty = useRef(false);
  const change = (f) => { dirty.current = true; setState('dirty'); setP((o) => ({ ...o, ...(typeof f === 'function' ? f(o) : f) })); };
  const flush = () => { if (!dirty.current) return; dirty.current = false; const c = latest.current; save(table, { ...c, name: c.name.trim() || 'Plan bez naziva', updatedAt: iso() }); setState('saved'); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 700); return () => clearTimeout(t); }, [p]);
  useEffect(() => () => flush(), []);

  const client = p.clientId && db.clients.find((c) => c.id === p.clientId); const lists = useLists(p.clientId ?? ''); const list = lists.find((l) => l.status === 'published') ?? lists[0];
  const warn = useMemo(() => (client ? planWarnings(p, list, client) : []), [p, list, client]);
  const lib = useMemo(() => libFor(p, db.recipes), [p, db.recipes]); const recipes = useMemo(() => planRecipes(p, lib), [p, lib]); const extra = lib.filter((r) => !recipes.includes(r));
  const customize = client ? (r) => setVariant(db.recipes.find((x) => x.id === r.id)) : undefined;
  const saveVariant = (rid, e) => change((o) => { const all = { ...(o.recipeEdits ?? {}) }; if (e) all[rid] = e; else delete all[rid]; return { recipeEdits: all }; });
  const wk = Math.min(w, p.weeks.length - 1);
  const setCell = (d, s, x) => change((o) => ({ weeks: o.weeks.map((week, i) => (i !== wk ? week : week.map((day, j) => (j !== d ? day : { ...day, [s]: { ...cell(o, wk, d, s), ...x } })))) }));
  const setDaily = (i, x) => change((o) => ({ daily: o.daily.map((c, j) => (j === i ? { ...c, ...x } : c)) }));
  const newRecipe = (then) => setEdit({ recipe: null, then: (rid) => { change((o) => ({ recipes: [...o.recipes, rid] })); then?.(rid); } });
  const back = client ? `klijent-${client.id}-ishrana` : 'ishrana';
  const crumbs = client ? [['Klijenti', 'klijenti'], [full(client), back], ['Plan ishrane']] : [['Planovi ishrane', 'ishrana'], [p.name || 'Novi plan']];
  const used = (rid) => !p.recipes.includes(rid);
  return (<>
    <Head back={back} title={client ? 'Plan ishrane klijenta' : stored ? 'Izmena plana' : 'Novi plan ishrane'} crumbs={crumbs} action={<>
      <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 0.75, mr: 1, color: 'text.secondary', typography: 'body2' }}>{state === 'saved' && <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'success.main' }} />}{{ saved: 'Sačuvano', dirty: 'Čuvanje…', new: 'Čuva se automatski' }[state]}</Stack>
      <Button variant="outlined" startIcon={<Icon i="solar:eye-bold" />} onClick={() => setPreview(true)}>Kako vidi klijent</Button>
      {client ? <Button variant={p.status === 'published' ? 'outlined' : 'contained'} onClick={() => change({ status: p.status === 'published' ? 'draft' : 'published' })}>{p.status === 'published' ? 'Vrati u nacrt' : 'Pošalji klijentu'}</Button>
        : <Button variant="contained" startIcon={<Icon i="ph:paper-plane-tilt-duotone" />} onClick={() => { dirty.current = true; flush(); setAssign(true); }}>Dodeli klijentu</Button>}</>} />

    <Card sx={{ p: { xs: 2.5, sm: 4 }, mb: 3 }}>
      <InputBase id="mp-name" multiline fullWidth placeholder="Naziv plana" value={p.name} onChange={(e) => change({ name: e.target.value.replace(/\n/g, '') })} inputProps={{ 'aria-label': 'Naziv plana' }} sx={{ typography: 'h3', p: 0 }} />
      <InputBase id="mp-desc" multiline fullWidth placeholder="Kratka poruka za klijenta: cilj plana, kako se koristi…" value={p.desc} onChange={(e) => change({ desc: e.target.value })} inputProps={{ 'aria-label': 'Opis plana' }} sx={{ mt: 1, color: 'text.secondary' }} />
      <Divider sx={{ my: 3, borderStyle: 'dashed' }} />
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 3, alignItems: { md: 'center' } }}>
        <Box sx={{ flexGrow: 1 }}><Typography variant="subtitle2" sx={{ mb: 1 }}>Obroci u planu</Typography><Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>{SLOTS.map((s) => { const on = p.slots.includes(s); return <Chip key={s} label={s} icon={<Icon i={slotIcon(s)} size={18} />} color={on ? 'primary' : 'default'} variant={on ? 'filled' : 'outlined'} aria-pressed={on} onClick={() => (!on || p.slots.length > 1) && change({ slots: SLOTS.filter((x) => (x === s ? !on : p.slots.includes(x))) })} />; })}</Stack></Box>
        {client && <Box sx={{ width: { md: 220 } }}><DateField label="Početak" value={p.start} onChange={(x) => change({ start: x })} /></Box>}
        {client && <Label color={p.status === 'published' ? 'success' : 'default'} sx={{ alignSelf: { md: 'center' } }}>{p.status === 'published' ? 'Klijent vidi' : 'Nacrt'}</Label>}
      </Stack>
    </Card>

    {warn.length > 0 && <Warnings warn={warn} list={list} />}

    <Card sx={{ mb: 3 }}>
      <Stack direction="row" sx={{ px: { xs: 2, sm: 3 }, pt: 2, gap: 1, alignItems: 'center', borderBottom: 1, borderColor: 'divider', flexWrap: 'wrap' }}>
        <Typography variant="h6" component="h2" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>Jelovnik</Typography>
        <Tabs value={wk} onChange={(_, v) => setW(v)} variant="scrollable" sx={{ flexGrow: 1, minWidth: 0 }}>{p.weeks.map((_, i) => <Tab key={i} value={i} label={`${i + 1}. nedelja`} />)}</Tabs>
        <Button size="small" startIcon={<Icon i="solar:add-circle-bold" size={18} />} onClick={() => { change((o) => ({ weeks: [...o.weeks, blankWeek()] })); setW(p.weeks.length); }}>Nedelja</Button>
        <RowMenu label="Opcije nedelje" items={[['Kopiraj kao novu nedelju', menuIcons.copy, () => { change((o) => ({ weeks: [...o.weeks, clone(o.weeks[wk])] })); setW(p.weeks.length); }], p.weeks.length > 1 && ['Obriši nedelju', menuIcons.del, () => setDelWeek(wk), true]]} />
      </Stack>
      <WeekGrid slots={p.slots} render={(s, d) => <CellEdit c={cell(p, wk, d, s)} lib={lib} onCustomize={customize} label={`${DAYS[d]}, ${s}`} onChange={(x) => setCell(d, s, x)} onNext={d < 6 ? () => setCell(d + 1, s, cell(p, wk, d, s)) : null} onNew={newRecipe} />} />
      <Typography variant="body2" sx={{ color: 'text.secondary', px: 3, py: 2, borderTop: 1, borderColor: 'divider' }}>Kada obrok pomene naziv recepta iz biblioteke, recept se sam povezuje. Strelicom kopirate obrok u sledeći dan.</Typography>
    </Card>

    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(2, minmax(0,1fr))' }, alignItems: 'start' }}>
      <Card sx={{ p: 3 }}><Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 0.5 }}><Icon i="ph:sun-horizon-duotone" size={26} sx={{ color: 'warning.main' }} /><Typography variant="h6" component="h2">Svaki dan</Typography></Stack><Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>Navike i pravila koja važe svakog dana, na primer napitak pre doručka ili vreme večere.</Typography>
        <Stack sx={{ gap: 1.5 }}>{p.daily.map((c, i) => <Stack key={c.id} direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}><Box sx={{ flexGrow: 1, minWidth: 0 }}><TextField id={`daily-${c.id}`} size="small" fullWidth multiline value={c.t} onChange={(e) => setDaily(i, { t: e.target.value })} slotProps={{ htmlInput: { 'aria-label': `Pravilo ${i + 1}` } }} /><Box sx={{ mt: 0.5 }}><RecipePick c={c} r={recipeOf(c, lib)} lib={lib} onChange={(x) => setDaily(i, x)} onNew={newRecipe} onCustomize={customize} /></Box></Box><IconButton aria-label={`Ukloni pravilo ${i + 1}`} onClick={() => change((o) => ({ daily: o.daily.filter((x) => x.id !== c.id) }))}><Icon i="solar:trash-bin-trash-bold" size={18} /></IconButton></Stack>)}</Stack>
        <Button startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => change((o) => ({ daily: [...o.daily, { id: uid('d'), t: '', r: '' }] }))} sx={{ mt: 1.5, ml: -1 }}>Dodaj pravilo</Button></Card>

      <Card sx={{ p: 3 }}><Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 0.5 }}><Icon i={CHEF} size={26} sx={{ color: 'primary.main' }} /><Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>Recepti</Typography><Button size="small" variant="soft" startIcon={<Icon i="solar:add-circle-bold" size={18} />} onClick={() => newRecipe()}>Novi</Button></Stack><Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>{client ? 'Kliknite na recept da ga prilagodite samo za ovog klijenta. Original u biblioteci ostaje isti.' : 'Recepti iz jelovnika se dodaju sami. Ovde dodajte i one koje klijent koristi uz plan.'}</Typography>
        {recipes.map((r) => <Stack key={r.id} direction="row" sx={{ py: 1, gap: 1.5, alignItems: 'center', borderTop: '1px dashed', borderColor: 'divider' }}><RecipeTile r={r} s={36} /><ButtonBase onClick={() => (customize ? customize(r) : setEdit({ recipe: db.recipes.find((x) => x.id === r.id) }))} sx={{ flexGrow: 1, justifyContent: 'flex-start', textAlign: 'left', borderRadius: 1, minWidth: 0 }}><Box sx={{ minWidth: 0 }}><Typography variant="subtitle2">{r.name}{r.custom && <Label color="warning" sx={{ ml: 1 }}>Prilagođeno</Label>}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{used(r.id) ? 'Iz jelovnika' : 'Dodat ručno'}, {plural(r.ingredients.length, 'sastojak', 'sastojka', 'sastojaka')}</Typography></Box></ButtonBase>{!used(r.id) && <IconButton size="small" aria-label={`Ukloni ${r.name} iz plana`} onClick={() => change((o) => ({ recipes: o.recipes.filter((x) => x !== r.id) }))}><Icon i="solar:close-circle-bold" size={18} /></IconButton>}</Stack>)}
        {extra.length > 0 && <Autocomplete id="mp-add-recipe" size="small" options={extra} value={null} getOptionLabel={(o) => o.name} onChange={(_, x) => x && change((o) => ({ recipes: [...o.recipes, x.id] }))} renderInput={(x) => <TextField {...x} placeholder="Dodaj iz biblioteke" />} sx={{ mt: 1.5 }} blurOnSelect />}</Card>
    </Box>

    {edit && <RecipeEdit recipe={edit.recipe} onClose={() => setEdit(null)} onSaved={edit.then} />}
    {variant && <RecipeVariant orig={variant} edits={p.recipeEdits?.[variant.id]} client={client} onSave={(e) => saveVariant(variant.id, e)} onClose={() => setVariant(null)} />}
    {assign && <AssignDialog plan={latest.current} onClose={() => setAssign(false)} />}
    <Confirm open={delWeek !== null} title="Brisanje nedelje" onClose={() => setDelWeek(null)} onOk={() => { change((o) => ({ weeks: o.weeks.filter((_, i) => i !== delWeek) })); setW(Math.max(0, delWeek - 1)); }}>Obrisaćete {delWeek + 1}. nedelju sa svim obrocima.</Confirm>
    <Dialog open={preview} onClose={() => setPreview(false)} fullWidth maxWidth="lg"><DialogTitle component="div" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>Kako vidi klijent<IconButton aria-label="Zatvori" onClick={() => setPreview(false)}><Icon i="solar:close-circle-bold" /></IconButton></DialogTitle><DialogContent sx={{ bgcolor: 'background.default', pt: '24px !important' }}><MealPlanView plan={p} portal /></DialogContent></Dialog>
  </>);
}

// Biblioteka: šabloni planova i recepti koji se ponovo koriste
export function MealPlans() {
  const { db, save, remove } = useStore(); const [q, setQ] = useState(''); const [del, setDel] = useState(null); const [assign, setAssign] = useState(null);
  const count = (id) => new Set(db.plans.filter((p) => p.source === id).map((p) => p.clientId)).size;
  const list = db.mealPlans.filter((p) => match(p.name + ' ' + p.desc, q));
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => go('ishrana-' + uid('mp'))}>Novi plan</Button>;
  const menu = (p) => <RowMenu label={`Opcije za ${p.name}`} items={[['Izmeni', menuIcons.edit, () => go('ishrana-' + p.id)], ['Dodeli klijentu', 'ph:paper-plane-tilt-duotone', () => setAssign(p)], ['Napravi kopiju', menuIcons.copy, () => save('mealPlans', { ...clone(p), id: uid('mp'), name: p.name + ' (kopija)', updatedAt: iso() }, 'Kopija je napravljena')], ['Obriši', menuIcons.del, () => setDel(p), true]]} />;
  return (<>
    <Head title="Planovi ishrane" crumbs={[['Praksa'], ['Planovi ishrane']]} action={btn} />
    {db.mealPlans.length > 0 && <TextField id="mp-search" fullWidth placeholder="Pretraži planove" value={q} onChange={(e) => setQ(e.target.value)} slotProps={searchSlot('Pretraži planove')} sx={{ mb: 3, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: 1.5 } }} />}
    {list.length ? <Grid min={300} gap={3}>{list.map((p) => <Card key={p.id} onClick={() => go('ishrana-' + p.id)} sx={{ p: 3, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}><Tile i="ph:bowl-food-duotone" s={56} /><Box sx={{ mr: -1.5, mt: -1 }}>{menu(p)}</Box></Stack>
      <Typography variant="subtitle1">{p.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2, flexGrow: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.desc || 'Bez opisa'}</Typography>
      <Stack direction="row" sx={{ pt: 2, gap: 2, borderTop: '1px dashed', borderColor: 'divider', justifyContent: 'space-between' }}><Info label="Trajanje">{weeksN(p.weeks.length)}</Info><Info label="Obroka">{filled(p)}</Info><Info label="Klijenti">{count(p.id) || '0'}</Info></Stack>
    </Card>)}</Grid> : <Card><Empty icon="ph:bowl-food-duotone" title={db.mealPlans.length ? 'Nema rezultata' : 'Još nema planova ishrane'} text={db.mealPlans.length ? 'Promenite pretragu.' : 'Napravite plan jednom, pa ga dodeljujte klijentima i prilagodite svakom.'} action={!db.mealPlans.length && btn} /></Card>}

    {assign && <AssignDialog plan={assign} onClose={() => setAssign(null)} />}
    <Confirm open={!!del} title="Brisanje plana" onClose={() => setDel(null)} onOk={() => remove('mealPlans', del.id, 'Plan je obrisan')}>Obrisaćete plan <b>{del?.name}</b> iz biblioteke.{del && count(del.id) > 0 && ` Klijenti koji ga već imaju zadržavaju svoju kopiju.`}</Confirm>
  </>);
}

// Kartica „Ishrana“ na profilu klijenta
export function ClientMeals({ client }) {
  const { db, save, remove } = useStore(); const plans = current(db.plans, client.id); const [id, setId] = useState(null); const [assign, setAssign] = useState(false); const [del, setDel] = useState(null);
  const p = plans.find((x) => x.id === id) ?? plans[0]; const lists = useLists(client.id); const list = lists.find((l) => l.status === 'published') ?? lists[0];
  const warn = useMemo(() => (p ? planWarnings(p, list, client) : []), [p, list, client]);
  const add = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setAssign(true)}>Dodeli plan</Button>;
  const dialogs = <>{assign && <AssignDialog client={client} onClose={() => setAssign(false)} />}<Confirm open={!!del} title="Brisanje plana" onClose={() => setDel(null)} onOk={() => { remove('plans', del.id, 'Plan je obrisan'); setId(null); }}>Obrisaćete plan <b>{del?.name}</b> za ovog klijenta.</Confirm></>;
  if (!p) return <><Card><Empty icon="ph:bowl-food-duotone" title="Još nema plana ishrane" text="Izaberite plan iz biblioteke ili napravite prazan plan samo za ovog klijenta." action={add} /></Card>{dialogs}</>;
  const pub = p.status === 'published';
  return (<>
    <Stack direction="row" sx={{ gap: 1.5, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
      {plans.length > 1 && <TextField id="plan-version" select size="small" label="Plan" value={p.id} onChange={(e) => setId(e.target.value)} sx={{ minWidth: 220 }}>{plans.map((x, j) => <MenuItem key={x.id} value={x.id}>{x.name}, od {fmt(x.start)}{j === 0 ? ' (trenutni)' : ''}</MenuItem>)}</TextField>}
      <Label color={pub ? 'success' : 'default'}>{pub ? 'Klijent vidi' : 'Nacrt'}</Label><Box sx={{ flexGrow: 1 }} />
      <Button variant="outlined" startIcon={<Icon i="solar:pen-bold" size={18} />} onClick={() => go('ishrana-' + p.id)}>Izmeni</Button>
      <Button variant={pub ? 'outlined' : 'contained'} onClick={() => save('plans', { id: p.id, status: pub ? 'draft' : 'published' }, pub ? 'Klijent više ne vidi plan' : 'Plan je poslat klijentu')}>{pub ? 'Vrati u nacrt' : 'Pošalji klijentu'}</Button>
      <RowMenu items={[['Dodeli drugi plan', 'ph:paper-plane-tilt-duotone', () => setAssign(true)], ['Sačuvaj u biblioteku', menuIcons.copy, () => { const { clientId, start, status, source, recipeEdits, ...body } = clone(p); save('mealPlans', { ...body, id: uid('mp'), updatedAt: iso() }, 'Plan je sačuvan u biblioteku'); }], ['Obriši', menuIcons.del, () => setDel(p), true]]} />
    </Stack>
    {warn.length > 0 && <Warnings warn={warn} list={list} action={<Button size="small" variant="soft" onClick={() => go('ishrana-' + p.id)}>Izmeni</Button>} />}
    <MealPlanView key={p.id} plan={p} />
    {dialogs}
  </>);
}
