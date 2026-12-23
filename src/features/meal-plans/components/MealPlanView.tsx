import { useMemo, useState } from 'react';
import { Box, Button, ButtonBase, Card, Chip, Stack, Tab, Tabs, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { CHEF, libFor, planRecipes, recipeOf, RecipeTile, RecipeView } from '@/features/recipes';
import { todayIdx } from '@/shared/lib/date';
import { fmt, plural } from '@/shared/lib/format';
import { useStore } from '@/shared/store/store';
import { Empty, Icon, Info, Tile } from '@/shared/ui';
import { cell, slotIcon, weekNow, weeksN } from '../lib/plan';
import { DayPick } from './DayPick';
import { WeekGrid } from './WeekGrid';
import type { MealPlan } from '@/types';
import type { PlanRecipe } from '@/types';
import type { MealCell } from '@/types';

// Prikaz plana onako kako ga vidi klijent
export function MealPlanView({ plan, portal }: { plan: MealPlan; portal?: boolean }) {
  const { db } = useStore(); const lib = useMemo(() => libFor(plan, db.recipes), [plan, db.recipes]); const recipes = useMemo(() => planRecipes(plan, lib), [plan, lib]);
  const now = weekNow(plan); const [w, setW] = useState(now); const [day, setDay] = useState(todayIdx); const [mode, setMode] = useState('day'); const [open, setOpen] = useState<PlanRecipe | null>(null);
  const wk = Math.min(w, plan.weeks.length - 1); const meals = plan.slots.map((s) => [s, cell(plan, wk, day, s)] as const).filter(([, c]) => c.t.trim());
  const RecipeBtn = ({ c }: { c: MealCell }) => { const r = recipeOf(c, lib); return r && <Button size="small" variant="soft" startIcon={<Icon i={CHEF} size={18} />} onClick={() => setOpen(r)} sx={{ mt: 1.25 }}>Recept: {r.name}</Button>; };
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
