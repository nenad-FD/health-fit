import { Box, Card, Stack, Typography } from '@mui/material';
import { numbers, sections } from '../lib/questions';
import { Answer } from './Answer';
import type { AnswerValue, Answers, Question } from '@/types';

// Upitnik onako kako ga vidi klijent; isti prikaz služi za popunjavanje, pregled odgovora i probni prikaz
export function FormFill({ questions, answers = {}, onChange, readOnly, errors = {} }: { questions: Question[]; answers?: Answers; onChange?: (id: string, v: AnswerValue) => void; readOnly?: boolean; errors?: Record<string, boolean> }) {
  const no = numbers(questions);
  return <Stack sx={{ gap: 3 }}>{sections(questions).map(({ s, items }, i) => <Card key={s?.id ?? i}>
    {s && <Box sx={{ px: { xs: 2.5, sm: 4 }, pt: { xs: 2.5, sm: 3.5 } }}><Typography variant="h6" component="h2">{s.label || 'Odeljak'}</Typography>{s.hint && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{s.hint}</Typography>}</Box>}
    {items.map((q, j) => <Box key={q.id} id={'q-' + q.id} sx={{ px: { xs: 2.5, sm: 4 }, py: { xs: 2.5, sm: 3 }, borderTop: j ? '1px dashed' : 0, borderColor: 'divider' }}>
      <Stack direction="row" sx={{ gap: 1.5, mb: 1.5 }}><Typography variant="subtitle1" component="span" sx={{ color: 'text.disabled', minWidth: 22 }}>{no[q.id]}.</Typography><Box><Typography variant="subtitle1" component="h3">{q.label || 'Pitanje bez teksta'}{q.required && <Box component="span" sx={{ color: 'error.main' }}> *</Box>}</Typography>{q.hint && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{q.hint}</Typography>}</Box></Stack>
      <Box sx={{ pl: { sm: 4.5 } }}><Answer q={q} value={answers[q.id]} readOnly={readOnly} error={!!errors[q.id]} onChange={(v) => onChange?.(q.id, v)} />{errors[q.id] && <Typography variant="caption" sx={{ color: 'error.main', display: 'block', mt: 0.75 }}>Ovo pitanje je obavezno</Typography>}</Box>
    </Box>)}
    {!items.length && <Box sx={{ pb: 3 }} />}
  </Card>)}</Stack>;
}
