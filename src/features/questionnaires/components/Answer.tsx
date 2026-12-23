import { Box, ButtonBase, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Icon } from '@/shared/ui';
import type { ReactNode } from 'react';
import type { AnswerValue, Question } from '@/types';
import type { ChangeEvent } from 'react';

function Pill({ on, multi, children, onClick, disabled }: { on: boolean; multi?: boolean; children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <ButtonBase aria-pressed={on} disabled={disabled} onClick={onClick} sx={(t) => ({ minHeight: 44, px: 1.75, gap: 1, borderRadius: 1.5, typography: 'body2', fontWeight: 600, textAlign: 'left', border: '1px solid', borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? alpha(t.palette.primary.main, 0.08) : 'transparent', color: on ? (t.palette.mode === 'dark' ? 'primary.light' : 'primary.dark') : 'text.primary', '&.Mui-disabled': { color: on ? 'primary.main' : 'text.disabled', opacity: on ? 1 : 0.6 } })}><Icon i={multi ? (on ? 'ph:check-square-fill' : 'ph:square') : on ? 'ph:radio-button-fill' : 'ph:circle'} size={20} />{children}</ButtonBase>;
}
export function Answer({ q, value, onChange, readOnly, error }: { q: Question; value: AnswerValue | undefined; onChange: (v: AnswerValue) => void; readOnly?: boolean; error?: boolean }) {
  const t = { fullWidth: true, value: value ?? '', onChange: (e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value), error, slotProps: { htmlInput: { 'aria-label': q.label } } };
  if (readOnly && ['short', 'long', 'number'].includes(q.type)) return value?.toString().trim() ? <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', fontWeight: 500 }}>{value}{q.unit ? ` ${q.unit}` : ''}</Typography> : <Typography variant="body2" sx={{ color: 'text.disabled' }}>Bez odgovora</Typography>;
  if (q.type === 'short') return <TextField {...t} placeholder="Vaš odgovor" />;
  if (q.type === 'long') return <TextField {...t} multiline minRows={3} placeholder="Vaš odgovor" />;
  if (q.type === 'number') return <TextField {...t} sx={{ maxWidth: 220 }} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': q.label }, input: q.unit ? { endAdornment: <InputAdornment position="end">{q.unit}</InputAdornment> } : undefined }} />;
  if (q.type === 'choice' || q.type === 'multi') { const multi = q.type === 'multi'; const a = multi ? value ?? [] : value; const opts = q.options!.filter((o) => o.trim());
    return <Stack direction="row" role="group" aria-label={q.label} sx={{ gap: 1, flexWrap: 'wrap' }}>{opts.map((o) => { const on = multi ? (a as string[]).includes(o) : a === o; return <Pill key={o} on={on} multi={multi} disabled={readOnly} onClick={() => onChange(multi ? (on ? (a as string[]).filter((x) => x !== o) : [...(a as string[]), o]) : on ? '' : o)}>{o}</Pill>; })}{readOnly && !opts.some((o) => (multi ? (a as string[]).includes(o) : a === o)) && <Typography variant="body2" sx={{ color: 'text.disabled', alignSelf: 'center' }}>Bez odgovora</Typography>}</Stack>; }
  if (q.type === 'scale') return <Box sx={{ maxWidth: 440 }}><Stack direction="row" role="group" aria-label={q.label} sx={{ gap: 1 }}>{[1, 2, 3, 4, 5].map((n) => { const on = value === n; return <ButtonBase key={n} aria-pressed={on} aria-label={String(n)} disabled={readOnly} onClick={() => onChange(on ? null : n)} sx={(t) => ({ flex: 1, height: 48, borderRadius: 1.5, typography: 'subtitle1', border: '1px solid', borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? 'primary.main' : 'transparent', color: on ? 'primary.contrastText' : 'text.primary', '&.Mui-disabled': { color: on ? 'primary.contrastText' : 'text.disabled' }, '&:hover': { bgcolor: on ? 'primary.main' : alpha(t.palette.primary.main, 0.08) } })}>{n}</ButtonBase>; })}</Stack>
    <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.75, typography: 'caption', color: 'text.secondary' }}><span>{q.min}</span><span>{q.max}</span></Stack></Box>;
  return null;
}
