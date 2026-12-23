import { useState } from 'react';
import { Box, Button, Card, Stack, Typography } from '@mui/material';
import { iso } from '@/shared/lib/date';
import { clone } from '@/shared/lib/object';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { Confirm, Empty, Grid, Head, Icon, Info, menuIcons, RowMenu, Tile } from '@/shared/ui';
import { asked } from '../lib/questions';
import { ResponsesTable } from './ResponsesTable';
import { SendDialog } from './SendDialog';
import type { Form } from '@/types';

export function Forms() {
  const { db, save, remove } = useStore(); const [send, setSend] = useState<Form | null>(null); const [del, setDel] = useState<Form | null>(null);
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => go('upitnik-' + uid('f'))}>Novi upitnik</Button>;
  const stat = (id: string) => { const a = db.responses.filter((r) => r.formId === id); return [a.length, a.filter((r) => r.status === 'done').length]; };
  const resp = [...db.responses].sort((a, b) => +(a.status === 'done') - +(b.status === 'done') || b.sentAt.localeCompare(a.sentAt));
  return (<>
    <Head title="Upitnici" crumbs={[['Praksa'], ['Upitnici']]} action={btn} />
    {db.forms.length ? <Grid min={300} gap={3}>{db.forms.map((f) => { const [s, d] = stat(f.id); return <Card key={f.id} onClick={() => go('upitnik-' + f.id)} sx={{ p: 3, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}><Tile i="ph:clipboard-text-duotone" s={56} /><Box sx={{ mr: -1.5, mt: -1 }}><RowMenu label={`Opcije za ${f.name}`} items={[['Izmeni', menuIcons.edit, () => go('upitnik-' + f.id)], ['Pošalji klijentu', 'ph:paper-plane-tilt-duotone', () => setSend(f)], ['Napravi kopiju', menuIcons.copy, () => save('forms', { ...clone(f), id: uid('f'), name: f.name + ' (kopija)', updatedAt: iso() }, 'Kopija je napravljena')], ['Obriši', menuIcons.del, () => setDel(f), true]]} /></Box></Stack>
      <Typography variant="subtitle1">{f.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2, flexGrow: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{f.desc || 'Bez uvodne poruke'}</Typography>
      <Stack direction="row" sx={{ pt: 2, gap: 2, borderTop: '1px dashed', borderColor: 'divider', justifyContent: 'space-between', alignItems: 'center' }}><Info label="Pitanja">{asked(f.questions).length}</Info><Info label="Poslato">{s || '0'}</Info><Info label="Popunjeno">{d || '0'}</Info><Button size="small" variant="soft" onClick={(e) => { e.stopPropagation(); setSend(f); }}>Pošalji</Button></Stack>
    </Card>; })}</Grid> : <Card><Empty icon="ph:clipboard-text-duotone" title="Još nema upitnika" text="Napravite upitnik jednom, pa ga šaljite klijentima pre pregleda ili kontrole." action={btn} /></Card>}
    <Card sx={{ mt: 3 }}><Box sx={{ p: 3 }}><Typography variant="h6" component="h2">Poslati upitnici</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>Prvo oni koji čekaju odgovor.</Typography></Box>{resp.length ? <ResponsesTable rows={resp} showClient /> : <Empty icon="ph:paper-plane-tilt-duotone" title="Još ništa nije poslato" />}</Card>
    {send && <SendDialog form={send} onClose={() => setSend(null)} />}
    <Confirm open={!!del} title="Brisanje upitnika" onClose={() => setDel(null)} onOk={() => remove('forms', del!.id, 'Upitnik je obrisan')}>Obrisaćete upitnik <b>{del?.name}</b>. Već poslati upitnici i odgovori klijenata ostaju sačuvani.</Confirm>
  </>);
}
