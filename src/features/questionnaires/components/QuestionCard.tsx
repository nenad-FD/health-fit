import { Box, Button, Card, FormControlLabel, IconButton, InputBase, MenuItem, Stack, Switch, TextField, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Icon, Label, menuIcons, RowMenu } from '@/shared/ui';
import { QTYPES } from '../constants';
import { newQuestion } from '../lib/questions';
import type { Question } from '@/types';
import type { QuestionType } from '@/types';

export function QuestionCard({ q, n, onChange, onMove, onCopy, onDelete, first, last }: { q: Question; n: number | null; onChange: (x: Partial<Question>) => void; onMove: (d: number) => void; onCopy: () => void; onDelete: () => void; first: boolean; last: boolean }) {
  const opts = q.options ?? []; const setOpt = (i: number, v: string) => onChange({ options: opts.map((o, j) => (j === i ? v : o)) });
  const sec = q.type === 'section';
  return <Card sx={(t) => ({ p: { xs: 2, sm: 3 }, borderLeft: '4px solid', borderLeftColor: sec ? t.palette.text.primary : alpha(t.palette.primary.main, 0.6), '&:focus-within': { boxShadow: t.customShadows?.z16 ?? 8 } })}>
    <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 1.5, flexWrap: 'wrap' }}>
      {!sec && <Label>{n}. pitanje</Label>}
      <TextField id={`type-${q.id}`} select size="small" value={q.type} onChange={(e) => onChange({ ...newQuestion(e.target.value as QuestionType, q.id), label: q.label, hint: q.hint, required: q.required, ...(q.options && { options: q.options }) })} sx={{ minWidth: 190 }} slotProps={{ htmlInput: { 'aria-label': 'Vrsta pitanja' }, select: { renderValue: (v) => <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}><Icon i={QTYPES[v as QuestionType][1]} sx={{ color: 'primary.main' }} />{QTYPES[v as QuestionType][0]}</Stack> } }}>{Object.entries(QTYPES).map(([k, [t, i]]) => <MenuItem key={k} value={k}><Icon i={i} sx={{ color: 'primary.main' }} />{t}</MenuItem>)}</TextField>
      <Box sx={{ flexGrow: 1 }} />
      {!sec && <FormControlLabel control={<Switch size="small" checked={q.required} onChange={(e) => onChange({ required: e.target.checked })} />} label="Obavezno" sx={{ mr: 0, '& .MuiTypography-root': { fontSize: 14 } }} />}
      <Tooltip title="Pomeri gore"><span><IconButton size="small" aria-label="Pomeri gore" disabled={first} onClick={() => onMove(-1)}><Icon i="solar:arrow-up-linear" size={18} /></IconButton></span></Tooltip>
      <Tooltip title="Pomeri dole"><span><IconButton size="small" aria-label="Pomeri dole" disabled={last} onClick={() => onMove(1)}><Icon i="solar:arrow-down-linear" size={18} /></IconButton></span></Tooltip>
      <RowMenu label="Opcije pitanja" items={[['Dupliraj', menuIcons.copy, onCopy], ['Obriši', menuIcons.del, onDelete, true]]} />
    </Stack>
    <InputBase id={`label-${q.id}`} multiline fullWidth placeholder={sec ? 'Naslov odeljka' : 'Pitanje'} value={q.label} onChange={(e) => onChange({ label: e.target.value.replace(/\n/g, '') })} inputProps={{ 'aria-label': sec ? 'Naslov odeljka' : 'Tekst pitanja' }} sx={{ typography: sec ? 'h5' : 'subtitle1', p: 0, fontSize: sec ? undefined : 18 }} />
    <InputBase id={`hint-${q.id}`} multiline fullWidth placeholder={sec ? 'Opis odeljka (nije obavezno)' : 'Pojašnjenje za klijenta (nije obavezno)'} value={q.hint} onChange={(e) => onChange({ hint: e.target.value })} inputProps={{ 'aria-label': 'Pojašnjenje' }} sx={{ typography: 'body2', color: 'text.secondary', p: 0, mt: 0.5 }} />
    {(q.type === 'choice' || q.type === 'multi') && <Stack sx={{ mt: 2, gap: 0.5 }}>{opts.map((o, i) => <Stack key={i} direction="row" sx={{ gap: 1, alignItems: 'center', '&:hover .del, &:focus-within .del': { opacity: 1 } }}><Icon i={q.type === 'multi' ? 'ph:square' : 'ph:circle'} sx={{ color: 'text.disabled' }} /><InputBase fullWidth value={o} placeholder={`Opcija ${i + 1}`} onChange={(e) => setOpt(i, e.target.value)} inputProps={{ 'aria-label': `Opcija ${i + 1}` }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const a = [...opts]; a.splice(i + 1, 0, ''); onChange({ options: a }); setTimeout(() => document.querySelector<HTMLElement>(`#opt-${q.id}-${i + 1}`)?.focus()); } }} id={`opt-${q.id}-${i}`} sx={{ py: 0.5, borderBottom: '1px dashed', borderColor: 'divider' }} />{opts.length > 1 && <IconButton size="small" className="del" aria-label={`Ukloni opciju ${i + 1}`} onClick={() => onChange({ options: opts.filter((_, j) => j !== i) })} sx={{ opacity: 0, '@media (hover: none)': { opacity: 1 } }}><Icon i="solar:close-circle-bold" size={18} /></IconButton>}</Stack>)}
      <Button size="small" startIcon={<Icon i="solar:add-circle-bold" size={18} />} onClick={() => onChange({ options: [...opts, ''] })} sx={{ alignSelf: 'flex-start', mt: 0.5 }}>Dodaj opciju</Button></Stack>}
    {q.type === 'scale' && <Stack direction="row" sx={{ mt: 2, gap: 2, maxWidth: 480 }}><TextField size="small" id={`min-${q.id}`} label="Opis za 1" value={q.min} onChange={(e) => onChange({ min: e.target.value })} fullWidth /><TextField size="small" id={`max-${q.id}`} label="Opis za 5" value={q.max} onChange={(e) => onChange({ max: e.target.value })} fullWidth /></Stack>}
    {q.type === 'number' && <TextField size="small" id={`unit-${q.id}`} label="Jedinica" placeholder="kg, cm, god…" value={q.unit} onChange={(e) => onChange({ unit: e.target.value })} sx={{ mt: 2, width: 200 }} />}
    {(q.type === 'short' || q.type === 'long') && <Box sx={{ mt: 2, py: 1, borderBottom: '1px dotted', borderColor: 'text.disabled', color: 'text.disabled', typography: 'body2', width: q.type === 'short' ? '50%' : 1 }}>{q.type === 'short' ? 'Kratak odgovor' : 'Duži odgovor'}</Box>}
  </Card>;
}
