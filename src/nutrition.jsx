// Namirnice (lista sa uređaja) i Ishrana (nedeljni jelovnik): prikaz za klijenta i rad admina
import { useDeferredValue, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { alpha } from '@mui/material/styles';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Autocomplete, Box, Button, ButtonBase, Card, Chip, CircularProgress, IconButton, InputAdornment, InputBase, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { go, uid, useStore } from './store';
import { Confirm, Empty, Grid, Head, Icon, Label, RowMenu, fmt, full, menuIcons, plural } from './ui';
import { DateField } from './people';
import { CATS, DAYS, MEALS, STATUS, changes, check, emptyWeek, fold, parseReport, planIssue, sameName, split, suggestWeek, unclear } from './foods';
import { readFile } from './files';

export const useLists = (id, onlyPublished) => { const { db } = useStore(); return db.foodLists.filter((l) => l.clientId === id && (!onlyPublished || l.status === 'published')).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)); };
const foodsN = (n) => plural(n, 'namirnica', 'namirnice', 'namirnica');
const searchSlot = (label) => ({ htmlInput: { 'aria-label': label }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } });
const Source = () => <Typography variant="body2" sx={{ color: 'text.secondary', mt: 3 }}>Lista je rezultat merenja uređajem za kvantnu medicinu. To nije medicinska dijagnoza niti test na alergije i intolerancije.</Typography>;

function StatusCards({ ok, value, onChange }) {
  return <Box role="group" aria-label="Ocena namirnica" sx={{ display: 'grid', gap: { xs: 1, sm: 3 }, gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>{Object.entries(STATUS).map(([k, s]) => { const on = k === value; return (
    <ButtonBase key={k} aria-pressed={on} onClick={() => onChange(k)} sx={(t) => ({ display: 'block', textAlign: 'left', p: { xs: 1.5, sm: 3 }, borderRadius: 2, bgcolor: alpha(t.palette[s.color].main, on ? 0.18 : 0.07), outline: on ? `2px solid ${t.palette[s.color].main}` : 'none', color: 'text.primary' })}>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}><Typography variant="h3" component="span">{ok.filter((x) => x.s === k).length}</Typography><Icon i={s.icon} size={32} sx={{ color: s.color + '.main' }} /></Stack>
      <Typography variant="subtitle2" sx={{ fontSize: { xs: 13, sm: 16 } }}>{s.label}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}>{s.hint}</Typography>
    </ButtonBase>); })}</Box>;
}

const Food = ({ x, color }) => <Box component="li" sx={(t) => ({ px: 1.25, py: 0.5, borderRadius: 1, fontSize: 14, fontWeight: 500, bgcolor: color ? alpha(t.palette[color].main, 0.1) : 'background.neutral', display: 'inline-flex', gap: 0.75, alignItems: 'center', overflowWrap: 'anywhere' })}>{x.n}{x.drug && <Tooltip title={x.why + '. Pitajte nutricionistu.'}><Box component="span" tabIndex={0} role="img" aria-label={x.why} sx={{ color: 'warning.main' }}><Icon i="solar:danger-triangle-bold" size={16} /></Box></Tooltip>}</Box>;
const ulSx = { m: 0, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 0.75 };

function CatCard({ cat: [name, icon, tone], items, color }) {
  const [all, setAll] = useState(false); const shown = all || items.length <= 14 ? items : items.slice(0, 12);
  return <Card sx={{ p: 2.5, mb: 3, breakInside: 'avoid' }}>
    <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 2 }}><Box sx={(t) => ({ width: 44, height: 44, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.12) })}><Icon i={icon} size={26} /></Box><Box sx={{ minWidth: 0 }}><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.3 }}>{name}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{foodsN(items.length)}</Typography></Box></Stack>
    <Box component="ul" sx={ulSx}>{shown.map((x) => <Food key={x.n} x={x} color={color} />)}</Box>
    {items.length > shown.length || all ? <Button size="small" sx={{ mt: 1.5, ml: -1 }} onClick={() => setAll(!all)}>{all ? 'Prikaži manje' : `Prikaži još ${items.length - shown.length}`}</Button> : null}
  </Card>;
}

export function FoodsView({ client, list, prev, portal }) {
  const [st, setSt] = useState('P'); const [q, setQ] = useState(''); const { ok, out } = useMemo(() => split(list, client), [list, client]); const diff = useMemo(() => changes(prev, list).filter((x) => !check(x, client).hide), [prev, list, client]);
  const hits = q.trim().length > 1 ? ok.filter((x) => fold(x.n).includes(fold(q))) : null; const al = out.filter((x) => x.al); const tox = out.filter((x) => x.toxic);
  const alHit = hits && al.some((x) => fold(x.n).includes(fold(q)));
  return (<>
    {al.length > 0 && <Alert severity="warning" sx={{ mb: 3, borderRadius: 1.5 }}>{portal ? `Zbog alergije (${client.allergies.join(', ').toLowerCase()}) neke namirnice nisu na listi. Nemojte ih jesti, bez obzira na ocenu uređaja.` : `Alergije klijenta (${client.allergies.join(', ').toLowerCase()}): sakriveno je ${foodsN(al.length)} sa izveštaja.`}</Alert>}
    <TextField id="food-search" fullWidth placeholder={portal ? 'Da li mogu da jedem…' : 'Pretraži namirnice'} value={q} onChange={(e) => setQ(e.target.value)} slotProps={searchSlot('Pretraži namirnice')} sx={{ mb: 3, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: 1.5 } }} />
    {hits ? <Card sx={{ p: 1 }}>{alHit && <Alert severity="error" sx={{ m: 1, borderRadius: 1 }}>Neki rezultati su izostavljeni zbog alergije.</Alert>}{hits.slice(0, 40).map((x) => <Stack key={x.c + x.n} direction="row" sx={{ p: 1.5, gap: 2, justifyContent: 'space-between', alignItems: 'center' }}><Box sx={{ minWidth: 0 }}><Typography variant="subtitle2">{x.n}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{x.c}{x.why && `. ${x.why}`}</Typography></Box><Label color={STATUS[x.s].color}><Icon i={STATUS[x.s].icon} size={15} />{STATUS[x.s].label}</Label></Stack>)}{!hits.length && <Typography sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>„{q}“ nije na listi.{portal && ' Pitajte nutricionistu.'}</Typography>}</Card> : <>
      <StatusCards ok={ok} value={st} onChange={setSt} />
      {diff.length > 0 && <Card sx={{ mt: 3, p: 3 }}><Typography variant="h6" component="h2">Promene od {fmt(prev.date)}</Typography><Grid min={250} gap={1.5} sx={{ mt: 2, columnGap: 5 }}>{diff.slice(0, 12).map((x) => <Stack key={x.n} direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}><Typography variant="subtitle2">{x.n}</Typography><Stack direction="row" sx={{ gap: 0.5, alignItems: 'center', color: 'text.secondary', typography: 'caption' }}>{STATUS[x.from].label}<Icon i="ri:arrow-right-line" size={14} /><Label color={STATUS[x.s].color}>{STATUS[x.s].label}</Label></Stack></Stack>)}</Grid>{diff.length > 12 && <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>I još {diff.length - 12}.</Typography>}</Card>}
      <Box sx={{ mt: 3, columnGap: 3, columnCount: { xs: 1, sm: 2, lg: 3 } }}>{CATS.map((c) => [c, ok.filter((x) => x.s === st && x.c === c[0])]).filter(([, a]) => a.length).map(([c, a]) => <CatCard key={st + c[0]} cat={c} items={a} color={STATUS[st].color} />)}</Box>
    </>}
    {!portal && tox.length > 0 && <Card sx={{ p: 3, mt: 1 }}><Typography variant="h6" component="h2">Sakriveno od klijenta</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>Biljke sa izveštaja koje su otrovne ili rizične za unos. Vidljivost menjate kroz izmenu liste.</Typography><Box component="ul" sx={ulSx}>{tox.map((x) => <Food key={x.c + x.n} x={x} />)}</Box></Card>}
    <Source />
  </>);
}

export function FoodsAdmin({ client }) {
  const { save, remove } = useStore(); const lists = useLists(client.id); const [id, setId] = useState(null); const [del, setDel] = useState(null);
  const i = Math.max(0, lists.findIndex((l) => l.id === id)); const list = lists[i]; const add = <Button variant="contained" startIcon={<Icon i="ph:upload-simple-duotone" />} onClick={() => go('uvoz-' + client.id)}>Učitaj izveštaj</Button>;
  if (!list) return <Card><Empty icon="ph:orange-duotone" title="Još nema liste namirnica" text="Učitajte izveštaj sa uređaja kao fajl ili nalepite tekst." action={add} /></Card>;
  return (<>
    <Stack direction="row" sx={{ gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
      <TextField id="list-version" select size="small" label="Izveštaj" value={list.id} onChange={(e) => setId(e.target.value)} sx={{ minWidth: 190 }}>{lists.map((l, j) => <MenuItem key={l.id} value={l.id}>{fmt(l.date)}{j === 0 ? ' (najnoviji)' : ''}</MenuItem>)}</TextField>
      <Label color={list.status === 'published' ? 'success' : 'default'}>{list.status === 'published' ? 'Klijent vidi' : 'Nacrt'}</Label><Box sx={{ flexGrow: 1 }} />
      {list.status === 'draft' && <Button variant="outlined" onClick={() => save('foodLists', { id: list.id, status: 'published' }, 'Lista je poslata klijentu')}>Pošalji klijentu</Button>}{add}
      <RowMenu items={[['Izmeni listu', menuIcons.edit, () => go(`uvoz-${client.id}-izmena-${list.id}`)], list.status === 'published' && ['Vrati u nacrt', 'solar:eye-bold', () => save('foodLists', { id: list.id, status: 'draft' }, 'Klijent više ne vidi ovu listu')], ['Obriši', menuIcons.del, () => setDel(list), true]]} />
    </Stack>
    <FoodsView key={list.id} client={client} list={list} prev={lists[i + 1]} />
    <Confirm open={!!del} title="Brisanje liste" onClose={() => setDel(null)} onOk={() => remove('foodLists', del.id, 'Lista je obrisana')}>Obrisaćete listu namirnica od {fmt(del?.date)}</Confirm>
  </>);
}

const Pick = ({ value, onChange, options = ['P', 'N', 'X'], label }) => <Stack direction="row" role="group" aria-label={label} sx={{ gap: 0.5, flexShrink: 0 }}>{options.map((k) => { const s = STATUS[k]; const on = k === value; return <ButtonBase key={k} aria-pressed={on} aria-label={s.label} title={s.label} onClick={() => onChange(k)} sx={(t) => ({ minWidth: 36, height: 32, px: 1, gap: 0.5, borderRadius: 1, fontSize: 13, fontWeight: 700, color: on ? (t.palette.mode === 'dark' ? s.color + '.light' : s.color + '.darker') : 'text.secondary', bgcolor: on ? alpha(t.palette[s.color].main, 0.2) : 'transparent', '&:hover': { bgcolor: alpha(t.palette[s.color].main, on ? 0.28 : 0.1) } })}><Icon i={s.icon} size={18} /><Box component="span" sx={{ display: { xs: 'none', sm: on ? 'inline' : 'none' } }}>{s.label}</Box></ButtonBase>; })}</Stack>;

export function Import({ client, list, checkup }) {
  const { save } = useStore(); const [text, setText] = useState(''); const [file, setFile] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [over, setOver] = useState(false); const inp = useRef();
  const [r, setR] = useState(list ? { items: list.items, conflicts: list.conflicts || [], skipped: 0 } : null); const [date, setDate] = useState(list?.date ?? checkup?.date ?? dayjs().format('YYYY-MM-DD')); const [q, setQ] = useState(''); const dq = useDeferredValue(q); const [open, setOpen] = useState(null); const [neu, setNeu] = useState({ n: '', c: CATS[0][0], s: 'P' });
  const back = `klijent-${client.id}-namirnice`;
  const run = (t, name = '') => { const x = parseReport(t); if (!x.items.length) { setErr('Nisu pronađene namirnice. Tekst treba da ima naslove Pozitivno, Neutralno i Negativno, a ispod njih po jednu namirnicu u redu.'); return; } setErr(''); setFile(name); setR(x); scrollTo(0, 0); };
  const take = async (f) => { if (!f) return; setBusy(true); setErr(''); try { run(await readFile(f), f.name); } catch (e) { setErr(/^[A-ZČĆŠĐŽ].*\.$/.test(e.message) ? e.message : 'Fajl nije moguće pročitati. Nalepite tekst izveštaja.'); } setBusy(false); };
  const crumbs = [['Klijenti', 'klijenti'], [full(client), 'klijent-' + client.id], ['Namirnice', back], [list ? 'Izmena' : 'Izveštaj']];
  const patch = (f) => setR((o) => ({ ...o, items: f(o.items) }));
  const setName = (n, s) => patch((a) => a.map((x) => (sameName(x.n, n) ? { ...x, s } : x)));
  const finish = (status) => { if (!date) return setErr('Unesite datum izveštaja.'); save('foodLists', { id: list?.id ?? uid('l'), clientId: client.id, checkupId: list?.checkupId ?? checkup?.id ?? '', file: list?.file ?? file, date, status, items: r.items, conflicts: r.conflicts }, status === 'published' ? 'Lista je poslata klijentu' : 'Nacrt je sačuvan'); go(back); };
  if (!r) return (<>
    <Head back={back} title="Izveštaj sa uređaja" crumbs={crumbs} />
    {err && <Alert severity="error" sx={{ mb: 3, borderRadius: 1.5 }}>{err}</Alert>}
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(2, minmax(0,1fr))' } }}>
      <Card sx={{ p: 3, display: 'flex', flexDirection: 'column' }}><Typography variant="h6" component="h2" sx={{ mb: 2 }}>Učitaj dokument</Typography>
        <ButtonBase disabled={busy} onClick={() => inp.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }} sx={(t) => ({ flexGrow: 1, minHeight: 280, p: 3, borderRadius: 1.5, flexDirection: 'column', border: '1px dashed', borderColor: over ? 'primary.main' : alpha(t.palette.grey[500], 0.4), bgcolor: over ? alpha(t.palette.primary.main, 0.08) : 'background.neutral', '&:hover': { borderColor: 'primary.main' } })}>{busy ? <CircularProgress /> : <Icon i="ph:clipboard-text-duotone" size={80} sx={{ color: 'primary.main' }} />}<Typography variant="subtitle1" sx={{ mt: 2 }}>{busy ? 'Čitanje dokumenta…' : 'Prevucite fajl ili kliknite za izbor'}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>.pdf, .docx ili .txt</Typography></ButtonBase>
        <input ref={inp} id="report-file" type="file" accept=".pdf,.docx,.txt" aria-label="Fajl izveštaja" hidden onChange={(e) => { take(e.target.files[0]); e.target.value = ''; }} /></Card>
      <Card sx={{ p: 3 }}><Typography variant="h6" component="h2" sx={{ mb: 2 }}>Ili nalepi tekst</Typography><TextField id="report-text" multiline rows={10} fullWidth value={text} onChange={(e) => setText(e.target.value)} placeholder={'Pozitivno\nMeso i mesna jela\nPiletina\nĆuretina\n…'} slotProps={{ htmlInput: { 'aria-label': 'Tekst izveštaja' } }} /><Button sx={{ mt: 2 }} variant="contained" size="large" fullWidth disabled={!text.trim()} onClick={() => run(text)}>Prepoznaj namirnice</Button></Card>
    </Box></>);

  const checked = r.items.map((x, i) => ({ ...x, i, ...check(x, client) })); const tox = checked.filter((x) => x.toxic); const al = checked.filter((x) => x.al); const odd = checked.filter((x) => unclear(x.n));
  const Row = (x) => <Stack key={x.i + x.n} direction="row" sx={{ px: 2, minHeight: 48, gap: 1, alignItems: 'center', borderBottom: '1px dashed', borderColor: 'divider' }}><Box sx={{ flexGrow: 1, minWidth: 0 }}><InputBase defaultValue={x.n} inputProps={{ 'aria-label': 'Naziv' }} onBlur={(e) => { const n = e.target.value.trim(); if (n && n !== x.n) patch((a) => a.map((y, j) => (j === x.i ? { ...y, n } : y))); }} fullWidth sx={{ fontSize: 14, fontWeight: 500 }} />{x.why && <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: -0.5, pb: 0.5 }}>{x.why}</Typography>}</Box><Pick label={`Ocena za ${x.n}`} value={x.s} onChange={(s) => setName(x.n, s)} /><IconButton size="small" aria-label={`Ukloni ${x.n}`} onClick={() => patch((a) => a.filter((_, j) => j !== x.i))}><Icon i="solar:trash-bin-trash-bold" size={18} /></IconButton></Stack>;
  const hits = dq.trim().length > 1 ? checked.filter((x) => fold(x.n).includes(fold(dq))) : null;
  return (<>
    <Head back={back} title={list ? 'Izmena liste' : 'Provera izveštaja'} crumbs={crumbs} />
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 300px' }, alignItems: 'start' }}>
      <Card sx={{ p: 3, order: { md: 2 }, position: { md: 'sticky' }, top: { md: 84 } }}><Typography variant="h6" component="h2">{foodsN(r.items.length)}</Typography>{file && <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>{file}</Typography>}
        <Stack sx={{ gap: 1, my: 2.5 }}>{Object.entries(STATUS).map(([k, s]) => <Stack key={k} direction="row" sx={{ gap: 1, alignItems: 'center', typography: 'body2' }}><Icon i={s.icon} sx={{ color: s.color + '.main' }} /><Box sx={{ flexGrow: 1 }}>{s.label}</Box><b>{r.items.filter((x) => x.s === k).length}</b></Stack>)}</Stack>
        <DateField label="Datum izveštaja" value={date} onChange={setDate} disableFuture />{err && <Typography variant="body2" sx={{ color: 'error.main', mt: 1 }}>{err}</Typography>}
        <Stack sx={{ gap: 1, mt: 2.5 }}><Button variant="contained" size="large" onClick={() => finish('published')}>{list?.status === 'published' ? 'Sačuvaj' : 'Pošalji klijentu'}</Button><Button variant="outlined" size="large" onClick={() => finish('draft')}>Sačuvaj kao nacrt</Button>{!list && <Button onClick={() => setR(null)}>Učitaj drugi izveštaj</Button>}</Stack></Card>
      <Stack sx={{ gap: 3 }}>
        {r.conflicts.length > 0 && <Card><Box sx={{ p: 3, pb: 1 }}><Typography variant="h6" component="h2">Različite ocene za istu namirnicu ({r.conflicts.length})</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>Izveštaj ih navodi u više grupa. Izabrana je stroža ocena, promenite je po potrebi.</Typography></Box><Box sx={{ maxHeight: 340, overflow: 'auto', pb: 1 }}>{r.conflicts.map((c) => { const cur = r.items.find((x) => sameName(x.n, c.n)); return cur && <Stack key={c.k} direction="row" sx={{ px: 3, py: 1, gap: 1, alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px dashed', borderColor: 'divider' }}><Typography variant="subtitle2">{c.n}</Typography><Pick label={`Ocena za ${c.n}`} value={cur.s} options={c.st} onChange={(s) => setName(c.n, s)} /></Stack>; })}</Box></Card>}
        {(al.length > 0 || tox.length > 0 || odd.length > 0) && <Card sx={{ p: 3 }}><Typography variant="h6" component="h2">Proverite pre slanja</Typography>
          {al.length > 0 && <Box sx={{ mt: 2 }}><Typography variant="subtitle2" sx={{ mb: 1 }}>Alergije klijenta, uvek sakriveno</Typography><Box component="ul" sx={ulSx}>{al.map((x) => <Food key={x.i} x={x} color="warning" />)}</Box></Box>}
          {tox.length > 0 && <Box sx={{ mt: 3 }}><Typography variant="subtitle2">Otrovne ili rizične biljke, sakriveno od klijenta</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>Kliknite da biste ipak prikazali.</Typography><Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>{tox.map((x) => <Chip key={x.i} clickable aria-pressed={!!x.show} label={x.show ? `${x.n}: vidljivo` : x.n} color={x.show ? 'error' : 'default'} variant={x.show ? 'filled' : 'outlined'} onClick={() => patch((a) => a.map((y, j) => (j === x.i ? { ...y, show: !y.show } : y)))} />)}</Stack></Box>}
          {odd.length > 0 && <Box sx={{ mt: 3 }}><Typography variant="subtitle2" sx={{ mb: 1 }}>Naziv deluje nepotpuno</Typography>{odd.map(Row)}</Box>}</Card>}
        <Card><Box sx={{ p: 3 }}><Typography variant="h6" component="h2" sx={{ mb: 2 }}>Sve namirnice</Typography><TextField id="review-search" fullWidth placeholder="Pretraži" value={q} onChange={(e) => setQ(e.target.value)} slotProps={searchSlot('Pretraži listu')} /></Box>
          {hits ? <>{hits.slice(0, 50).map(Row)}{!hits.length && <Typography sx={{ p: 3, color: 'text.secondary' }}>Nema rezultata.</Typography>}</> : CATS.map(([c, icon, tone]) => { const a = checked.filter((x) => x.c === c); return a.length > 0 && <Accordion key={c} disableGutters square expanded={open === c} onChange={(_, o) => setOpen(o ? c : null)} slotProps={{ transition: { unmountOnExit: true, timeout: 0 } }} sx={{ bgcolor: 'transparent', '&::before': { display: 'none' }, borderTop: 1, borderColor: 'divider' }}><AccordionSummary expandIcon={<Icon i="solar:alt-arrow-down-linear" />} sx={{ px: 3, '& .MuiAccordionSummary-content': { gap: 1.5, alignItems: 'center' } }}><Icon i={icon} size={24} sx={{ color: tone + '.main' }} /><Typography variant="subtitle2" sx={{ flexGrow: 1 }}>{c}</Typography><Label sx={{ mr: 1 }}>{a.length}</Label></AccordionSummary><AccordionDetails sx={{ p: 0, px: 1 }}>{a.map(Row)}</AccordionDetails></Accordion>; })}
          <Stack component="form" direction={{ xs: 'column', sm: 'row' }} onSubmit={(e) => { e.preventDefault(); if (!neu.n.trim()) return; patch((a) => [...a, { ...neu, n: neu.n.trim() }]); setNeu({ ...neu, n: '' }); }} sx={{ p: 3, gap: 1.5, borderTop: 1, borderColor: 'divider', alignItems: { sm: 'center' }, flexWrap: 'wrap' }}><TextField id="new-food" size="small" label="Dodaj namirnicu" value={neu.n} onChange={(e) => setNeu({ ...neu, n: e.target.value })} sx={{ flex: '1 1 180px' }} /><TextField id="new-cat" size="small" select label="Grupa" value={neu.c} onChange={(e) => setNeu({ ...neu, c: e.target.value })} sx={{ flex: '1 1 160px' }}>{CATS.map(([c]) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField><Pick label="Ocena nove namirnice" value={neu.s} onChange={(s) => setNeu({ ...neu, s })} /><Button type="submit" variant="outlined">Dodaj</Button></Stack></Card>
      </Stack>
    </Box></>);
}

const today = () => (dayjs().day() + 6) % 7;
const DayPick = ({ day, setDay, week, bad }) => <Stack direction="row" role="group" aria-label="Dan u nedelji" sx={{ gap: 1, mb: 3, overflowX: 'auto', p: '2px' }}>{DAYS.map((d, i) => { const on = i === day; return <ButtonBase key={d} aria-pressed={on} aria-label={d} onClick={() => setDay(i)} sx={{ flex: '1 0 60px', py: 1.25, borderRadius: 1.5, flexDirection: 'column', bgcolor: on ? 'text.primary' : 'background.neutral', color: on ? 'background.paper' : 'text.primary' }}><Typography variant="subtitle2"><Box component="span" sx={{ display: { xs: 'inline', md: 'none' } }}>{d.slice(0, 3)}</Box><Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>{d}</Box></Typography><Box sx={{ fontSize: 13, opacity: 0.8, minHeight: 20, display: 'flex', alignItems: 'center' }}>{bad?.(week[i]) ? <Icon i="solar:danger-triangle-bold" size={16} sx={{ color: 'warning.main' }} /> : i === today() ? 'danas' : ''}</Box></ButtonBase>; })}</Stack>;
const MealIcon = ({ m }) => <Box sx={(t) => ({ width: 48, height: 48, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: 'primary.main', bgcolor: alpha(t.palette.primary.main, 0.1) })}><Icon i={MEALS[m][1]} size={28} /></Box>;

export function MealsView({ client, plan, list }) {
  const [day, setDay] = useState(today); const meals = plan.week[day].map((x, m) => ({ ...x, m })).filter((x) => x.foods.length || x.note);
  const issue = (f) => planIssue(f, list, client);
  return <><DayPick day={day} setDay={setDay} week={plan.week} />
    <Card>{meals.map(({ m, foods, note }, i) => <Stack key={m} direction="row" sx={{ p: 3, gap: 2, borderTop: i ? '1px dashed' : 0, borderColor: 'divider' }}><MealIcon m={m} /><Box sx={{ minWidth: 0 }}><Typography variant="body2" sx={{ color: 'text.secondary' }}>{MEALS[m][0]}</Typography><Typography variant="subtitle1" component="h2">{foods.map((f, j) => <span key={f}>{j > 0 && (j === foods.length - 1 ? ' i ' : ', ')}<Box component="span" sx={issue(f) ? { textDecoration: 'line-through', color: 'text.secondary' } : undefined}>{j ? f[0].toLowerCase() + f.slice(1) : f}</Box></span>)}</Typography>{note && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, whiteSpace: 'pre-wrap' }}>{note}</Typography>}{foods.filter(issue).map((f) => <Label key={f} color="warning" sx={{ mt: 1, mr: 1, height: 'auto', py: 0.25, whiteSpace: 'normal' }}>Preskočite: {f.toLowerCase()}. {issue(f)}</Label>)}</Box></Stack>)}{!meals.length && <Empty icon="ph:fork-knife-duotone" title="Nema obroka za ovaj dan" />}</Card></>;
}

export function MealsAdmin({ client }) {
  const { db, save } = useStore(); const all = useLists(client.id); const list = all.find((l) => l.status === 'published') ?? all[0]; const plan = db.plans.find((p) => p.clientId === client.id); const [day, setDay] = useState(today); const [ask, setAsk] = useState(false);
  const ok = useMemo(() => (list ? split(list, client).ok : []), [list, client]); const opts = useMemo(() => { const seen = new Set(); return ok.filter((x) => x.s !== 'X' && !seen.has(x.n) && seen.add(x.n)).sort((a, b) => a.s === b.s ? a.n.localeCompare(b.n, 'sr') : a.s === 'P' ? -1 : 1); }, [ok]);
  const week = plan?.week ?? emptyWeek(); const issue = (f) => planIssue(f, list, client); const bad = week.flatMap((d, i) => d.flatMap((m, j) => m.foods.filter(issue).map((f) => ({ i, j, f }))));
  const put = (w, msg, extra) => save('plans', { status: 'draft', ...plan, id: plan?.id ?? uid('m'), clientId: client.id, week: w, updatedAt: dayjs().format('YYYY-MM-DD'), ...extra }, msg);
  const meal = (d, m, p) => put(week.map((x, i) => (i === d ? x.map((y, j) => (j === m ? { ...y, ...p } : y)) : x)));
  const suggest = () => put(suggestWeek(ok), 'Predlog za sedam dana je spreman');
  // Zamenjuje samo sporne namirnice, ostatak jelovnika ostaje
  const fix = () => { const s = suggestWeek(ok); put(week.map((d, i) => d.map((m, j) => { if (!m.foods.some(issue)) return m; const keep = m.foods.filter((f) => !issue(f)); const need = m.foods.length - keep.length; return { ...m, foods: [...keep, ...s[i][j].foods.filter((f) => !keep.includes(f)).slice(0, need)] }; })), 'Sporne namirnice su zamenjene'); };
  if (!list) return <Card><Empty icon="ph:fork-knife-duotone" title="Prvo je potrebna lista namirnica" text="Jelovnik se sastavlja od namirnica sa izveštaja klijenta." action={<Button variant="contained" onClick={() => go('uvoz-' + client.id)}>Učitaj izveštaj</Button>} /></Card>;
  const empty = !week.flat().some((m) => m.foods.length || m.note);
  return (<>
    <Stack direction="row" sx={{ gap: 1.5, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}><Label color={plan?.status === 'published' ? 'success' : 'default'}>{plan?.status === 'published' ? 'Klijent vidi' : 'Nacrt'}</Label><Typography variant="body2" sx={{ color: 'text.secondary', flexGrow: 1 }}>Po listi od {fmt(list.date)}</Typography>
      <Button variant="outlined" startIcon={<Icon i="ph:magic-wand-duotone" />} onClick={() => (empty ? suggest() : setAsk(true))}>Predloži obroke</Button><Button variant={plan?.status === 'published' ? 'outlined' : 'contained'} disabled={empty} onClick={() => put(week, plan?.status === 'published' ? 'Jelovnik je vraćen u nacrt' : 'Jelovnik je poslat klijentu', { status: plan?.status === 'published' ? 'draft' : 'published' })}>{plan?.status === 'published' ? 'Vrati u nacrt' : 'Pošalji klijentu'}</Button></Stack>
    {bad.length > 0 && <Alert severity="warning" sx={{ mb: 3, borderRadius: 1.5, alignItems: 'center' }} action={<Button size="small" variant="soft" onClick={fix}>Zameni</Button>}>Ne odgovara trenutnoj listi: {bad.map((b) => `${b.f.toLowerCase()} (${DAYS[b.i].toLowerCase()})`).join(', ')}.</Alert>}
    <DayPick day={day} setDay={setDay} week={week} bad={(d) => d.some((m) => m.foods.some(issue))} />
    <Card>{MEALS.map(([t], m) => { const x = week[day][m]; return <Stack key={t} direction="row" sx={{ p: { xs: 2, sm: 3 }, gap: 2, borderTop: m ? '1px dashed' : 0, borderColor: 'divider' }}><Box sx={{ display: { xs: 'none', sm: 'block' } }}><MealIcon m={m} /></Box><Stack sx={{ flexGrow: 1, minWidth: 0, gap: 1.5 }}><Typography variant="subtitle1" component="h2">{t}</Typography>
      <Autocomplete id={`meal-${day}-${m}`} multiple freeSolo options={opts} value={x.foods} getOptionLabel={(o) => o.n ?? o} isOptionEqualToValue={(o, v) => o.n === v} groupBy={(o) => STATUS[o.s].label} onChange={(_, v) => meal(day, m, { foods: [...new Set(v.map((y) => (y.n ?? y).trim()).filter(Boolean))] })} renderValue={(v, p) => v.map((f, i) => { const { key, ...o } = p({ index: i }); const w = issue(f); return <Chip key={key} {...o} label={f} color={w ? 'warning' : 'default'} title={w || undefined} icon={w ? <Icon i="solar:danger-triangle-bold" size={16} /> : undefined} />; })} renderInput={(p) => <TextField {...p} label="Namirnice" />} />
      <TextField id={`note-${day}-${m}`} key={day + '-' + m + x.note} size="small" label="Količina i priprema" defaultValue={x.note} multiline onBlur={(e) => e.target.value !== x.note && meal(day, m, { note: e.target.value })} /></Stack></Stack>; })}</Card>
    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 3 }}>Predlog se sastavlja od pozitivnih i neutralnih namirnica, bez alergena. Količine i kombinacije određuje nutricionista.</Typography>
    <Confirm open={ask} title="Novi predlog obroka" action="Zameni jelovnik" onClose={() => setAsk(false)} onOk={suggest}>Predlog zamenjuje svih sedam dana, uključujući vaše napomene.</Confirm>
  </>);
}
