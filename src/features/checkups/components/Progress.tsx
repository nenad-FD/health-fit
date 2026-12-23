import { useState } from 'react';
import { ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { LineChart } from '@mui/x-charts/LineChart';
import { fmt, num } from '@/shared/lib/format';
import { Section } from '@/shared/ui';
import { GIRTHS, METRICS } from '../constants';
import type { Checkup } from '@/types';
import type { MeasureKey } from '@/types';

export function Progress({ list }: { list: Checkup[] }) {
  const t = useTheme(); const [k, setK] = useState<MeasureKey>('weight'); const opts = [METRICS[0], METRICS[1], GIRTHS[0]]; const m = opts.find((o) => o.k === k)!;
  const data = [...list].reverse().filter((x) => x[k] != null);
  if (list.length < 2) return null;
  const v = data.map((x) => x[k] as number); const pad = Math.max(1, (Math.max(...v) - Math.min(...v)) * 0.25);
  return (
    <Section title="Napredak" sub={`${m.label} po pregledima`} action={<ToggleButtonGroup exclusive value={k} onChange={(_, x) => x && setK(x)} aria-label="Merenje">{opts.map((o) => <ToggleButton key={o.k} value={o.k}>{o.k === 'fat' ? 'Masti' : o.label}</ToggleButton>)}</ToggleButtonGroup>}>
      {data.length > 1 ? <LineChart height={260} hideLegend margin={{ left: 0, right: 36, top: 16, bottom: 0 }} grid={{ horizontal: true }} series={[{ data: v, label: m.label, color: t.palette.primary.main, area: true, showMark: true, curve: 'monotoneX', valueFormatter: (x) => `${num(x)} ${m.unit}` }]} xAxis={[{ scaleType: 'point', data: data.map((x) => fmt(x.date, 'DD.MM.YY.')), disableLine: true, disableTicks: true }]} yAxis={[{ min: Math.floor(Math.min(...v) - pad), max: Math.ceil(Math.max(...v) + pad), width: 40, disableLine: true, disableTicks: true, tickNumber: 4, valueFormatter: (x: number | null) => num(x) }]}
        sx={{ '& .MuiAreaElement-root': { fillOpacity: 0.12 }, '& .MuiLineElement-root': { strokeWidth: 2.5 }, '& .MuiChartsGrid-line': { strokeDasharray: 3, stroke: t.palette.divider }, '& .MuiChartsAxis-tickLabel': { fill: `${t.palette.text.secondary} !important`, fontSize: '13px !important' } }} /> : <Typography sx={{ color: 'text.secondary' }}>Nema dovoljno merenja za prikaz.</Typography>}
    </Section>
  );
}
