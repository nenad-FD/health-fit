import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Button, Card, LinearProgress, Stack, Typography } from '@mui/material';
import { iso } from '@/shared/lib/date';
import { fmt } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Empty, Head, Icon, Tile } from '@/shared/ui';
import { answered, asked, missing } from '../lib/questions';
import { FormFill } from './FormFill';
import { Intro } from './Intro';
import type { AnswerValue } from '@/types';
import type { Answers } from '@/types';

export function PortalFill({ id }: { id: string }) {
  const { db, save } = useStore(); const r = db.responses.find((x) => x.id === id); const [a, setA] = useState<Answers>(() => r?.answers ?? {}); const [errors, setErrors] = useState<Record<string, boolean>>({}); const [ok, setOk] = useState(false);
  const latest = useRef(a); latest.current = a; const dirty = useRef(false);
  const flush = () => { if (!dirty.current || !r) return; dirty.current = false; save('responses', { id: r.id, answers: latest.current, status: 'progress' }); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 600); return () => clearTimeout(t); }, [a]);
  useEffect(() => () => flush(), []);
  const q = useMemo(() => (r ? asked(r.questions) : []), [r]);
  if (!r) return <Card><Empty title="Upitnik nije pronađen" action={<Button variant="contained" onClick={() => go('portal-upitnici')}>Nazad</Button>} /></Card>;
  const done = r.status === 'done'; const n = q.filter((x) => answered(x, a)).length;
  const set = (k: string, v: AnswerValue) => { dirty.current = true; setA((o) => ({ ...o, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: false })); };
  const submit = () => { const m = missing(r.questions, a); if (m.length) { setErrors(Object.fromEntries(m.map((x) => [x.id, true]))); document.getElementById('q-' + m[0].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } dirty.current = false; save('responses', { id: r.id, answers: a, status: 'done', doneAt: iso() }); setOk(true); scrollTo(0, 0); };
  if (ok) return <Card sx={{ maxWidth: 640, mx: 'auto', mt: { md: 6 } }}><Stack sx={{ alignItems: 'center', textAlign: 'center', p: { xs: 4, sm: 6 } }}><Tile i="ph:seal-check-duotone" s={88} tone="success" /><Typography variant="h4" sx={{ mt: 3 }}>Hvala!</Typography><Typography variant="body1" sx={{ color: 'text.secondary', mt: 1, maxWidth: 420 }}>Odgovori su poslati nutricionisti. Videćete ih i dalje ovde, pod „Upitnici“.</Typography><Button variant="contained" size="large" sx={{ mt: 4 }} onClick={() => go('portal-upitnici')}>Nazad na upitnike</Button></Stack></Card>;
  return (<Box sx={{ maxWidth: 820, mx: 'auto' }}>
    <Head back="portal-upitnici" title={done ? 'Moji odgovori' : 'Upitnik'} crumbs={[['Upitnici', 'portal-upitnici'], [r.name]]} />
    <Intro r={r}>{done ? <Alert severity="success" sx={{ mt: 2.5, borderRadius: 1.5 }}>Poslato {fmt(r.doneAt)}. Ako želite nešto da promenite, javite se nutricionisti.</Alert> : <Box sx={{ mt: 2.5 }}><Stack direction="row" sx={{ justifyContent: 'space-between', typography: 'body2', color: 'text.secondary', mb: 1 }}><span>Odgovoreno {n} od {q.length}</span><span>Odgovori se čuvaju dok pišete</span></Stack><LinearProgress variant="determinate" value={q.length ? (n / q.length) * 100 : 0} sx={{ height: 8, borderRadius: 4 }} /><Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>Pitanja označena sa <Box component="span" sx={{ color: 'error.main' }}>*</Box> su obavezna.</Typography></Box>}</Intro>
    <FormFill questions={r.questions} answers={a} onChange={set} readOnly={done} errors={errors} />
    {!done && <Card sx={{ position: 'sticky', bottom: 16, mt: 3, p: 2, display: 'flex', alignItems: 'center', gap: 2, boxShadow: 16 }}><Typography variant="body2" sx={{ color: 'text.secondary', flexGrow: 1 }}>{Object.values(errors).some(Boolean) ? <Box component="span" sx={{ color: 'error.main' }}>Odgovorite na obavezna pitanja.</Box> : `Odgovoreno ${n} od ${q.length}`}</Typography><Button variant="contained" size="large" startIcon={<Icon i="ph:paper-plane-tilt-duotone" />} onClick={submit}>Pošalji odgovore</Button></Card>}
  </Box>);
}
