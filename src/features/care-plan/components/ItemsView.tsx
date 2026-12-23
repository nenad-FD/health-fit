import { Box, Button, Stack, Typography } from '@mui/material';
import { Pack } from '@/features/goods';
import { GOODS } from '@/shared/config/features';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Icon, Label } from '@/shared/ui';
import { KINDS, PROGRAM } from '../constants';
import { days } from '../lib';
import { ItemIcon } from './ItemIcon';
import type { PlanItem } from '@/types';

export function ItemsView({ items, portal }: { items: PlanItem[]; portal?: boolean }) {
  const { db } = useStore();
  const list = items.map((x) => ({ ...x, p: x.kind === 'program' ? db.programs.find((p) => p.id === x.programId) : null, g: GOODS && x.kind === 'good' ? db.goods.find((g) => g.id === x.goodId) : null })).filter((x) => x.kind !== 'good' || x.g).filter((x) => x.kind !== 'program' || (x.p && (!portal || x.p.status === 'published')));
  if (!list.length) return <Typography variant="body2" sx={{ color: 'text.secondary' }}>Nema dodeljenih stavki.</Typography>;
  return <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>{list.map((x, i) => <Stack key={x.id} component="li" direction="row" sx={{ py: 2, gap: 2, borderTop: i ? '1px dashed' : 0, borderColor: 'divider', '&:first-of-type': { pt: 0 }, '&:last-of-type': { pb: 0 } }}>
    {x.g ? <Box sx={{ width: 48, flexShrink: 0 }}><Pack g={x.g} h={48} r={1.5} /></Box> : <ItemIcon t={x.p ? PROGRAM : KINDS[x.type!] ?? KINDS.Ostalo} />}
    <Box sx={{ flexGrow: 1, minWidth: 0 }}><Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center' }}><Typography variant="subtitle1" component="h3">{x.p?.name ?? x.g?.name ?? x.name}</Typography><Label color={x.p ? 'primary' : 'default'}>{x.p ? 'Program' : x.g ? x.g.cat : x.type}</Label>{x.p?.status === 'draft' && <Label color="warning">Nacrt, klijent ga ne vidi</Label>}</Stack>
      {x.p ? <Typography variant="body2" sx={{ color: 'text.secondary' }}>{[days(x.p), x.p.desc].filter(Boolean).join('. ')}</Typography> : x.g ? <Typography variant="body2" sx={{ color: 'text.secondary' }}>{x.g.replaces ? `Umesto: ${x.g.replaces.toLowerCase()}` : x.g.desc}</Typography> : <>
        {x.use && <Typography variant="body2" sx={{ mt: 0.25 }}>{x.use}</Typography>}
        {((x.when?.length ?? 0) > 0 || x.length) && <Stack direction="row" sx={{ gap: 0.75, mt: 1, flexWrap: 'wrap' }}>{x.when?.map((w) => <Label key={w} color="info"><Icon i="ph:clock-duotone" size={15} />{w}</Label>)}{x.length && <Label><Icon i="ph:calendar-blank-duotone" size={15} />{x.length}</Label>}</Stack>}</>}
      {x.note && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.75, whiteSpace: 'pre-wrap' }}>{x.note}</Typography>}
      {x.g && portal && !list.slice(i + 1).some((y) => y.g) && <Button size="small" variant="outlined" sx={{ mt: 1.5 }} onClick={() => go('portal-dom')}>Otvori Moj dom</Button>}
      {x.p && <Button size="small" variant="outlined" sx={{ mt: 1.5 }} onClick={() => go((portal ? 'portal-program-' : 'program-') + x.p!.id)}>Otvori program</Button>}</Box></Stack>)}</Box>;
}
