import { useState } from 'react';
import { Alert, Box, Button, Card, Stack, Typography } from '@mui/material';
import { fmt, full } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Confirm, Empty, Face, Head, Icon, Info, menuIcons, RowMenu } from '@/shared/ui';
import { answered, asked } from '../lib/questions';
import { FormFill } from './FormFill';
import { Status } from './ResponseStatus';

// Odgovori klijenta, za admina
export function ResponseView({ id }: { id: string }) {
  const { db, save, remove } = useStore(); const r = db.responses.find((x) => x.id === id); const [del, setDel] = useState(false);
  if (!r) return <Card><Empty title="Upitnik nije pronađen" action={<Button variant="contained" onClick={() => go('upitnici')}>Nazad na upitnike</Button>} /></Card>;
  const c = db.clients.find((x) => x.id === r.clientId); const back = c ? `klijent-${c.id}-upitnici` : 'upitnici'; const q = asked(r.questions); const n = q.filter((x) => answered(x, r.answers)).length;
  return (<>
    <Head back={back} title={r.name} crumbs={c ? [['Klijenti', 'klijenti'], [full(c), back], ['Upitnici', back], [r.name]] : [['Upitnici', 'upitnici'], [r.name]]} action={<><Button variant="outlined" startIcon={<Icon i="ri:printer-line" />} onClick={() => print()}>Štampaj</Button><RowMenu items={[r.status === 'done' && ['Vrati klijentu na dopunu', 'ph:note-pencil-duotone', () => save('responses', { id: r.id, status: 'progress', doneAt: '' }, 'Klijent ponovo može da menja odgovore')], ['Obriši', menuIcons.del, () => setDel(true), true]]} /></>} />
    <Card sx={{ p: 3, mb: 3 }}><Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: 'repeat(5, minmax(0,1fr))' }, alignItems: 'center' }}>
      {c && <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', gridColumn: { xs: '1 / -1', md: 'auto' } }}><Face p={c} /><Box sx={{ minWidth: 0 }}><Typography variant="subtitle2" noWrap>{full(c)}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>Klijent</Typography></Box></Stack>}
      <Info label="Status"><Status r={r} /></Info><Info label="Poslat">{fmt(r.sentAt)}</Info><Info label="Popunjen">{r.doneAt ? fmt(r.doneAt) : '–'}</Info><Info label="Odgovoreno">{n} od {q.length}</Info></Box></Card>
    {r.status !== 'done' && <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>{r.status === 'sent' ? 'Klijent još nije počeo da popunjava upitnik.' : 'Klijent je počeo da popunjava upitnik, ali ga još nije poslao. Ispod su odgovori do sada.'}</Alert>}
    <FormFill questions={r.questions} answers={r.answers} readOnly />
    <Confirm open={del} title="Brisanje upitnika" onClose={() => setDel(false)} onOk={() => { remove('responses', r.id, 'Upitnik je obrisan'); go(back); }}>Obrisaćete upitnik <b>{r.name}</b> sa svim odgovorima klijenta.</Confirm>
  </>);
}
