// Upitnici: biblioteka, builder, slanje klijentu, pregled odgovora i popunjavanje kod klijenta
import { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { alpha } from '@mui/material/styles';
import { Alert, Autocomplete, Box, Button, ButtonBase, Card, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, InputAdornment, InputBase, LinearProgress, MenuItem, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import { go, uid, useStore } from './store';
import { Confirm, Empty, Face, Grid, Head, Icon, Info, Label, RowMenu, fmt, full, menuIcons, plural } from './ui';
import { QTYPES, RESP_STATUS, answered, asked, missing, newQuestion } from './forms-data';

const iso = () => dayjs().format('YYYY-MM-DD');
const clone = (x) => JSON.parse(JSON.stringify(x));
const questionsN = (n) => plural(n, 'pitanje', 'pitanja', 'pitanja');
const Tile = ({ i, s = 48, tone = 'primary' }) => <Box sx={(t) => ({ width: s, height: s, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.1) })}><Icon i={i} size={s * 0.58} /></Box>;
const Status = ({ r }) => <Label color={RESP_STATUS[r.status][1]}>{RESP_STATUS[r.status][0]}</Label>;

// Pitanja grupisana po odeljcima; pitanja pre prvog naslova idu u odeljak bez naslova
const sections = (qs) => qs.reduce((a, q) => { if (q.type === 'section') a.push({ s: q, items: [] }); else { if (!a.length) a.push({ s: null, items: [] }); a.at(-1).items.push(q); } return a; }, []);
const numbers = (qs) => { let n = 0; return Object.fromEntries(qs.map((q) => [q.id, q.type === 'section' ? null : ++n])); };

function Pill({ on, multi, children, onClick, disabled }) {
  return <ButtonBase aria-pressed={on} disabled={disabled} onClick={onClick} sx={(t) => ({ minHeight: 44, px: 1.75, gap: 1, borderRadius: 1.5, typography: 'body2', fontWeight: 600, textAlign: 'left', border: '1px solid', borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? alpha(t.palette.primary.main, 0.08) : 'transparent', color: on ? (t.palette.mode === 'dark' ? 'primary.light' : 'primary.dark') : 'text.primary', '&.Mui-disabled': { color: on ? 'primary.main' : 'text.disabled', opacity: on ? 1 : 0.6 } })}><Icon i={multi ? (on ? 'ph:check-square-fill' : 'ph:square') : on ? 'ph:radio-button-fill' : 'ph:circle'} size={20} />{children}</ButtonBase>;
}

function Answer({ q, value, onChange, readOnly, error }) {
  const t = { fullWidth: true, value: value ?? '', onChange: (e) => onChange(e.target.value), error, slotProps: { htmlInput: { 'aria-label': q.label } } };
  if (readOnly && ['short', 'long', 'number'].includes(q.type)) return value?.toString().trim() ? <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', fontWeight: 500 }}>{value}{q.unit ? ` ${q.unit}` : ''}</Typography> : <Typography variant="body2" sx={{ color: 'text.disabled' }}>Bez odgovora</Typography>;
  if (q.type === 'short') return <TextField {...t} placeholder="Vaš odgovor" />;
  if (q.type === 'long') return <TextField {...t} multiline minRows={3} placeholder="Vaš odgovor" />;
  if (q.type === 'number') return <TextField {...t} sx={{ maxWidth: 220 }} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': q.label }, input: q.unit ? { endAdornment: <InputAdornment position="end">{q.unit}</InputAdornment> } : undefined }} />;
  if (q.type === 'choice' || q.type === 'multi') { const multi = q.type === 'multi'; const a = multi ? value ?? [] : value; const opts = q.options.filter((o) => o.trim());
    return <Stack direction="row" role="group" aria-label={q.label} sx={{ gap: 1, flexWrap: 'wrap' }}>{opts.map((o) => { const on = multi ? a.includes(o) : a === o; return <Pill key={o} on={on} multi={multi} disabled={readOnly} onClick={() => onChange(multi ? (on ? a.filter((x) => x !== o) : [...a, o]) : on ? '' : o)}>{o}</Pill>; })}{readOnly && !opts.some((o) => (multi ? a.includes(o) : a === o)) && <Typography variant="body2" sx={{ color: 'text.disabled', alignSelf: 'center' }}>Bez odgovora</Typography>}</Stack>; }
  if (q.type === 'scale') return <Box sx={{ maxWidth: 440 }}><Stack direction="row" role="group" aria-label={q.label} sx={{ gap: 1 }}>{[1, 2, 3, 4, 5].map((n) => { const on = value === n; return <ButtonBase key={n} aria-pressed={on} aria-label={String(n)} disabled={readOnly} onClick={() => onChange(on ? null : n)} sx={(t) => ({ flex: 1, height: 48, borderRadius: 1.5, typography: 'subtitle1', border: '1px solid', borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? 'primary.main' : 'transparent', color: on ? 'primary.contrastText' : 'text.primary', '&.Mui-disabled': { color: on ? 'primary.contrastText' : 'text.disabled' }, '&:hover': { bgcolor: on ? 'primary.main' : alpha(t.palette.primary.main, 0.08) } })}>{n}</ButtonBase>; })}</Stack>
    <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.75, typography: 'caption', color: 'text.secondary' }}><span>{q.min}</span><span>{q.max}</span></Stack></Box>;
  return null;
}

// Upitnik onako kako ga vidi klijent; isti prikaz služi za popunjavanje, pregled odgovora i probni prikaz
export function FormFill({ questions, answers = {}, onChange, readOnly, errors = {} }) {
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

function QuestionCard({ q, n, onChange, onMove, onCopy, onDelete, first, last }) {
  const opts = q.options ?? []; const setOpt = (i, v) => onChange({ options: opts.map((o, j) => (j === i ? v : o)) });
  const sec = q.type === 'section';
  return <Card sx={(t) => ({ p: { xs: 2, sm: 3 }, borderLeft: '4px solid', borderLeftColor: sec ? t.palette.text.primary : alpha(t.palette.primary.main, 0.6), '&:focus-within': { boxShadow: t.customShadows?.z16 ?? 8 } })}>
    <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 1.5, flexWrap: 'wrap' }}>
      {!sec && <Label>{n}. pitanje</Label>}
      <TextField id={`type-${q.id}`} select size="small" value={q.type} onChange={(e) => onChange({ ...newQuestion(e.target.value, q.id), label: q.label, hint: q.hint, required: q.required, ...(q.options && { options: q.options }) })} sx={{ minWidth: 190 }} slotProps={{ htmlInput: { 'aria-label': 'Vrsta pitanja' }, select: { renderValue: (v) => <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}><Icon i={QTYPES[v][1]} sx={{ color: 'primary.main' }} />{QTYPES[v][0]}</Stack> } }}>{Object.entries(QTYPES).map(([k, [t, i]]) => <MenuItem key={k} value={k}><Icon i={i} sx={{ color: 'primary.main' }} />{t}</MenuItem>)}</TextField>
      <Box sx={{ flexGrow: 1 }} />
      {!sec && <FormControlLabel control={<Switch size="small" checked={q.required} onChange={(e) => onChange({ required: e.target.checked })} />} label="Obavezno" sx={{ mr: 0, '& .MuiTypography-root': { fontSize: 14 } }} />}
      <Tooltip title="Pomeri gore"><span><IconButton size="small" aria-label="Pomeri gore" disabled={first} onClick={() => onMove(-1)}><Icon i="solar:arrow-up-linear" size={18} /></IconButton></span></Tooltip>
      <Tooltip title="Pomeri dole"><span><IconButton size="small" aria-label="Pomeri dole" disabled={last} onClick={() => onMove(1)}><Icon i="solar:arrow-down-linear" size={18} /></IconButton></span></Tooltip>
      <RowMenu label="Opcije pitanja" items={[['Dupliraj', menuIcons.copy, onCopy], ['Obriši', menuIcons.del, onDelete, true]]} />
    </Stack>
    <InputBase id={`label-${q.id}`} multiline fullWidth placeholder={sec ? 'Naslov odeljka' : 'Pitanje'} value={q.label} onChange={(e) => onChange({ label: e.target.value.replace(/\n/g, '') })} inputProps={{ 'aria-label': sec ? 'Naslov odeljka' : 'Tekst pitanja' }} sx={{ typography: sec ? 'h5' : 'subtitle1', p: 0, fontSize: sec ? undefined : 18 }} />
    <InputBase id={`hint-${q.id}`} multiline fullWidth placeholder={sec ? 'Opis odeljka (nije obavezno)' : 'Pojašnjenje za klijenta (nije obavezno)'} value={q.hint} onChange={(e) => onChange({ hint: e.target.value })} inputProps={{ 'aria-label': 'Pojašnjenje' }} sx={{ typography: 'body2', color: 'text.secondary', p: 0, mt: 0.5 }} />
    {(q.type === 'choice' || q.type === 'multi') && <Stack sx={{ mt: 2, gap: 0.5 }}>{opts.map((o, i) => <Stack key={i} direction="row" sx={{ gap: 1, alignItems: 'center', '&:hover .del, &:focus-within .del': { opacity: 1 } }}><Icon i={q.type === 'multi' ? 'ph:square' : 'ph:circle'} sx={{ color: 'text.disabled' }} /><InputBase fullWidth value={o} placeholder={`Opcija ${i + 1}`} onChange={(e) => setOpt(i, e.target.value)} inputProps={{ 'aria-label': `Opcija ${i + 1}` }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const a = [...opts]; a.splice(i + 1, 0, ''); onChange({ options: a }); setTimeout(() => document.querySelector(`#opt-${q.id}-${i + 1}`)?.focus()); } }} id={`opt-${q.id}-${i}`} sx={{ py: 0.5, borderBottom: '1px dashed', borderColor: 'divider' }} />{opts.length > 1 && <IconButton size="small" className="del" aria-label={`Ukloni opciju ${i + 1}`} onClick={() => onChange({ options: opts.filter((_, j) => j !== i) })} sx={{ opacity: 0, '@media (hover: none)': { opacity: 1 } }}><Icon i="solar:close-circle-bold" size={18} /></IconButton>}</Stack>)}
      <Button size="small" startIcon={<Icon i="solar:add-circle-bold" size={18} />} onClick={() => onChange({ options: [...opts, ''] })} sx={{ alignSelf: 'flex-start', mt: 0.5 }}>Dodaj opciju</Button></Stack>}
    {q.type === 'scale' && <Stack direction="row" sx={{ mt: 2, gap: 2, maxWidth: 480 }}><TextField size="small" id={`min-${q.id}`} label="Opis za 1" value={q.min} onChange={(e) => onChange({ min: e.target.value })} fullWidth /><TextField size="small" id={`max-${q.id}`} label="Opis za 5" value={q.max} onChange={(e) => onChange({ max: e.target.value })} fullWidth /></Stack>}
    {q.type === 'number' && <TextField size="small" id={`unit-${q.id}`} label="Jedinica" placeholder="kg, cm, god…" value={q.unit} onChange={(e) => onChange({ unit: e.target.value })} sx={{ mt: 2, width: 200 }} />}
    {(q.type === 'short' || q.type === 'long') && <Box sx={{ mt: 2, py: 1, borderBottom: '1px dotted', borderColor: 'text.disabled', color: 'text.disabled', typography: 'body2', width: q.type === 'short' ? '50%' : 1 }}>{q.type === 'short' ? 'Kratak odgovor' : 'Duži odgovor'}</Box>}
  </Card>;
}

export function FormBuilder({ id }) {
  const { db, save } = useStore(); const stored = db.forms.find((f) => f.id === id);
  const [f, setF] = useState(() => stored ?? { id, name: '', desc: '', questions: [newQuestion('long', uid('q'))], updatedAt: iso() }); const [state, setState] = useState(stored ? 'saved' : 'new'); const [preview, setPreview] = useState(false); const [send, setSend] = useState(false);
  const latest = useRef(f); latest.current = f; const dirty = useRef(false);
  const change = (x) => { dirty.current = true; setState('dirty'); setF((o) => ({ ...o, ...(typeof x === 'function' ? x(o) : x) })); };
  const flush = () => { if (!dirty.current) return; dirty.current = false; const c = latest.current; save('forms', { ...c, name: c.name.trim() || 'Upitnik bez naziva', updatedAt: iso() }); setState('saved'); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 700); return () => clearTimeout(t); }, [f]);
  useEffect(() => () => flush(), []);
  const qs = f.questions; const no = numbers(qs);
  const setQ = (i, x) => change((o) => ({ questions: o.questions.map((q, j) => (j === i ? { ...q, ...x } : q)) }));
  const move = (i, d) => change((o) => { const a = [...o.questions]; [a[i], a[i + d]] = [a[i + d], a[i]]; return { questions: a }; });
  const add = (type) => { const nid = uid('q'); change((o) => ({ questions: [...o.questions, newQuestion(type, nid)] })); setTimeout(() => document.getElementById('label-' + nid)?.focus()); };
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
        <Card sx={{ p: 2.5 }}><Typography variant="subtitle2" sx={{ mb: 1.5 }}>Dodaj</Typography><Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>{Object.entries(QTYPES).map(([k, [t, i]]) => <Button key={k} variant="soft" startIcon={<Icon i={i} sx={{ color: 'primary.main' }} />} onClick={() => add(k)}>{t}</Button>)}</Stack></Card>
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
function PreviewFill({ qs }) { const [a, setA] = useState({}); return <FormFill questions={qs} answers={a} onChange={(k, v) => setA((o) => ({ ...o, [k]: v }))} />; }
const Intro = ({ r, children }) => <Card sx={(t) => ({ p: { xs: 2.5, sm: 4 }, mb: 3, borderTop: '6px solid', borderTopColor: t.palette.primary.main })}><Typography variant="h4" component="h1">{r.name || 'Upitnik'}</Typography>{r.desc && <Typography variant="body1" sx={{ color: 'text.secondary', mt: 1, whiteSpace: 'pre-wrap' }}>{r.desc}</Typography>}{children}</Card>;

// Slanje: klijent dobija kopiju pitanja, pa kasnije izmene šablona ne menjaju poslate upitnike
export function SendDialog({ form, client, onClose }) {
  const { db, save, notify } = useStore(); const [fid, setFid] = useState(form?.id ?? db.forms[0]?.id ?? ''); const [who, setWho] = useState(client ? [client] : []); const [err, setErr] = useState('');
  const f = db.forms.find((x) => x.id === fid) ?? form; const open = who.filter((c) => db.responses.some((r) => r.clientId === c.id && r.formId === fid && r.status !== 'done'));
  const submit = (e) => { e.preventDefault(); if (!f) return setErr('Izaberite upitnik'); if (!who.length) return setErr('Izaberite klijenta');
    who.forEach((c, i) => save('responses', { id: uid('o') + i, formId: f.id, clientId: c.id, name: f.name.trim() || 'Upitnik', desc: f.desc, questions: clone(f.questions), answers: {}, status: 'sent', sentAt: iso() }));
    notify(who.length === 1 ? `Upitnik je poslat: ${full(who[0])}` : `Upitnik je poslat klijentima: ${who.length}`); onClose(); };
  return <Dialog open onClose={onClose} fullWidth maxWidth="xs"><form onSubmit={submit} noValidate><DialogTitle>Slanje upitnika</DialogTitle>
    <DialogContent><Stack sx={{ gap: 2.5, pt: 1 }}>
      {!form && <TextField id="send-form" select label="Upitnik" value={fid} onChange={(e) => setFid(e.target.value)}>{db.forms.map((x) => <MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>)}</TextField>}
      {!client && <Autocomplete id="send-clients" multiple options={db.clients} value={who} getOptionLabel={full} isOptionEqualToValue={(a, b) => a.id === b.id} onChange={(_, x) => { setErr(''); setWho(x); }} renderInput={(x) => <TextField {...x} label="Klijenti" />} />}
      {f && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{f.name}: {questionsN(asked(f.questions).length)}. Klijent ga vidi u svom prostoru pod „Upitnici“.</Typography>}
      {open.length > 0 && <Alert severity="info" sx={{ borderRadius: 1.5 }}>{open.map(full).join(', ')} već {open.length === 1 ? 'ima' : 'imaju'} ovaj upitnik koji nije popunjen.</Alert>}
      {err && <Typography variant="body2" sx={{ color: 'error.main' }}>{err}</Typography>}</Stack></DialogContent>
    <DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" type="submit" disabled={!db.forms.length && !form}>Pošalji</Button></DialogActions></form></Dialog>;
}

function ResponsesTable({ rows, showClient }) {
  const { db } = useStore(); const sm = { display: { xs: 'none', sm: 'table-cell' } };
  return <TableContainer><Table><TableHead><TableRow>{showClient && <TableCell>Klijent</TableCell>}<TableCell>Upitnik</TableCell><TableCell sx={sm}>Poslat</TableCell><TableCell sx={sm}>Odgovori</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
    <TableBody>{rows.map((r) => { const c = db.clients.find((x) => x.id === r.clientId); const q = asked(r.questions); return <TableRow key={r.id} hover onClick={() => go('odgovori-' + r.id)} sx={{ cursor: 'pointer' }}>
      {showClient && <TableCell>{c && <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}><Face p={c} size={32} /><Typography variant="subtitle2" noWrap>{full(c)}</Typography></Stack>}</TableCell>}
      <TableCell><Typography variant="subtitle2">{r.name}</Typography></TableCell><TableCell sx={sm}>{fmt(r.sentAt)}</TableCell><TableCell sx={sm}>{q.filter((x) => answered(x, r.answers)).length} / {q.length}</TableCell><TableCell><Status r={r} /></TableCell></TableRow>; })}</TableBody></Table></TableContainer>;
}

export function Forms() {
  const { db, save, remove } = useStore(); const [send, setSend] = useState(null); const [del, setDel] = useState(null);
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => go('upitnik-' + uid('f'))}>Novi upitnik</Button>;
  const stat = (id) => { const a = db.responses.filter((r) => r.formId === id); return [a.length, a.filter((r) => r.status === 'done').length]; };
  const resp = [...db.responses].sort((a, b) => (a.status === 'done') - (b.status === 'done') || b.sentAt.localeCompare(a.sentAt));
  return (<>
    <Head title="Upitnici" crumbs={[['Praksa'], ['Upitnici']]} action={btn} />
    {db.forms.length ? <Grid min={300} gap={3}>{db.forms.map((f) => { const [s, d] = stat(f.id); return <Card key={f.id} onClick={() => go('upitnik-' + f.id)} sx={{ p: 3, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}><Tile i="ph:clipboard-text-duotone" s={56} /><Box sx={{ mr: -1.5, mt: -1 }}><RowMenu label={`Opcije za ${f.name}`} items={[['Izmeni', menuIcons.edit, () => go('upitnik-' + f.id)], ['Pošalji klijentu', 'ph:paper-plane-tilt-duotone', () => setSend(f)], ['Napravi kopiju', menuIcons.copy, () => save('forms', { ...clone(f), id: uid('f'), name: f.name + ' (kopija)', updatedAt: iso() }, 'Kopija je napravljena')], ['Obriši', menuIcons.del, () => setDel(f), true]]} /></Box></Stack>
      <Typography variant="subtitle1">{f.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2, flexGrow: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{f.desc || 'Bez uvodne poruke'}</Typography>
      <Stack direction="row" sx={{ pt: 2, gap: 2, borderTop: '1px dashed', borderColor: 'divider', justifyContent: 'space-between', alignItems: 'center' }}><Info label="Pitanja">{asked(f.questions).length}</Info><Info label="Poslato">{s || '0'}</Info><Info label="Popunjeno">{d || '0'}</Info><Button size="small" variant="soft" onClick={(e) => { e.stopPropagation(); setSend(f); }}>Pošalji</Button></Stack>
    </Card>; })}</Grid> : <Card><Empty icon="ph:clipboard-text-duotone" title="Još nema upitnika" text="Napravite upitnik jednom, pa ga šaljite klijentima pre pregleda ili kontrole." action={btn} /></Card>}
    <Card sx={{ mt: 3 }}><Box sx={{ p: 3 }}><Typography variant="h6" component="h2">Poslati upitnici</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>Prvo oni koji čekaju odgovor.</Typography></Box>{resp.length ? <ResponsesTable rows={resp} showClient /> : <Empty icon="ph:paper-plane-tilt-duotone" title="Još ništa nije poslato" />}</Card>
    {send && <SendDialog form={send} onClose={() => setSend(null)} />}
    <Confirm open={!!del} title="Brisanje upitnika" onClose={() => setDel(null)} onOk={() => remove('forms', del.id, 'Upitnik je obrisan')}>Obrisaćete upitnik <b>{del?.name}</b>. Već poslati upitnici i odgovori klijenata ostaju sačuvani.</Confirm>
  </>);
}

// Kartica „Upitnici“ na profilu klijenta
export function ClientForms({ client }) {
  const { db } = useStore(); const [send, setSend] = useState(false); const rows = db.responses.filter((r) => r.clientId === client.id).sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const btn = <Button variant="contained" startIcon={<Icon i="ph:paper-plane-tilt-duotone" />} onClick={() => setSend(true)} disabled={!db.forms.length}>Pošalji upitnik</Button>;
  return <>{rows.length ? <Card><Stack direction="row" sx={{ p: 3, justifyContent: 'space-between', alignItems: 'center', gap: 2 }}><Typography variant="h6" component="h2">Upitnici</Typography>{btn}</Stack><ResponsesTable rows={rows} /></Card> : <Card><Empty icon="ph:clipboard-text-duotone" title="Klijent još nema upitnika" text="Pošaljite upitnik, a odgovori će se pojaviti ovde čim ih klijent pošalje." action={btn} /></Card>}{send && <SendDialog client={client} onClose={() => setSend(false)} />}</>;
}

// Odgovori klijenta, za admina
export function ResponseView({ id }) {
  const { db, save, remove } = useStore(); const r = db.responses.find((x) => x.id === id); const [del, setDel] = useState(false);
  if (!r) return <Card><Empty title="Upitnik nije pronađen" action={<Button variant="contained" onClick={() => go('upitnici')}>Nazad na upitnike</Button>} /></Card>;
  const c = db.clients.find((x) => x.id === r.clientId); const back = c ? `klijent-${c.id}-upitnici` : 'upitnici'; const q = asked(r.questions); const n = q.filter((x) => answered(x, r.answers)).length;
  return (<>
    <Head back={back} title={r.name} crumbs={c ? [['Klijenti', 'klijenti'], [full(c), back], ['Upitnici', back], [r.name]] : [['Upitnici', 'upitnici'], [r.name]]} action={<><Button variant="outlined" startIcon={<Icon i="ri:printer-line" />} onClick={() => print()}>Štampaj</Button><RowMenu items={[r.status === 'done' && ['Vrati klijentu na dopunu', 'ph:note-pencil-duotone', () => save('responses', { id: r.id, status: 'progress', doneAt: '' }, 'Klijent ponovo može da menja odgovore')], ['Obriši', menuIcons.del, () => setDel(true), true]]} /></>} />
    <Card sx={{ p: 3, mb: 3 }}><Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: 'repeat(5, minmax(0,1fr))' }, alignItems: 'center' }}>
      {c && <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', gridColumn: { xs: '1 / -1', md: 'auto' } }}><Face p={c} /><Box sx={{ minWidth: 0 }}><Typography variant="subtitle2" noWrap>{full(c)}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>Klijent</Typography></Box></Stack>}
      <Info label="Status"><Status r={r} /></Info><Info label="Poslat">{fmt(r.sentAt)}</Info><Info label="Popunjen">{r.doneAt ? fmt(r.doneAt) : '–'}</Info><Info label="Odgovoreno">{n} od {q.length}</Info></Box></Card>
    {r.status !== 'done' && <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>{r.status === 'sent' ? 'Klijent još nije počeo da popunjava upitnik.' : 'Klijent je počeo da popunjava upitnik, ali ga još nije poslao. Ispod su odgovori do sada.'}</Alert>}
    <FormFill questions={r.questions} answers={r.answers} readOnly />
    <Confirm open={del} title="Brisanje upitnika" onClose={() => setDel(false)} onOk={() => { remove('responses', r.id, 'Upitnik je obrisan'); go(back); }}>Obrisaćete upitnik <b>{r.name}</b> sa svim odgovorima klijenta.</Confirm>
  </>);
}

// Klijent: lista upitnika i popunjavanje
export function PortalForms({ clientId }) {
  const { db } = useStore(); const rows = db.responses.filter((r) => r.clientId === clientId); const todo = rows.filter((r) => r.status !== 'done').sort((a, b) => b.sentAt.localeCompare(a.sentAt)); const done = rows.filter((r) => r.status === 'done').sort((a, b) => b.doneAt.localeCompare(a.doneAt));
  return <>
    <Head title="Upitnici" crumbs={[['Moj prostor'], ['Upitnici']]} />
    {!rows.length && <Card><Empty icon="ph:clipboard-text-duotone" title="Nema upitnika" text="Kada vam nutricionista pošalje upitnik, pojaviće se ovde." /></Card>}
    {todo.length > 0 && <Stack sx={{ gap: 2, mb: 4 }}><Typography variant="h6" component="h2">Za popunjavanje</Typography>{todo.map((r) => { const q = asked(r.questions); const n = q.filter((x) => answered(x, r.answers)).length; return <Card key={r.id} sx={{ p: { xs: 2.5, sm: 3 }, display: 'flex', gap: 2.5, alignItems: 'center', flexWrap: 'wrap' }}>
      <Tile i="ph:clipboard-text-duotone" s={56} tone="warning" /><Box sx={{ flex: '1 1 240px', minWidth: 0 }}><Typography variant="subtitle1">{r.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>Poslat {fmt(r.sentAt)}, {questionsN(q.length)}{n ? `, odgovoreno ${n}` : ''}</Typography>{n > 0 && <LinearProgress variant="determinate" value={(n / q.length) * 100} sx={{ mt: 1.5, maxWidth: 320, height: 6, borderRadius: 3 }} />}</Box>
      <Button variant="contained" size="large" onClick={() => go('portal-upitnik-' + r.id)}>{n ? 'Nastavi' : 'Popuni'}</Button></Card>; })}</Stack>}
    {done.length > 0 && <><Typography variant="h6" component="h2" sx={{ mb: 2 }}>Poslati</Typography><Card>{done.map((r, i) => <ButtonBase key={r.id} onClick={() => go('portal-upitnik-' + r.id)} sx={{ width: 1, p: 2.5, gap: 2, justifyContent: 'flex-start', textAlign: 'left', borderTop: i ? '1px dashed' : 0, borderColor: 'divider', '&:hover': { bgcolor: 'action.hover' } }}><Tile i="ph:seal-check-duotone" s={44} tone="success" /><Box sx={{ flexGrow: 1 }}><Typography variant="subtitle2">{r.name}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>Poslato {fmt(r.doneAt)}</Typography></Box><Icon i="solar:alt-arrow-right-linear" sx={{ color: 'text.disabled' }} /></ButtonBase>)}</Card></>}
  </>;
}

export function PortalFill({ id }) {
  const { db, save } = useStore(); const r = db.responses.find((x) => x.id === id); const [a, setA] = useState(() => r?.answers ?? {}); const [errors, setErrors] = useState({}); const [ok, setOk] = useState(false);
  const latest = useRef(a); latest.current = a; const dirty = useRef(false);
  const flush = () => { if (!dirty.current || !r) return; dirty.current = false; save('responses', { id: r.id, answers: latest.current, status: 'progress' }); };
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 600); return () => clearTimeout(t); }, [a]);
  useEffect(() => () => flush(), []);
  const q = useMemo(() => (r ? asked(r.questions) : []), [r]);
  if (!r) return <Card><Empty title="Upitnik nije pronađen" action={<Button variant="contained" onClick={() => go('portal-upitnici')}>Nazad</Button>} /></Card>;
  const done = r.status === 'done'; const n = q.filter((x) => answered(x, a)).length;
  const set = (k, v) => { dirty.current = true; setA((o) => ({ ...o, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: false })); };
  const submit = () => { const m = missing(r.questions, a); if (m.length) { setErrors(Object.fromEntries(m.map((x) => [x.id, true]))); document.getElementById('q-' + m[0].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } dirty.current = false; save('responses', { id: r.id, answers: a, status: 'done', doneAt: iso() }); setOk(true); scrollTo(0, 0); };
  if (ok) return <Card sx={{ maxWidth: 640, mx: 'auto', mt: { md: 6 } }}><Stack sx={{ alignItems: 'center', textAlign: 'center', p: { xs: 4, sm: 6 } }}><Tile i="ph:seal-check-duotone" s={88} tone="success" /><Typography variant="h4" sx={{ mt: 3 }}>Hvala!</Typography><Typography variant="body1" sx={{ color: 'text.secondary', mt: 1, maxWidth: 420 }}>Odgovori su poslati nutricionisti. Videćete ih i dalje ovde, pod „Upitnici“.</Typography><Button variant="contained" size="large" sx={{ mt: 4 }} onClick={() => go('portal-upitnici')}>Nazad na upitnike</Button></Stack></Card>;
  return (<Box sx={{ maxWidth: 820, mx: 'auto' }}>
    <Head back="portal-upitnici" title={done ? 'Moji odgovori' : 'Upitnik'} crumbs={[['Upitnici', 'portal-upitnici'], [r.name]]} />
    <Intro r={r}>{done ? <Alert severity="success" sx={{ mt: 2.5, borderRadius: 1.5 }}>Poslato {fmt(r.doneAt)}. Ako želite nešto da promenite, javite se nutricionisti.</Alert> : <Box sx={{ mt: 2.5 }}><Stack direction="row" sx={{ justifyContent: 'space-between', typography: 'body2', color: 'text.secondary', mb: 1 }}><span>Odgovoreno {n} od {q.length}</span><span>Odgovori se čuvaju dok pišete</span></Stack><LinearProgress variant="determinate" value={q.length ? (n / q.length) * 100 : 0} sx={{ height: 8, borderRadius: 4 }} /><Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>Pitanja označena sa <Box component="span" sx={{ color: 'error.main' }}>*</Box> su obavezna.</Typography></Box>}</Intro>
    <FormFill questions={r.questions} answers={a} onChange={set} readOnly={done} errors={errors} />
    {!done && <Card sx={{ position: 'sticky', bottom: 16, mt: 3, p: 2, display: 'flex', alignItems: 'center', gap: 2, boxShadow: 16 }}><Typography variant="body2" sx={{ color: 'text.secondary', flexGrow: 1 }}>{Object.values(errors).some(Boolean) ? <Box component="span" sx={{ color: 'error.main' }}>Odgovorite na obavezna pitanja.</Box> : `Odgovoreno ${n} od ${q.length}`}</Typography><Button variant="contained" size="large" startIcon={<Icon i="ph:paper-plane-tilt-duotone" />} onClick={submit}>Pošalji odgovore</Button></Card>}
  </Box>);
}
