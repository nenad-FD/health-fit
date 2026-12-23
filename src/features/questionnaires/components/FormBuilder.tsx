import { useEffect, useRef, useState } from 'react';
import { Box, Button, ButtonBase, Card, Dialog, DialogContent, DialogTitle, IconButton, InputBase, Stack, Typography } from '@mui/material';
import { iso } from '@/shared/lib/date';
import { clone } from '@/shared/lib/object';
import { uid, useStore } from '@/shared/store/store';
import { Empty, Head, Icon, Info } from '@/shared/ui';
import { QTYPES } from '../constants';
import { asked, newQuestion, numbers } from '../lib/questions';
import { FormFill } from './FormFill';
import { Intro } from './Intro';
import { QuestionCard } from './QuestionCard';
import { SendDialog } from './SendDialog';
import type { Question } from '@/types';
import type { Form, QuestionType } from '@/types';

export function FormBuilder({ id }: { id: string }) {
  const { db, save } = useStore(); const stored = db.forms.find((f) => f.id === id);
  const [f, setF] = useState<Form>(() => stored ?? { id, name: '', desc: '', questions: [newQuestion('long', uid('q'))], updatedAt: iso() }); const [state, setState] = useState<'saved' | 'dirty' | 'new'>(stored ? 'saved' : 'new'); const [preview, setPreview] = useState(false); const [send, setSend] = useState(false);
  const latest = useRef(f); latest.current = f; const dirty = useRef(false);
  const change = (x: Partial<Form> | ((o: Form) => Partial<Form>)) => { dirty.current = true; setState('dirty'); setF((o) => ({ ...o, ...(typeof x === 'function' ? x(o) : x) })); };
  const flush = () => { if (!dirty.current) return; dirty.current = false; const c = latest.current; save('forms', { ...c, name: c.name.trim() || 'Upitnik bez naziva', updatedAt: iso() }); setState('saved'); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 700); return () => clearTimeout(t); }, [f]);
  useEffect(() => () => flush(), []);
  const qs = f.questions; const no = numbers(qs);
  const setQ = (i: number, x: Partial<Question>) => change((o) => ({ questions: o.questions.map((q, j) => (j === i ? { ...q, ...x } : q)) }));
  const move = (i: number, d: number) => change((o) => { const a = [...o.questions]; [a[i], a[i + d]] = [a[i + d], a[i]]; return { questions: a }; });
  const add = (type: QuestionType) => { const nid = uid('q'); change((o) => ({ questions: [...o.questions, newQuestion(type, nid)] })); setTimeout(() => document.getElementById('label-' + nid)?.focus()); };
  const sent = db.responses.filter((r) => r.formId === id).length;
  return (<>
    <Head back="upitnici" title={stored ? 'Izmena upitnika' : 'Novi upitnik'} crumbs={[['Upitnici', 'upitnici'], [f.name || 'Novi upitnik']]} action={<>
      <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 0.75, mr: 1, color: 'text.secondary', typography: 'body2' }}>{state === 'saved' && <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'success.main' }} />}{{ saved: 'Sačuvano', dirty: 'Čuvanje…', new: 'Čuva se automatski' }[state]}</Stack>
      <Button variant="outlined" startIcon={<Icon i="solar:eye-bold" />} onClick={() => setPreview(true)}>Kako vidi klijent</Button>
      <Button variant="contained" startIcon={<Icon i="ph:paper-plane-tilt-duotone" />} disabled={!asked(qs).length} onClick={() => { dirty.current = true; flush(); setSend(true); }}>Pošalji klijentu</Button></>} />
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 280px' }, alignItems: 'start' }}>
      <Stack sx={{ gap: 2 }}>
        <Card sx={(t) => ({ p: { xs: 2.5, sm: 4 }, borderTop: '6px solid', borderTopColor: t.palette.primary.main })}>
          <InputBase id="form-name" multiline fullWidth placeholder="Naziv upitnika" value={f.name} onChange={(e) => change({ name: e.target.value.replace(/\n/g, '') })} inputProps={{ 'aria-label': 'Naziv upitnika' }} sx={{ typography: 'h3', p: 0 }} />
          <InputBase id="form-desc" multiline fullWidth placeholder="Uvodna poruka za klijenta (nije obavezno)" value={f.desc} onChange={(e) => change({ desc: e.target.value })} inputProps={{ 'aria-label': 'Uvodna poruka' }} sx={{ mt: 1, color: 'text.secondary' }} />
        </Card>
        {qs.map((q, i) => <QuestionCard key={q.id} q={q} n={no[q.id]} first={!i} last={i === qs.length - 1} onChange={(x) => setQ(i, x)} onMove={(d) => move(i, d)} onCopy={() => change((o) => { const a = [...o.questions]; a.splice(i + 1, 0, { ...clone(q), id: uid('q') }); return { questions: a }; })} onDelete={() => change((o) => ({ questions: o.questions.filter((x) => x.id !== q.id) }))} />)}
        {!qs.length && <Card><Empty icon="ph:list-numbers-duotone" title="Upitnik još nema pitanja" text="Dodajte prvo pitanje ispod." /></Card>}
        <Card sx={{ p: 2.5 }}><Typography variant="subtitle2" sx={{ mb: 1.5 }}>Dodaj</Typography><Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>{Object.entries(QTYPES).map(([k, [t, i]]) => <Button key={k} variant="soft" startIcon={<Icon i={i} sx={{ color: 'primary.main' }} />} onClick={() => add(k as QuestionType)}>{t}</Button>)}</Stack></Card>
      </Stack>
      <Stack sx={{ gap: 3, position: { md: 'sticky' }, top: { md: 84 } }}>
        <Card sx={{ p: 3 }}><Typography variant="subtitle1" component="h2" sx={{ mb: 2 }}>Pregled</Typography><Stack sx={{ gap: 2 }}><Info label="Pitanja">{asked(qs).length} ({asked(qs).filter((q) => q.required).length} obaveznih)</Info><Info label="Odeljci">{qs.filter((q) => q.type === 'section').length || '0'}</Info><Info label="Poslato klijentima">{sent || '0'}</Info></Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2.5 }}>Klijent dobija kopiju upitnika u trenutku slanja. Kasnije izmene važe samo za nova slanja.</Typography></Card>
        <Card sx={{ p: 1.5 }}><Typography variant="subtitle1" component="h2" sx={{ p: 1.5, pb: 1 }}>Sadržaj</Typography>{qs.map((q) => <ButtonBase key={q.id} onClick={() => document.getElementById('label-' + q.id)?.focus()} sx={{ width: 1, px: 1.5, py: 0.75, borderRadius: 1, justifyContent: 'flex-start', textAlign: 'left', gap: 1, typography: q.type === 'section' ? 'subtitle2' : 'body2', color: q.type === 'section' ? 'text.primary' : 'text.secondary', mt: q.type === 'section' ? 1 : 0, '&:hover': { bgcolor: 'action.hover' } }}>{q.type !== 'section' && <Box component="span" sx={{ minWidth: 20, color: 'text.disabled' }}>{no[q.id]}.</Box>}<Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.label || (q.type === 'section' ? 'Odeljak' : 'Pitanje bez teksta')}</Box></ButtonBase>)}</Card>
      </Stack>
    </Box>
    {send && <SendDialog form={latest.current} onClose={() => setSend(false)} />}
    <Dialog open={preview} onClose={() => setPreview(false)} fullWidth maxWidth="md"><DialogTitle component="div" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>Kako vidi klijent<IconButton aria-label="Zatvori" onClick={() => setPreview(false)}><Icon i="solar:close-circle-bold" /></IconButton></DialogTitle><DialogContent sx={{ bgcolor: 'background.default', pt: '24px !important' }}><Intro r={f} /><PreviewFill qs={qs} /></DialogContent></Dialog>
  </>);
}
function PreviewFill({ qs }: { qs: Question[] }) { const [a, setA] = useState({}); return <FormFill questions={qs} answers={a} onChange={(k, v) => setA((o) => ({ ...o, [k]: v }))} />; }
