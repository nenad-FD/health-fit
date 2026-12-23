import { useState } from 'react';
import { Box, Button, Card, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, LinearProgress, Stack, Typography } from '@mui/material';
import { useCurrentPlan } from '@/features/care-plan';
import { Catalog, Details, goodAllergy, GoodCard, Pack } from '@/features/goods';
import { useStore } from '@/shared/store/store';
import { Empty, Head, Icon, Label } from '@/shared/ui';
import type { Client } from '@/types';
import type { Good } from '@/types';

export function Home({ client }: { client: Client }) {
  const { db, save } = useStore(); const [open, setOpen] = useState<Good | null>(null); const { items } = useCurrentPlan(client); const used = client.swapped ?? [];
  const toggle = (id: string) => save('clients', { id: client.id, swapped: used.includes(id) ? used.filter((x) => x !== id) : [...used, id] });
  const rec = items.filter((x) => x.kind === 'good').map((x) => ({ ...x, g: db.goods.find((g) => g.id === x.goodId)! })); const done = rec.filter((x) => used.includes(x.goodId)).length;
  const sorted = [...db.goods].sort((a, b) => +!!goodAllergy(a, client) - +!!goodAllergy(b, client));
  return <><Head title="Moj dom" crumbs={[['Moj prostor'], ['Prirodni proizvodi']]} />
    {rec.length > 0 && <Card sx={{ p: 3, mb: 5 }}><Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 2, flexWrap: 'wrap' }}><Typography variant="h6" component="h2">Zamene koje vam je nutricionista preporučio</Typography><Typography variant="subtitle2">{done} od {rec.length}</Typography></Stack><LinearProgress variant="determinate" aria-label="Zamenjeno" value={done / rec.length * 100} sx={{ height: 8, borderRadius: 1, mt: 1.5, mb: 1 }} />
      {rec.map((x, i) => { const on = used.includes(x.goodId); const al = goodAllergy(x.g, client); return <Stack key={x.id} direction="row" sx={{ py: 1.5, gap: { xs: 1, sm: 2 }, alignItems: 'center', borderTop: i ? '1px dashed' : 0, borderColor: 'divider' }}><Checkbox checked={on} onChange={() => toggle(x.goodId)} slotProps={{ input: { 'aria-label': `Zamenjeno: ${x.g.name}` } }} /><Box sx={{ width: 64, flexShrink: 0 }}><Pack g={x.g} h={64} r={1.5} /></Box>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="body2" sx={{ color: 'text.secondary' }}>{x.g.replaces && `Umesto: ${x.g.replaces.toLowerCase()}`}</Typography><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.35 }}>{x.g.name}</Typography>{x.note && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{x.note}</Typography>}{x.g.warn && <Stack direction="row" sx={{ gap: 0.75, mt: 0.5, typography: 'body2' }}><Icon i="solar:danger-triangle-bold" size={18} sx={{ color: 'warning.main', mt: '2px' }} />{x.g.warn}</Stack>}{al && <Label color="error" sx={{ mt: 0.5 }}>Alergija: {al.toLowerCase()}</Label>}</Box><IconButton aria-label={`Detalji: ${x.g.name}`} onClick={() => setOpen(x.g)}><Icon i="solar:info-circle-bold" size={24} /></IconButton></Stack>; })}</Card>}
    <Typography variant="h5" component="h2">Svi proizvodi</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 3, maxWidth: 640 }}>Izbor sa manje mirisa i kraćim sastavom, za stvari koje koristite svaki dan. Potrošite prvo ono što već imate.</Typography>
    <Catalog goods={sorted} card={(g) => <GoodCard key={g.id} g={g} onClick={() => setOpen(g)} allergy={goodAllergy(g, client)} used={used.includes(g.id)} />}><Card><Empty icon="ph:storefront-duotone" title="Katalog je još prazan" /></Card></Catalog>
    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 4 }}>I prirodni sastojci mogu da izazovu alergiju. Novi proizvod za kožu prvo probajte na maloj površini.</Typography>
    <Dialog open={!!open} onClose={() => setOpen(null)} fullWidth maxWidth="sm">{open && <><Pack g={open} h={220} /><DialogTitle sx={{ pb: 2 }}>{open.name}<Typography variant="body2" sx={{ color: 'text.secondary' }}>{open.brand}</Typography></DialogTitle><DialogContent><Details g={open} allergy={goodAllergy(open, client)} /></DialogContent><DialogActions><Button variant="outlined" onClick={() => setOpen(null)}>Zatvori</Button>{(!goodAllergy(open, client) || used.includes(open.id)) && <Button variant="contained" onClick={() => { toggle(open.id); setOpen(null); }}>{used.includes(open.id) ? 'Više ne koristim' : 'Koristim ovo'}</Button>}</DialogActions></>}</Dialog></>;
}
