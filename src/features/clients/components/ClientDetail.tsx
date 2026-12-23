import { useState } from 'react';
import { Button, Card, Stack, Tab, Tabs, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { ItemsView, useCurrentPlan } from '@/features/care-plan';
import { CheckupTable, Progress, Summary, useHistory } from '@/features/checkups';
import { ClientMeals } from '@/features/meal-plans';
import { FoodsAdmin } from '@/features/nutrition';
import { ClientForms } from '@/features/questionnaires';
import { fmt, full, num, plural } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { Empty, Face, Grid, Head, Icon, Info, Label, menuIcons, RowMenu, Section } from '@/shared/ui';
import { CLIENT_STATUS } from '../constants';
import { ClientDialog } from './ClientDialog';
import { DeleteClient } from './DeleteClient';
import type { Client } from '@/types';

export function ClientDetail({ client, tab = 'pregledi' }: { client: Client; tab?: string }) {
  const list = useHistory(client.id); const [edit, setEdit] = useState(false); const [del, setDel] = useState<Client | null>(null);
  const cur = useCurrentPlan(client); const next = list[0]?.next; const add = () => go(`pregled-${client.id}-novi`);
  const addBtn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={add}>Novi pregled</Button>;
  return (<>
    <Head back="klijenti" title={full(client)} crumbs={[['Klijenti', 'klijenti'], [full(client)]]} action={<><Button variant="outlined" startIcon={<Icon i="solar:pen-bold" size={18} />} onClick={() => setEdit(true)}>Izmeni</Button>{addBtn}<RowMenu items={[['Obriši klijenta', menuIcons.del, () => setDel(client), true]]} /></>} />
    <Card sx={{ mb: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ p: 3, gap: 3, alignItems: { sm: 'center' } }}>
        <Face p={client} size={80} />
        <Grid gap={2} sx={{ flexGrow: 1, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: 'repeat(3, minmax(0,1fr))' } }}>
          <Info label="Status"><Label color={CLIENT_STATUS[client.status][1]}>{CLIENT_STATUS[client.status][0]}</Label></Info><Info label="Cilj">{client.goal}</Info><Info label="Godine i visina">{client.dob ? dayjs().diff(client.dob, 'year') : '–'} god, {num(client.height)} cm</Info>
          <Info label="Sledeća kontrola">{next ? fmt(next) : 'Nije zakazana'}</Info><Info label="Trenutni plan">{cur.items.length ? plural(cur.items.length, 'stavka', 'stavke', 'stavki') : 'Nije dodeljen'}</Info><Info label="Telefon">{client.phone}</Info>
        </Grid>
      </Stack>
      {(client.allergies.length > 0 || client.conditions) && <Stack direction="row" sx={{ px: 3, pb: 2.5, gap: 1, flexWrap: 'wrap', alignItems: 'center' }}><Icon i="solar:danger-triangle-bold" sx={{ color: 'warning.main' }} />{client.allergies.map((a) => <Label key={a} color="warning">{a}</Label>)}{client.conditions && <Label color="info">{client.conditions}</Label>}</Stack>}
      <Tabs value={tab} onChange={(_, v) => { location.hash = `klijent-${client.id}` + (v === 'pregledi' ? '' : '-' + v); }} sx={{ px: 3, borderTop: 1, borderColor: 'divider' }}><Tab value="pregledi" label={`Pregledi (${list.length})`} /><Tab value="namirnice" label="Namirnice" /><Tab value="ishrana" label="Ishrana" /><Tab value="plan" label="Plan" /><Tab value="upitnici" label="Upitnici" /><Tab value="podaci" label="Lični podaci" /></Tabs>
    </Card>
    {tab === 'namirnice' && <FoodsAdmin client={client} />}{tab === 'ishrana' && <ClientMeals client={client} />}{tab === 'upitnici' && <ClientForms client={client} />}
    {tab === 'pregledi' && (list.length ? <Stack sx={{ gap: 3 }}><Summary client={client} list={list} /><Progress list={list} /><Card><Stack direction="row" sx={{ p: 3, justifyContent: 'space-between', alignItems: 'center' }}><Typography variant="h6" component="h2">Kontrolni pregledi</Typography></Stack><CheckupTable client={client} list={list} base={`pregled-${client.id}-`} /></Card></Stack>
      : <Card><Empty title="Još nema pregleda" text="Prvi pregled postavlja početne vrednosti sa kojima se porede sve kontrole." action={addBtn} /></Card>)}
    {tab === 'plan' && <Section title="Trenutni plan" sub={cur.last ? `Sa pregleda od ${fmt(cur.last.date)}` : undefined} action={cur.last ? <Button variant="outlined" onClick={() => go(`pregled-${client.id}-izmena-${cur.last.id}`)}>Izmeni na pregledu</Button> : <Button variant="contained" onClick={add}>Novi pregled</Button>}><ItemsView items={cur.items} /></Section>}
    {tab === 'podaci' && <Section title="Lični podaci"><Grid min={220} gap={3}><Info label="Email">{client.email}</Info><Info label="Telefon">{client.phone}</Info><Info label="Datum rođenja">{fmt(client.dob)}</Info><Info label="Pol">{client.sex === 'F' ? 'Ženski' : 'Muški'}</Info><Info label="Visina">{num(client.height)} cm</Info><Info label="Klijent od">{fmt(client.createdAt)}</Info><Info label="Alergije i intolerancije">{client.allergies.join(', ')}</Info><Info label="Dijagnoze i terapija">{client.conditions}</Info><Info label="Napomena">{client.note}</Info></Grid></Section>}
    {edit && <ClientDialog client={client} onClose={() => setEdit(false)} />}<DeleteClient client={del} onClose={() => setDel(null)} after={() => go('klijenti')} />
  </>);
}
