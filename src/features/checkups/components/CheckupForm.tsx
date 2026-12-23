import { useState } from 'react';
import { Alert, Autocomplete, Box, Button, Card, Chip, Divider, IconButton, InputAdornment, MenuItem, Slider, Stack, TextField, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { ItemsEditor, useCurrentPlan } from '@/features/care-plan';
import { GOODS } from '@/shared/config/features';
import { bmi, bmiClass, fmt, full, num, parse } from '@/shared/lib/format';
import { fold } from '@/shared/lib/text';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { DateField, Delta, Grid, Head, Icon, Label, Section } from '@/shared/ui';
import { ACTIVITY, APPETITE, DIGESTION, GIRTHS, LAB_UNITS, METRICS, NUMS, SCALE, SYMPTOMS } from '../constants';
import { useHistory } from '../hooks/useHistory';
import type { Checkup, Client, Lab, MeasureKey, Measures } from '@/types';

/** Pregled u formi: brojevi su tekst dok se kucaju (sa zarezom) */
type Draft = Omit<Checkup, MeasureKey | 'id' | 'clientId'> & Partial<Pick<Checkup, 'id' | 'clientId'>> & Record<MeasureKey, string>;
type Base = Omit<Checkup, MeasureKey | 'id' | 'clientId'> & Measures;
import type { FormEvent } from 'react';

export function CheckupForm({ client, checkup }: { client: Client; checkup?: Checkup }) {
  const { db, save } = useStore(); const history = useHistory(client.id); const current = useCurrentPlan(client);
  const [v, setV] = useState<Draft>(() => {
    const b: Base = checkup ?? { date: dayjs().format('YYYY-MM-DD'), type: history.length ? 'Kontrolni pregled' : 'Prvi pregled', mode: 'Uživo', activity: '', digestion: '', appetite: '', energy: 3, stress: 3, adherence: history.length ? 80 : 0, symptoms: [], labs: [], observations: '', plan: '', next: '', items: [] };
    return { ...b, ...Object.fromEntries(NUMS.map((k) => [k, b[k] == null ? '' : String(b[k]).replace('.', ',')])) } as unknown as Draft;
  });
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const set = (k: keyof Draft, x: unknown) => { setV((o) => ({ ...o, [k]: x })); if (err[k]) setErr((e) => ({ ...e, [k]: undefined })); };
  const prev = history.find((k) => k.id !== checkup?.id && k.date <= (v.date || '9')); const w = parse(v.weight); const m = bmi(w, client.height); const cls = bmiClass(m);
  const N = (k: MeasureKey, label: string, unit?: string) => <TextField key={k} id={'k-' + k} label={label} value={v[k]} onChange={(e) => set(k, e.target.value)} error={!!err[k]} helperText={err[k] || (prev?.[k] != null ? `Prethodno: ${num(prev[k])}` : undefined)} fullWidth slotProps={{ htmlInput: { inputMode: 'decimal' }, input: { endAdornment: unit && <InputAdornment position="end">{unit}</InputAdornment> } }} />;
  const S = (k: 'type' | 'mode' | 'activity' | 'appetite' | 'digestion', label: string, opts: string[]) => <TextField id={'k-' + k} select label={label} value={v[k] || ''} onChange={(e) => set(k, e.target.value)} fullWidth>{opts.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}</TextField>;
  const R = (k: 'energy' | 'stress', label: string) => <Box><Stack direction="row" sx={{ justifyContent: 'space-between' }}><Typography variant="subtitle2" id={'l-' + k}>{label}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{SCALE[k][v[k] - 1]}</Typography></Stack><Slider aria-labelledby={'l-' + k} value={v[k]} min={1} max={5} marks onChange={(_, x) => set(k, x)} /></Box>;
  const lab = (i: number, p: Partial<Lab>) => set('labs', v.labs.map((l, j) => (j === i ? { ...l, ...p } : l)));
  const submit = (e: FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {};
    if (!v.date) er.date = 'Unesite datum'; if (!w || w < 20 || w > 400) er.weight = 'Unesite težinu u kilogramima';
    NUMS.forEach((k) => { if (v[k] !== '' && !/^\s*\d+([.,]\d+)?\s*$/.test(v[k])) er[k] = 'Samo broj'; });
    if (v.next && v.date && v.next <= v.date) er.next = 'Mora biti posle datuma pregleda';
    setErr(er);
    if (Object.keys(er).length) { document.getElementById('k-' + Object.keys(er)[0])?.focus(); return; }
    const id = checkup?.id || uid('k');
    save('checkups', { ...v, ...Object.fromEntries(NUMS.map((k) => [k, parse(v[k])])), labs: v.labs.filter((l) => l.name && l.value), id, clientId: client.id } as unknown as Checkup, 'Pregled je sačuvan');
    // Najnoviji pregled određuje trenutni plan klijenta
    if (!history.some((k) => k.id !== id && k.date > v.date)) save('clients', { id: client.id, programIds: [...new Set([...v.items.filter((x) => x.kind === 'program').map((x) => x.programId!), ...(checkup ? client.programIds.filter((p) => !checkup.items.some((x) => x.programId === p)) : [])])] });
    v.items.filter((x) => x.kind === 'product' && !db.products.some((p) => fold(p.name) === fold(x.name))).forEach((x, i) => save('products', { id: uid('r') + i, name: x.name, type: x.type, use: x.use, when: x.when, length: x.length, note: '' }));
    go(`klijent-${client.id}`);
  };
  const rows: [string, MeasureKey, string][] = [['Težina', 'weight', 'kg'], ['Masno tkivo', 'fat', '%'], ['Mišićna masa', 'muscle', 'kg'], ['Struk', 'waist', 'cm'], ['Kukovi', 'hips', 'cm']];
  const wh = parse(v.waist) && parse(v.hips) ? parse(v.waist)! / parse(v.hips)! : null;
  return (<form onSubmit={submit} noValidate onKeyDown={(e) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault(); /* Enter bira stavku, ne šalje formu */ }}>
    <Head back={'klijent-' + client.id} title={checkup ? 'Izmena pregleda' : 'Novi pregled'} crumbs={[['Klijenti', 'klijenti'], [full(client), 'klijent-' + client.id], [checkup ? fmt(checkup.date) : 'Novi pregled']]} />
    {(client.allergies.length > 0 || client.conditions) && <Alert severity="warning" sx={{ mb: 3, borderRadius: 1.5 }}>{[client.allergies.length && `Alergije: ${client.allergies.join(', ')}`, client.conditions].filter(Boolean).join('. ')}</Alert>}
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 300px' }, alignItems: 'start' }}>
      <Stack sx={{ gap: 3 }}>
        <Section title="Osnovno"><Grid min={180}><DateField label="Datum pregleda" value={v.date} onChange={(d) => set('date', d)} error={!!err.date} helperText={err.date} />{S('type', 'Vrsta pregleda', ['Prvi pregled', 'Kontrolni pregled', 'Završni pregled'])}{S('mode', 'Način', ['Uživo', 'Online'])}</Grid></Section>
        <Section title="Telesni sastav" sub="Obavezna je samo težina">{<Grid min={180}>{METRICS.map((x) => N(x.k, x.label + (x.k === 'weight' ? ' *' : ''), x.unit))}</Grid>}</Section>
        <Section title="Obimi"><Grid min={180}>{GIRTHS.map((x) => N(x.k, x.label, x.unit))}</Grid></Section>
        <Section title="Opšte stanje"><Grid min={180}>{N('sys', 'Pritisak, gornji', 'mmHg')}{N('dia', 'Pritisak, donji', 'mmHg')}{N('pulse', 'Puls', 'u min')}{N('sleep', 'San', 'h/noć')}{N('waterIntake', 'Unos vode', 'l/dan')}{S('activity', 'Fizička aktivnost', ACTIVITY)}</Grid><Grid min={240} gap={4} sx={{ mt: 3 }}>{R('energy', 'Energija')}{R('stress', 'Stres')}</Grid></Section>
        <Section title="Ishrana i tegobe"><Grid min={180}>{N('meals', 'Obroka dnevno')}{S('appetite', 'Apetit', APPETITE)}{S('digestion', 'Varenje', DIGESTION)}</Grid>
          <Box sx={{ mt: 3 }}><Stack direction="row" sx={{ justifyContent: 'space-between' }}><Typography variant="subtitle2" id="l-adh">Pridržavanje programa</Typography><Typography variant="subtitle2">{v.adherence} %</Typography></Stack><Slider aria-labelledby="l-adh" value={v.adherence} step={5} onChange={(_, x) => set('adherence', x)} /></Box>
          <Typography variant="subtitle2" sx={{ mt: 2, mb: 1.5 }}>Tegobe od prošlog pregleda</Typography><Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>{SYMPTOMS.map((s) => { const on = v.symptoms.includes(s); return <Chip key={s} label={s} aria-pressed={on} clickable onClick={() => set('symptoms', on ? v.symptoms.filter((x) => x !== s) : [...v.symptoms, s])} color={on ? 'primary' : 'default'} variant={on ? 'filled' : 'outlined'} />; })}</Stack></Section>
        <Section title="Laboratorijski nalazi" sub="Opciono" action={<Button size="small" variant="soft" startIcon={<Icon i="solar:add-circle-bold" size={18} />} onClick={() => set('labs', [...v.labs, { name: '', value: '', unit: '' }])}>Dodaj nalaz</Button>}>
          {v.labs.length ? <Stack sx={{ gap: 2 }}>{v.labs.map((l, i) => <Stack key={i} direction="row" sx={{ gap: 1, alignItems: 'center' }}><Autocomplete freeSolo fullWidth options={Object.keys(LAB_UNITS)} inputValue={l.name} onInputChange={(_, x) => lab(i, { name: x, ...(LAB_UNITS[x] && { unit: LAB_UNITS[x] }) })} renderInput={(p) => <TextField {...p} label="Analiza" />} /><TextField label="Vrednost" value={l.value} onChange={(e) => lab(i, { value: e.target.value })} sx={{ minWidth: 90, flex: 1 }} /><TextField label="Jedinica" value={l.unit} onChange={(e) => lab(i, { unit: e.target.value })} sx={{ minWidth: 90, flex: 1 }} /><IconButton aria-label="Ukloni nalaz" onClick={() => set('labs', v.labs.filter((_, j) => j !== i))}><Icon i="solar:trash-bin-trash-bold" /></IconButton></Stack>)}</Stack> : <Typography variant="body2" sx={{ color: 'text.secondary' }}>Nema unetih nalaza.</Typography>}
        </Section>
        <Section title="Šta klijent dobija" sub={`Programi, preparati${GOODS ? ', prirodni proizvodi' : ''} i sve ostalo sa ove kontrole. Klijent ovo vidi kao svoj plan.`}><ItemsEditor items={v.items} onChange={(x) => set('items', x)} client={client} previous={checkup ? prev?.items : current.items} /></Section>
        <Section title="Zapažanja i preporuke"><Stack sx={{ gap: 2.5 }}><TextField id="k-observations" label="Interna zapažanja" helperText="Vidi samo admin" multiline minRows={3} value={v.observations} onChange={(e) => set('observations', e.target.value)} /><TextField id="k-plan" label="Preporuke za klijenta" helperText="Klijent ovo vidi u svom prostoru" multiline minRows={3} value={v.plan} onChange={(e) => set('plan', e.target.value)} />
          <Grid min={240}><DateField label="Sledeća kontrola" value={v.next} onChange={(d) => set('next', d)} error={!!err.next} helperText={err.next} /></Grid></Stack></Section>
      </Stack>
      <Card sx={{ position: { md: 'sticky' }, top: { md: 84 }, p: 3 }}>
        <Typography variant="h6" component="h2">Sažetak</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>{prev ? `U odnosu na ${fmt(prev.date)}` : 'Prvo merenje'}</Typography>
        <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1.5, flexWrap: 'wrap' }}><Typography variant="h3" component="p">{num(m)}</Typography><Typography variant="subtitle2">BMI</Typography>{cls && <Label color={cls[1]}>{cls[0]}</Label>}</Stack>
        <Box aria-hidden sx={{ position: 'relative', height: 8, borderRadius: 1, my: 2, display: 'flex', overflow: 'visible', gap: '2px' }}>{[[3.5, 'info'], [6.5, 'success'], [5, 'warning'], [10, 'error']].map(([f, c]) => <Box key={c} sx={{ flex: f, bgcolor: `${c}.main`, borderRadius: 1 }} />)}{m && <Box sx={{ position: 'absolute', top: -4, left: `${Math.min(100, Math.max(0, (m - 15) / 25 * 100))}%`, width: 4, height: 16, ml: '-2px', borderRadius: 1, bgcolor: 'text.primary', outline: 2, outlineColor: 'background.paper' }} />}</Box>
        <Divider sx={{ my: 2, borderStyle: 'dashed' }} />
        <Stack sx={{ gap: 1.5 }}>{rows.map(([t, k, u]) => <Stack key={k} direction="row" sx={{ justifyContent: 'space-between', gap: 1, typography: 'body2' }}><Box sx={{ color: 'text.secondary' }}>{t}</Box><Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}><b>{parse(v[k]) != null ? `${num(parse(v[k]))} ${u}` : '–'}</b><Delta now={parse(v[k])} prev={prev?.[k]} /></Stack></Stack>)}<Stack direction="row" sx={{ justifyContent: 'space-between', typography: 'body2' }}><Box sx={{ color: 'text.secondary' }}>Odnos struk/kukovi</Box><b>{num(wh, 2)}</b></Stack></Stack>
        <Stack sx={{ mt: 3, gap: 1 }}><Button type="submit" variant="contained" size="large">Sačuvaj pregled</Button><Button variant="outlined" size="large" onClick={() => go('klijent-' + client.id)}>Otkaži</Button></Stack>
      </Card>
    </Box>
  </form>);
}
