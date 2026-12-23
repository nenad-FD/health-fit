import { useMemo, useState } from 'react';
import { Box, Button, Card, MenuItem, Stack, TextField } from '@mui/material';
import { useLists } from '@/features/nutrition';
import { iso } from '@/shared/lib/date';
import { fmt } from '@/shared/lib/format';
import { clone } from '@/shared/lib/object';
import { go } from '@/shared/store/router';
import { uid, useStore } from '@/shared/store/store';
import { Confirm, Empty, Icon, Label, menuIcons, RowMenu } from '@/shared/ui';
import { current, planWarnings } from '../lib/plan';
import { AssignDialog } from './AssignDialog';
import { MealPlanView } from './MealPlanView';
import { Warnings } from './Warnings';
import type { Client } from '@/types';
import type { ClientMealPlan } from '@/types';

// Kartica „Ishrana“ na profilu klijenta
export function ClientMeals({ client }: { client: Client }) {
  const { db, save, remove } = useStore(); const plans = current(db.plans, client.id); const [id, setId] = useState<string | null>(null); const [assign, setAssign] = useState(false); const [del, setDel] = useState<ClientMealPlan | null>(null);
  const p = plans.find((x) => x.id === id) ?? plans[0]; const lists = useLists(client.id); const list = lists.find((l) => l.status === 'published') ?? lists[0];
  const warn = useMemo(() => (p ? planWarnings(p, list, client) : []), [p, list, client]);
  const add = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setAssign(true)}>Dodeli plan</Button>;
  const dialogs = <>{assign && <AssignDialog client={client} onClose={() => setAssign(false)} />}<Confirm open={!!del} title="Brisanje plana" onClose={() => setDel(null)} onOk={() => { remove('plans', del!.id, 'Plan je obrisan'); setId(null); }}>Obrisaćete plan <b>{del?.name}</b> za ovog klijenta.</Confirm></>;
  if (!p) return <><Card><Empty icon="ph:bowl-food-duotone" title="Još nema plana ishrane" text="Izaberite plan iz biblioteke ili napravite prazan plan samo za ovog klijenta." action={add} /></Card>{dialogs}</>;
  const pub = p.status === 'published';
  return (<>
    <Stack direction="row" sx={{ gap: 1.5, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
      {plans.length > 1 && <TextField id="plan-version" select size="small" label="Plan" value={p.id} onChange={(e) => setId(e.target.value)} sx={{ minWidth: 220 }}>{plans.map((x, j) => <MenuItem key={x.id} value={x.id}>{x.name}, od {fmt(x.start)}{j === 0 ? ' (trenutni)' : ''}</MenuItem>)}</TextField>}
      <Label color={pub ? 'success' : 'default'}>{pub ? 'Klijent vidi' : 'Nacrt'}</Label><Box sx={{ flexGrow: 1 }} />
      <Button variant="outlined" startIcon={<Icon i="solar:pen-bold" size={18} />} onClick={() => go('ishrana-' + p.id)}>Izmeni</Button>
      <Button variant={pub ? 'outlined' : 'contained'} onClick={() => save('plans', { id: p.id, status: pub ? 'draft' : 'published' }, pub ? 'Klijent više ne vidi plan' : 'Plan je poslat klijentu')}>{pub ? 'Vrati u nacrt' : 'Pošalji klijentu'}</Button>
      <RowMenu items={[['Dodeli drugi plan', 'ph:paper-plane-tilt-duotone', () => setAssign(true)], ['Sačuvaj u biblioteku', menuIcons.copy, () => { const { clientId, start, status, source, recipeEdits, ...body } = clone(p); save('mealPlans', { ...body, id: uid('mp'), updatedAt: iso() }, 'Plan je sačuvan u biblioteku'); }], ['Obriši', menuIcons.del, () => setDel(p), true]]} />
    </Stack>
    {warn.length > 0 && <Warnings warn={warn} list={list} action={<Button size="small" variant="soft" onClick={() => go('ishrana-' + p.id)}>Izmeni</Button>} />}
    <MealPlanView key={p.id} plan={p} />
    {dialogs}
  </>);
}
