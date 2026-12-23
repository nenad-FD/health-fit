import { useState } from 'react';
import { Button, Card } from '@mui/material';
import { plural } from '@/shared/lib/format';
import { useStore } from '@/shared/store/store';
import { Confirm, Empty, Head, Icon, menuIcons, RowMenu } from '@/shared/ui';
import { Catalog } from './Catalog';
import { GoodCard } from './GoodCard';
import { GoodDialog } from './GoodDialog';
import type { Good } from '@/types';

export function Goods() {
  const { db, remove } = useStore(); const [edit, setEdit] = useState<Partial<Good> | null>(null); const [del, setDel] = useState<Good | null>(null); const n = (g: Good) => db.checkups.filter((k) => k.items.some((x) => x.goodId === g.id)).length;
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj proizvod</Button>;
  return <><Head title="Prirodni proizvodi" crumbs={[['Praksa'], ['Lična nega i kuća']]} action={btn} />
    <Catalog goods={db.goods} card={(g) => <GoodCard key={g.id} g={g} onClick={() => setEdit(g)} menu={<RowMenu label={`Opcije za ${g.name}`} items={[['Izmeni', menuIcons.edit, () => setEdit(g)], ['Obriši', menuIcons.del, () => setDel(g), true]]} />} />}><Card><Empty icon="ph:storefront-duotone" title="Još nema proizvoda" text="Dodajte proizvode koje preporučujete klijentima." action={btn} /></Card></Catalog>
    {edit && <GoodDialog good={edit} onClose={() => setEdit(null)} />}<Confirm open={!!del} title="Brisanje proizvoda" onClose={() => setDel(null)} onOk={() => remove('goods', del!.id, 'Proizvod je obrisan')}><b>{del?.name}</b> se uklanja iz kataloga{del && n(del) ? ` i sa ${plural(n(del), 'pregleda', 'pregleda', 'pregleda')} na kojima je preporučen` : ''}.</Confirm></>;
}
