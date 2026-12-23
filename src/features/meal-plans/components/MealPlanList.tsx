import { useState } from 'react';
import { Box, Button, Card, Stack, TextField, Typography } from '@mui/material';
import { iso } from '@/shared/lib/date';
import { clone } from '@/shared/lib/object';
import { match } from '@/shared/lib/text';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { Confirm, Empty, Grid, Head, Icon, Info, menuIcons, RowMenu, searchSlot, Tile } from '@/shared/ui';
import { filled, weeksN } from '../lib/plan';
import { AssignDialog } from './AssignDialog';
import type { MealPlanTemplate } from '@/types';

// Biblioteka: šabloni planova i recepti koji se ponovo koriste
export function MealPlans() {
  const { db, save, remove } = useStore(); const [q, setQ] = useState(''); const [del, setDel] = useState<MealPlanTemplate | null>(null); const [assign, setAssign] = useState<MealPlanTemplate | null>(null);
  const count = (id: string) => new Set(db.plans.filter((p) => p.source === id).map((p) => p.clientId)).size;
  const list = db.mealPlans.filter((p) => match(p.name + ' ' + p.desc, q));
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => go('ishrana-' + uid('mp'))}>Novi plan</Button>;
  const menu = (p: MealPlanTemplate) => <RowMenu label={`Opcije za ${p.name}`} items={[['Izmeni', menuIcons.edit, () => go('ishrana-' + p.id)], ['Dodeli klijentu', 'ph:paper-plane-tilt-duotone', () => setAssign(p)], ['Napravi kopiju', menuIcons.copy, () => save('mealPlans', { ...clone(p), id: uid('mp'), name: p.name + ' (kopija)', updatedAt: iso() }, 'Kopija je napravljena')], ['Obriši', menuIcons.del, () => setDel(p), true]]} />;
  return (<>
    <Head title="Planovi ishrane" crumbs={[['Praksa'], ['Planovi ishrane']]} action={btn} />
    {db.mealPlans.length > 0 && <TextField id="mp-search" fullWidth placeholder="Pretraži planove" value={q} onChange={(e) => setQ(e.target.value)} slotProps={searchSlot('Pretraži planove')} sx={{ mb: 3, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: 1.5 } }} />}
    {list.length ? <Grid min={300} gap={3}>{list.map((p) => <Card key={p.id} onClick={() => go('ishrana-' + p.id)} sx={{ p: 3, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}><Tile i="ph:bowl-food-duotone" s={56} /><Box sx={{ mr: -1.5, mt: -1 }}>{menu(p)}</Box></Stack>
      <Typography variant="subtitle1">{p.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2, flexGrow: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.desc || 'Bez opisa'}</Typography>
      <Stack direction="row" sx={{ pt: 2, gap: 2, borderTop: '1px dashed', borderColor: 'divider', justifyContent: 'space-between' }}><Info label="Trajanje">{weeksN(p.weeks.length)}</Info><Info label="Obroka">{filled(p)}</Info><Info label="Klijenti">{count(p.id) || '0'}</Info></Stack>
    </Card>)}</Grid> : <Card><Empty icon="ph:bowl-food-duotone" title={db.mealPlans.length ? 'Nema rezultata' : 'Još nema planova ishrane'} text={db.mealPlans.length ? 'Promenite pretragu.' : 'Napravite plan jednom, pa ga dodeljujte klijentima i prilagodite svakom.'} action={!db.mealPlans.length && btn} /></Card>}

    {assign && <AssignDialog plan={assign} onClose={() => setAssign(null)} />}
    <Confirm open={!!del} title="Brisanje plana" onClose={() => setDel(null)} onOk={() => remove('mealPlans', del!.id, 'Plan je obrisan')}>Obrisaćete plan <b>{del?.name}</b> iz biblioteke.{del && count(del.id) > 0 && ` Klijenti koji ga već imaju zadržavaju svoju kopiju.`}</Confirm>
  </>);
}
