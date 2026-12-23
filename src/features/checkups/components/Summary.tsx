import { Box, Card, Typography } from '@mui/material';
import { bmi, bmiClass, num } from '@/shared/lib/format';
import { Delta, Grid, Icon, Label } from '@/shared/ui';
import type { Checkup, Client } from '@/types';
import type { LabelColor, Tone } from '@/types';

/** [naziv, vrednost, prethodna, jedinica, ikonica, boja, oznaka] */
type SummaryCard = [string, number | null | undefined, number | null | undefined, string, string, Tone, ([string, LabelColor] | null)?];

export function Summary({ client, list }: { client: Client; list: Checkup[] }) {
  const [a, b] = list; if (!a) return null; const m = bmi(a.weight, client.height); const cls = bmiClass(m);
  const cards: SummaryCard[] = [['Težina', a.weight, b?.weight, 'kg', 'solar:scale-bold-duotone', 'primary'], ['BMI', m, b && bmi(b.weight, client.height), '', 'solar:body-bold-duotone', 'info', cls], ['Masno tkivo', a.fat, b?.fat, '%', 'solar:heart-pulse-bold-duotone', 'warning'], ['Struk', a.waist, b?.waist, 'cm', 'solar:ruler-bold-duotone', 'secondary']];
  return <Grid min={200} gap={3}>{cards.map(([t, v, p, u, i, c, l]) => <Card key={t} sx={{ p: 3, display: 'flex', justifyContent: 'space-between', gap: 1 }}><Box><Typography variant="subtitle2">{t}</Typography><Typography variant="h3" component="p" sx={{ my: 0.5 }}>{num(v)} <Box component="span" sx={{ fontSize: 18 }}>{v != null && u}</Box></Typography>{l ? <Label color={l[1]}>{l[0]}</Label> : <Delta now={v} prev={p} unit={u} />}</Box><Icon i={i} size={44} sx={{ color: `${c}.main` }} /></Card>)}</Grid>;
}
