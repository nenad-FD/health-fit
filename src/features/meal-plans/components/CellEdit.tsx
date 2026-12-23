import { Box, IconButton, InputBase, Stack, Tooltip } from '@mui/material';
import { recipeOf } from '@/features/recipes';
import { Icon } from '@/shared/ui';
import { RecipePick } from './RecipePick';
import type { MealCell, PlanRecipe } from '@/types';

const tools = { opacity: 0, transition: 'opacity .15s', '@media (hover: none)': { opacity: 1 } };
export function CellEdit({ c, lib, onChange, onNext, onNew, onCustomize, label }: { c: MealCell; lib: PlanRecipe[]; onChange: (x: Partial<MealCell>) => void; onNext: (() => void) | null; onNew: (then: (id: string) => void) => void; onCustomize?: (r: PlanRecipe) => void; label: string }) {
  const r = recipeOf(c, lib);
  return <Stack sx={{ height: 1, position: 'relative', '&:hover .tools, &:focus-within .tools': { opacity: 1 } }}>
    <InputBase multiline fullWidth value={c.t} onChange={(e) => onChange({ t: e.target.value })} placeholder="Dodaj obrok" inputProps={{ 'aria-label': label }} sx={{ fontSize: 14, lineHeight: 1.5, p: 0, flexGrow: 1, alignItems: 'flex-start' }} />
    <Box className="tools" sx={{ ...tools, ...(r && { opacity: 1 }), mt: 1, ml: r ? 0 : -1, minWidth: 0 }}><RecipePick c={c} r={r} lib={lib} onChange={onChange} onNew={onNew} onCustomize={onCustomize} /></Box>
    {onNext && c.t.trim() && <Tooltip title="Kopiraj u sledeći dan"><IconButton size="small" aria-label={`Kopiraj u sledeći dan: ${label}`} onClick={onNext} className="tools" sx={{ ...tools, position: 'absolute', right: -10, bottom: -8, bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.paper' } }}><Icon i="ri:arrow-right-line" size={16} /></IconButton></Tooltip>}
  </Stack>;
}
