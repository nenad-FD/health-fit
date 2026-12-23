import { Box, Button, ButtonBase, Card, LinearProgress, Stack, Typography } from '@mui/material';
import { fmt } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Empty, Head, Icon, Tile } from '@/shared/ui';
import { answered, asked, questionsN } from '../lib/questions';

// Klijent: lista upitnika i popunjavanje
export function PortalForms({ clientId }: { clientId: string }) {
  const { db } = useStore(); const rows = db.responses.filter((r) => r.clientId === clientId); const todo = rows.filter((r) => r.status !== 'done').sort((a, b) => b.sentAt.localeCompare(a.sentAt)); const done = rows.filter((r) => r.status === 'done').sort((a, b) => b.doneAt!.localeCompare(a.doneAt!));
  return <>
    <Head title="Upitnici" crumbs={[['Moj prostor'], ['Upitnici']]} />
    {!rows.length && <Card><Empty icon="ph:clipboard-text-duotone" title="Nema upitnika" text="Kada vam nutricionista pošalje upitnik, pojaviće se ovde." /></Card>}
    {todo.length > 0 && <Stack sx={{ gap: 2, mb: 4 }}><Typography variant="h6" component="h2">Za popunjavanje</Typography>{todo.map((r) => { const q = asked(r.questions); const n = q.filter((x) => answered(x, r.answers)).length; return <Card key={r.id} sx={{ p: { xs: 2.5, sm: 3 }, display: 'flex', gap: 2.5, alignItems: 'center', flexWrap: 'wrap' }}>
      <Tile i="ph:clipboard-text-duotone" s={56} tone="warning" /><Box sx={{ flex: '1 1 240px', minWidth: 0 }}><Typography variant="subtitle1">{r.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>Poslat {fmt(r.sentAt)}, {questionsN(q.length)}{n ? `, odgovoreno ${n}` : ''}</Typography>{n > 0 && <LinearProgress variant="determinate" value={(n / q.length) * 100} sx={{ mt: 1.5, maxWidth: 320, height: 6, borderRadius: 3 }} />}</Box>
      <Button variant="contained" size="large" onClick={() => go('portal-upitnik-' + r.id)}>{n ? 'Nastavi' : 'Popuni'}</Button></Card>; })}</Stack>}
    {done.length > 0 && <><Typography variant="h6" component="h2" sx={{ mb: 2 }}>Poslati</Typography><Card>{done.map((r, i) => <ButtonBase key={r.id} onClick={() => go('portal-upitnik-' + r.id)} sx={{ width: 1, p: 2.5, gap: 2, justifyContent: 'flex-start', textAlign: 'left', borderTop: i ? '1px dashed' : 0, borderColor: 'divider', '&:hover': { bgcolor: 'action.hover' } }}><Tile i="ph:seal-check-duotone" s={44} tone="success" /><Box sx={{ flexGrow: 1 }}><Typography variant="subtitle2">{r.name}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>Poslato {fmt(r.doneAt)}</Typography></Box><Icon i="solar:alt-arrow-right-linear" sx={{ color: 'text.disabled' }} /></ButtonBase>)}</Card></>}
  </>;
}
