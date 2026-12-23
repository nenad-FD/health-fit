import { useMemo, useState } from 'react';
import { Alert, Box, Button, ButtonBase, Card, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { fmt } from '@/shared/lib/format';
import { fold } from '@/shared/lib/text';
import { Grid, Icon, Label, searchSlot } from '@/shared/ui';
import { CATS, changes, check, split, STATUS } from '../lib/report';
import { Food, foodsN, ulSx } from './Food';
import type { Client, FoodList, FoodStatus, Tone } from '@/types';
import type { CheckedFood } from '../lib/report';
import type { FoodCategory } from '../lib/report';

const Source = () => <Typography variant="body2" sx={{ color: 'text.secondary', mt: 3 }}>Lista je rezultat merenja uređajem za kvantnu medicinu. To nije medicinska dijagnoza niti test na alergije i intolerancije.</Typography>;
function StatusCards({ ok, value, onChange }: { ok: CheckedFood[]; value: FoodStatus; onChange: (s: FoodStatus) => void }) {
  return <Box role="group" aria-label="Ocena namirnica" sx={{ display: 'grid', gap: { xs: 1, sm: 3 }, gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>{(Object.entries(STATUS) as [FoodStatus, (typeof STATUS)[FoodStatus]][]).map(([k, s]) => { const on = k === value; return (
    <ButtonBase key={k} aria-pressed={on} onClick={() => onChange(k)} sx={(t) => ({ display: 'block', textAlign: 'left', p: { xs: 1.5, sm: 3 }, borderRadius: 2, bgcolor: alpha(t.palette[s.color].main, on ? 0.18 : 0.07), outline: on ? `2px solid ${t.palette[s.color].main}` : 'none', color: 'text.primary' })}>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}><Typography variant="h3" component="span">{ok.filter((x) => x.s === k).length}</Typography><Icon i={s.icon} size={32} sx={{ color: s.color + '.main' }} /></Stack>
      <Typography variant="subtitle2" sx={{ fontSize: { xs: 13, sm: 16 } }}>{s.label}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}>{s.hint}</Typography>
    </ButtonBase>); })}</Box>;
}
function CatCard({ cat: [name, icon, tone], items, color }: { cat: FoodCategory; items: CheckedFood[]; color: Tone }) {
  const [all, setAll] = useState(false); const shown = all || items.length <= 14 ? items : items.slice(0, 12);
  return <Card sx={{ p: 2.5, mb: 3, breakInside: 'avoid' }}>
    <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', mb: 2 }}><Box sx={(t) => ({ width: 44, height: 44, borderRadius: 1.5, display: 'grid', placeItems: 'center', flexShrink: 0, color: tone + '.main', bgcolor: alpha(t.palette[tone].main, 0.12) })}><Icon i={icon} size={26} /></Box><Box sx={{ minWidth: 0 }}><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.3 }}>{name}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{foodsN(items.length)}</Typography></Box></Stack>
    <Box component="ul" sx={ulSx}>{shown.map((x) => <Food key={x.n} x={x} color={color} />)}</Box>
    {items.length > shown.length || all ? <Button size="small" sx={{ mt: 1.5, ml: -1 }} onClick={() => setAll(!all)}>{all ? 'Prikaži manje' : `Prikaži još ${items.length - shown.length}`}</Button> : null}
  </Card>;
}
export function FoodsView({ client, list, prev, portal }: { client: Client; list: FoodList; prev?: FoodList; portal?: boolean }) {
  const [st, setSt] = useState<FoodStatus>('P'); const [q, setQ] = useState(''); const { ok, out } = useMemo(() => split(list, client), [list, client]); const diff = useMemo(() => changes(prev, list).filter((x) => !check(x, client).hide), [prev, list, client]);
  const hits = q.trim().length > 1 ? ok.filter((x) => fold(x.n).includes(fold(q))) : null; const al = out.filter((x) => x.al); const tox = out.filter((x) => x.toxic);
  const alHit = hits && al.some((x) => fold(x.n).includes(fold(q)));
  return (<>
    {al.length > 0 && <Alert severity="warning" sx={{ mb: 3, borderRadius: 1.5 }}>{portal ? `Zbog alergije (${client.allergies.join(', ').toLowerCase()}) neke namirnice nisu na listi. Nemojte ih jesti, bez obzira na ocenu uređaja.` : `Alergije klijenta (${client.allergies.join(', ').toLowerCase()}): sakriveno je ${foodsN(al.length)} sa izveštaja.`}</Alert>}
    <TextField id="food-search" fullWidth placeholder={portal ? 'Da li mogu da jedem…' : 'Pretraži namirnice'} value={q} onChange={(e) => setQ(e.target.value)} slotProps={searchSlot('Pretraži namirnice')} sx={{ mb: 3, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: 1.5 } }} />
    {hits ? <Card sx={{ p: 1 }}>{alHit && <Alert severity="error" sx={{ m: 1, borderRadius: 1 }}>Neki rezultati su izostavljeni zbog alergije.</Alert>}{hits.slice(0, 40).map((x) => <Stack key={x.c + x.n} direction="row" sx={{ p: 1.5, gap: 2, justifyContent: 'space-between', alignItems: 'center' }}><Box sx={{ minWidth: 0 }}><Typography variant="subtitle2">{x.n}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>{x.c}{x.why && `. ${x.why}`}</Typography></Box><Label color={STATUS[x.s].color}><Icon i={STATUS[x.s].icon} size={15} />{STATUS[x.s].label}</Label></Stack>)}{!hits.length && <Typography sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>„{q}“ nije na listi.{portal && ' Pitajte nutricionistu.'}</Typography>}</Card> : <>
      <StatusCards ok={ok} value={st} onChange={setSt} />
      {diff.length > 0 && <Card sx={{ mt: 3, p: 3 }}><Typography variant="h6" component="h2">Promene od {fmt(prev!.date)}</Typography><Grid min={250} gap={1.5} sx={{ mt: 2, columnGap: 5 }}>{diff.slice(0, 12).map((x) => <Stack key={x.n} direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}><Typography variant="subtitle2">{x.n}</Typography><Stack direction="row" sx={{ gap: 0.5, alignItems: 'center', color: 'text.secondary', typography: 'caption' }}>{STATUS[x.from!].label}<Icon i="ri:arrow-right-line" size={14} /><Label color={STATUS[x.s].color}>{STATUS[x.s].label}</Label></Stack></Stack>)}</Grid>{diff.length > 12 && <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>I još {diff.length - 12}.</Typography>}</Card>}
      <Box sx={{ mt: 3, columnGap: 3, columnCount: { xs: 1, sm: 2, lg: 3 } }}>{CATS.map((c) => [c, ok.filter((x) => x.s === st && x.c === c[0])] as const).filter(([, a]) => a.length).map(([c, a]) => <CatCard key={st + c[0]} cat={c} items={a} color={STATUS[st].color} />)}</Box>
    </>}
    {!portal && tox.length > 0 && <Card sx={{ p: 3, mt: 1 }}><Typography variant="h6" component="h2">Sakriveno od klijenta</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>Biljke sa izveštaja koje su otrovne ili rizične za unos. Vidljivost menjate kroz izmenu liste.</Typography><Box component="ul" sx={ulSx}>{tox.map((x) => <Food key={x.c + x.n} x={x} />)}</Box></Card>}
    <Source />
  </>);
}
