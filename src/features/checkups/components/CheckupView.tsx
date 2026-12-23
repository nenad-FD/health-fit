import { Box, Button, Card, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { ItemsView } from '@/features/care-plan';
import { bmi, fmt, full, num } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Delta, Grid, Head, Icon, Info, Label, Section } from '@/shared/ui';
import { GIRTHS, METRICS, SCALE } from '../constants';
import { useHistory } from '../hooks/useHistory';
import type { Checkup, Client } from '@/types';
import type { MeasureKey } from '@/types';

export function CheckupView({ client, checkup: k, portal }: { client: Client; checkup: Checkup; portal?: boolean }) {
  const { db } = useStore(); const list = useHistory(client.id); const prev = list[list.findIndex((x) => x.id === k.id) + 1]; const rep = db.foodLists.find((l) => l.checkupId === k.id); const u = (x: number | string | null | undefined, s: string) => (x == null || x === '' ? '–' : `${num(x)} ${s}`);
  const all = [...METRICS, { k: 'bmi', label: 'BMI', unit: '' }, ...GIRTHS]; const val = (c: Checkup, key: string) => (key === 'bmi' ? bmi(c.weight, client.height) : c[key as MeasureKey]);
  return (<>
    <Head back={portal ? 'portal-pregledi' : 'klijent-' + client.id} title={`${k.type}, ${fmt(k.date)}`} crumbs={portal ? [['Moji pregledi', 'portal-pregledi'], [fmt(k.date)]] : [['Klijenti', 'klijenti'], [full(client), 'klijent-' + client.id], [fmt(k.date)]]} action={!portal && <Button variant="contained" startIcon={<Icon i="solar:pen-bold" size={18} />} onClick={() => go(`pregled-${client.id}-izmena-${k.id}`)}>Izmeni pregled</Button>} />
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.2fr) minmax(0,1fr)' }, alignItems: 'start' }}>
      <Card><Typography variant="h6" component="h2" sx={{ p: 3 }}>Merenja</Typography><TableContainer><Table size="small"><TableHead><TableRow><TableCell /><TableCell align="right">Sada</TableCell>{prev && <TableCell align="right" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Prethodno</TableCell>}{prev && <TableCell align="right">Promena</TableCell>}</TableRow></TableHead><TableBody>{all.filter((x) => val(k, x.k) != null).map((x) => <TableRow key={x.k}><TableCell>{x.label}</TableCell><TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{num(val(k, x.k))} {x.unit}</TableCell>{prev && <TableCell align="right" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'table-cell' } }}>{num(val(prev, x.k))}</TableCell>}{prev && <TableCell align="right"><Delta now={val(k, x.k)} prev={val(prev, x.k)} /></TableCell>}</TableRow>)}</TableBody></Table></TableContainer></Card>
      <Stack sx={{ gap: 3 }}>
        {(k.items.length > 0 || !portal) && <Section title={portal ? 'Vaš plan sa ovog pregleda' : 'Šta je klijent dobio'}><ItemsView items={k.items} portal={portal} /></Section>}
        <Section title="Preporuke"><Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{k.plan || 'Nema upisanih preporuka.'}</Typography></Section>
        {!portal && k.observations && <Section title="Interna zapažanja" sub="Klijent ovo ne vidi"><Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{k.observations}</Typography></Section>}
        {!portal && <Section title="Izveštaj sa uređaja"><Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>{rep ? `Lista namirnica od ${fmt(rep.date)}` : 'Nije dodat uz ovaj pregled.'}</Typography><Button variant="outlined" onClick={() => go(rep ? `klijent-${client.id}-namirnice` : `uvoz-${client.id}-${k.id}`)}>{rep ? 'Otvori namirnice' : 'Učitaj izveštaj'}</Button></Section>}
        <Section title="Opšte stanje i ishrana"><Grid min={140} gap={2.5}><Info label="Krvni pritisak">{k.sys && k.dia ? `${k.sys}/${k.dia} mmHg` : '–'}</Info><Info label="Puls">{u(k.pulse, 'u min')}</Info><Info label="San">{u(k.sleep, 'h')}</Info><Info label="Voda">{u(k.waterIntake, 'l/dan')}</Info><Info label="Energija">{SCALE.energy[k.energy - 1]}</Info><Info label="Stres">{SCALE.stress[k.stress - 1]}</Info><Info label="Aktivnost">{k.activity}</Info><Info label="Varenje">{k.digestion}</Info><Info label="Apetit">{k.appetite}</Info><Info label="Pridržavanje">{k.adherence ? `${k.adherence} %` : '–'}</Info></Grid>{k.symptoms.length > 0 && <Stack direction="row" sx={{ gap: 1, mt: 2.5, flexWrap: 'wrap' }}>{k.symptoms.map((s) => <Label key={s} color="warning">{s}</Label>)}</Stack>}</Section>
        {k.labs.length > 0 && <Section title="Laboratorijski nalazi"><Grid min={140}>{k.labs.map((l, i) => <Info key={i} label={l.name}>{l.value} {l.unit}</Info>)}</Grid></Section>}
      </Stack>
    </Box>
  </>);
}
