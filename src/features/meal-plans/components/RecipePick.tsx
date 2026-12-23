import { useState } from 'react';
import { Button, Chip, Divider, Menu, MenuItem } from '@mui/material';
import { CHEF } from '@/features/recipes';
import { Icon, Label } from '@/shared/ui';
import type { MealCell, PlanRecipe } from '@/types';

export function RecipePick({ c, r, lib, onChange, onNew, onCustomize }: { c: Partial<MealCell>; r: PlanRecipe | null; lib: PlanRecipe[]; onChange: (x: Partial<MealCell>) => void; onNew: (then: (id: string) => void) => void; onCustomize?: (r: PlanRecipe) => void }) {
  const [a, setA] = useState<HTMLElement | null>(null); const pick = (x: string) => { setA(null); onChange({ r: x }); };
  return <>{r ? <Chip size="small" icon={<Icon i={CHEF} size={16} />} label={r.custom ? `${r.name} ✎` : r.name} onClick={(e) => setA(e.currentTarget)} sx={{ maxWidth: 1, height: 'auto', py: 0.5, '& .MuiChip-label': { whiteSpace: 'normal' } }} /> : <Button size="small" startIcon={<Icon i={CHEF} size={16} />} onClick={(e) => setA(e.currentTarget)} sx={{ color: 'text.secondary', px: 1, minWidth: 0, fontWeight: 500 }}>Recept</Button>}
    <Menu open={!!a} anchorEl={a} onClose={() => setA(null)} slotProps={{ paper: { sx: { maxHeight: 360, minWidth: 220 } } }}>
      {r && onCustomize && [<MenuItem key="cu" onClick={() => { setA(null); onCustomize(r); }}><Icon i="ph:note-pencil-duotone" />Prilagodi za klijenta</MenuItem>, <Divider key="cd" />]}<MenuItem selected={c.r === '-'} onClick={() => pick('-')}>Bez recepta</MenuItem>{c.r && c.r !== '-' && <MenuItem onClick={() => pick('')}>Prepoznaj iz teksta</MenuItem>}<Divider />
      {lib.map((x) => <MenuItem key={x.id} selected={r?.id === x.id} onClick={() => pick(x.id)}><Icon i={CHEF} />{x.name}{x.custom && <Label color="warning" sx={{ ml: 1 }}>Prilagođeno</Label>}</MenuItem>)}<Divider />
      <MenuItem onClick={() => { setA(null); onNew((id) => onChange({ r: id })); }}><Icon i="solar:add-circle-bold" />Novi recept</MenuItem>
    </Menu></>;
}
