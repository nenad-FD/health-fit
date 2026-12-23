import { useEffect, useMemo, useRef, useState } from 'react';
import { Autocomplete, Box, Button, ButtonBase, Card, Chip, Dialog, DialogContent, DialogTitle, Divider, IconButton, InputBase, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useLists } from '@/features/nutrition';
import { CHEF, libFor, planRecipes, RecipeEdit, recipeOf, RecipeTile, RecipeVariant } from '@/features/recipes';
import { iso } from '@/shared/lib/date';
import { full, plural } from '@/shared/lib/format';
import { clone } from '@/shared/lib/object';
import { uid, useStore } from '@/shared/store/store';
import { Confirm, DateField, Head, Icon, Label, menuIcons, RowMenu } from '@/shared/ui';
import { DAYS, SLOTS } from '../constants';
import { blankWeek, cell, newPlan, planWarnings, slotIcon } from '../lib/plan';
import { AssignDialog } from './AssignDialog';
import { CellEdit } from './CellEdit';
import { MealPlanView } from './MealPlanView';
import { RecipePick } from './RecipePick';
import { Warnings } from './Warnings';
import { WeekGrid } from './WeekGrid';
import type { Recipe } from '@/types';
import type { DailyRule, MealCell, MealPlan, PlanRecipe, RecipeEdits } from '@/types';
import type { Crumb } from '@/shared/ui/Head';

export function MealBuilder({ id }: { id: string }) {
  const { db, save } = useStore(); const table = db.plans.some((x) => x.id === id) ? 'plans' : 'mealPlans'; const stored = db[table].find((x) => x.id === id);
  const [p, setP] = useState<MealPlan>(() => stored ?? { id, ...newPlan(), updatedAt: iso() }); const [state, setState] = useState<'saved' | 'dirty' | 'new'>(stored ? 'saved' : 'new');
  const [w, setW] = useState(0); const [edit, setEdit] = useState<{ recipe: Recipe | null; then?: (id: string) => void } | null>(null); const [preview, setPreview] = useState(false); const [assign, setAssign] = useState(false); const [delWeek, setDelWeek] = useState<number | null>(null); const [variant, setVariant] = useState<Recipe | null>(null);
  const latest = useRef(p); latest.current = p; const dirty = useRef(false);
  const change = (f: Partial<MealPlan> | ((o: MealPlan) => Partial<MealPlan>)) => { dirty.current = true; setState('dirty'); setP((o) => ({ ...o, ...(typeof f === 'function' ? f(o) : f) })); };
  const flush = () => { if (!dirty.current) return; dirty.current = false; const c = latest.current; save(table, { ...c, name: c.name.trim() || 'Plan bez naziva', updatedAt: iso() }); setState('saved'); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 700); return () => clearTimeout(t); }, [p]);
  useEffect(() => () => flush(), []);

  const client = p.clientId && db.clients.find((c) => c.id === p.clientId); const lists = useLists(p.clientId ?? ''); const list = lists.find((l) => l.status === 'published') ?? lists[0];
  const warn = useMemo(() => (client ? planWarnings(p, list, client) : []), [p, list, client]);
  const lib = useMemo(() => libFor(p, db.recipes), [p, db.recipes]); const recipes = useMemo(() => planRecipes(p, lib), [p, lib]); const extra = lib.filter((r) => !recipes.includes(r));
  const customize = client ? (r: PlanRecipe) => setVariant(db.recipes.find((x) => x.id === r.id) ?? null) : undefined;
  const saveVariant = (rid: string, e: RecipeEdits | null) => change((o) => { const all = { ...(o.recipeEdits ?? {}) }; if (e) all[rid] = e; else delete all[rid]; return { recipeEdits: all }; });
  const wk = Math.min(w, p.weeks.length - 1);
  const setCell = (d: number, s: string, x: Partial<MealCell>) => change((o) => ({ weeks: o.weeks.map((week, i) => (i !== wk ? week : week.map((day, j) => (j !== d ? day : { ...day, [s]: { ...cell(o, wk, d, s), ...x } })))) }));
  const setDaily = (i: number, x: Partial<DailyRule>) => change((o) => ({ daily: o.daily.map((c, j) => (j === i ? { ...c, ...x } : c)) }));
  const newRecipe = (then?: (id: string) => void) => setEdit({ recipe: null, then: (rid: string) => { change((o) => ({ recipes: [...o.recipes, rid] })); then?.(rid); } });
  const back = client ? `klijent-${client.id}-ishrana` : 'ishrana';
  const crumbs: Crumb[] = client ? [['Klijenti', 'klijenti'], [full(client), back], ['Plan ishrane']] : [['Planovi ishrane', 'ishrana'], [p.name || 'Novi plan']];
  const used = (rid: string) => !p.recipes.includes(rid);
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
        {recipes.map((r) => <Stack key={r.id} direction="row" sx={{ py: 1, gap: 1.5, alignItems: 'center', borderTop: '1px dashed', borderColor: 'divider' }}><RecipeTile r={r} s={36} /><ButtonBase onClick={() => (customize ? customize(r) : setEdit({ recipe: db.recipes.find((x) => x.id === r.id) ?? null }))} sx={{ flexGrow: 1, justifyContent: 'flex-start', textAlign: 'left', borderRadius: 1, minWidth: 0 }}><Box sx={{ minWidth: 0 }}><Typography variant="subtitle2">{r.name}{r.custom && <Label color="warning" sx={{ ml: 1 }}>Prilagođeno</Label>}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{used(r.id) ? 'Iz jelovnika' : 'Dodat ručno'}, {plural(r.ingredients.length, 'sastojak', 'sastojka', 'sastojaka')}</Typography></Box></ButtonBase>{!used(r.id) && <IconButton size="small" aria-label={`Ukloni ${r.name} iz plana`} onClick={() => change((o) => ({ recipes: o.recipes.filter((x) => x !== r.id) }))}><Icon i="solar:close-circle-bold" size={18} /></IconButton>}</Stack>)}
        {extra.length > 0 && <Autocomplete id="mp-add-recipe" size="small" options={extra} value={null} getOptionLabel={(o) => o.name} onChange={(_, x) => x && change((o) => ({ recipes: [...o.recipes, x.id] }))} renderInput={(x) => <TextField {...x} placeholder="Dodaj iz biblioteke" />} sx={{ mt: 1.5 }} blurOnSelect />}</Card>
    </Box>

    {edit && <RecipeEdit recipe={edit.recipe} onClose={() => setEdit(null)} onSaved={edit.then} />}
    {variant && <RecipeVariant orig={variant} edits={p.recipeEdits?.[variant.id]} client={client} onSave={(e) => saveVariant(variant.id, e)} onClose={() => setVariant(null)} />}
    {assign && <AssignDialog plan={latest.current} onClose={() => setAssign(false)} />}
    <Confirm open={delWeek !== null} title="Brisanje nedelje" onClose={() => setDelWeek(null)} onOk={() => { change((o) => ({ weeks: o.weeks.filter((_, i) => i !== delWeek) })); setW(Math.max(0, delWeek! - 1)); }}>Obrisaćete {delWeek! + 1}. nedelju sa svim obrocima.</Confirm>
    <Dialog open={preview} onClose={() => setPreview(false)} fullWidth maxWidth="lg"><DialogTitle component="div" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>Kako vidi klijent<IconButton aria-label="Zatvori" onClick={() => setPreview(false)}><Icon i="solar:close-circle-bold" /></IconButton></DialogTitle><DialogContent sx={{ bgcolor: 'background.default', pt: '24px !important' }}><MealPlanView plan={p} portal /></DialogContent></Dialog>
  </>);
}
