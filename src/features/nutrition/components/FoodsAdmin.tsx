import { useState } from 'react';
import { Box, Button, Card, MenuItem, Stack, TextField } from '@mui/material';
import { fmt } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Confirm, Empty, Icon, Label, menuIcons, RowMenu } from '@/shared/ui';
import { useLists } from '../hooks/useLists';
import { FoodsView } from './FoodsView';
import type { Client } from '@/types';
import type { FoodList } from '@/types';

export function FoodsAdmin({ client }: { client: Client }) {
  const { save, remove } = useStore(); const lists = useLists(client.id); const [id, setId] = useState<string | null>(null); const [del, setDel] = useState<FoodList | null>(null);
  const i = Math.max(0, lists.findIndex((l) => l.id === id)); const list = lists[i]; const add = <Button variant="contained" startIcon={<Icon i="ph:upload-simple-duotone" />} onClick={() => go('uvoz-' + client.id)}>Učitaj izveštaj</Button>;
  if (!list) return <Card><Empty icon="ph:orange-duotone" title="Još nema liste namirnica" text="Učitajte izveštaj sa uređaja kao fajl ili nalepite tekst." action={add} /></Card>;
  return (<>
    <Stack direction="row" sx={{ gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
      <TextField id="list-version" select size="small" label="Izveštaj" value={list.id} onChange={(e) => setId(e.target.value)} sx={{ minWidth: 190 }}>{lists.map((l, j) => <MenuItem key={l.id} value={l.id}>{fmt(l.date)}{j === 0 ? ' (najnoviji)' : ''}</MenuItem>)}</TextField>
      <Label color={list.status === 'published' ? 'success' : 'default'}>{list.status === 'published' ? 'Klijent vidi' : 'Nacrt'}</Label><Box sx={{ flexGrow: 1 }} />
      {list.status === 'draft' && <Button variant="outlined" onClick={() => save('foodLists', { id: list.id, status: 'published' }, 'Lista je poslata klijentu')}>Pošalji klijentu</Button>}{add}
      <RowMenu items={[['Izmeni listu', menuIcons.edit, () => go(`uvoz-${client.id}-izmena-${list.id}`)], list.status === 'published' && ['Vrati u nacrt', 'solar:eye-bold', () => save('foodLists', { id: list.id, status: 'draft' }, 'Klijent više ne vidi ovu listu')], ['Obriši', menuIcons.del, () => setDel(list), true]]} />
    </Stack>
    <FoodsView key={list.id} client={client} list={list} prev={lists[i + 1]} />
    <Confirm open={!!del} title="Brisanje liste" onClose={() => setDel(null)} onOk={() => remove('foodLists', del!.id, 'Lista je obrisana')}>Obrisaćete listu namirnica od {fmt(del?.date)}</Confirm>
  </>);
}
