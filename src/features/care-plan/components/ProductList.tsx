import { useState } from 'react';
import { Box, Button, Card, InputAdornment, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { fold } from '@/shared/lib/text';
import { useStore } from '@/shared/store/store';
import { Confirm, Empty, Head, Icon, menuIcons, RowMenu } from '@/shared/ui';
import { KINDS } from '../constants';
import { ItemIcon } from './ItemIcon';
import { ProductDialog } from './ProductDialog';
import type { Product } from '@/types';

export function Products() {
  const { db, remove } = useStore(); const [q, setQ] = useState(''); const [edit, setEdit] = useState<Partial<Product> | null>(null); const [del, setDel] = useState<Product | null>(null); const list = db.products.filter((p) => fold(p.name + ' ' + p.type).includes(fold(q))).sort((a, b) => a.name.localeCompare(b.name, 'sr')); const md = { display: { xs: 'none', md: 'table-cell' } };
  const btn = <Button variant="contained" startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => setEdit({})}>Dodaj preparat</Button>;
  return (<><Head title="Preparati" crumbs={[['Praksa'], ['Preparati i čajevi']]} action={btn} />
    <Card><Box sx={{ p: 2.5 }}><TextField id="product-search" fullWidth placeholder="Pretraži preparate" value={q} onChange={(e) => setQ(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Pretraži preparate' }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} /></Box>
      {list.length ? <TableContainer><Table><TableHead><TableRow><TableCell>Naziv</TableCell><TableCell sx={md}>Kako se koristi</TableCell><TableCell sx={md}>Kada</TableCell><TableCell /></TableRow></TableHead><TableBody>{list.map((p) => <TableRow key={p.id} hover onClick={() => setEdit(p)} sx={{ cursor: 'pointer' }}><TableCell><Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}><ItemIcon t={KINDS[p.type]} /><Box><Typography variant="subtitle2">{p.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{p.type}</Typography></Box></Stack></TableCell><TableCell sx={md}>{p.use || '–'}</TableCell><TableCell sx={md}>{p.when.join(', ') || '–'}</TableCell><TableCell align="right" sx={{ width: 56, pl: 0, pr: 1 }}><RowMenu label={`Opcije za ${p.name}`} items={[['Izmeni', menuIcons.edit, () => setEdit(p)], ['Obriši', menuIcons.del, () => setDel(p), true]]} /></TableCell></TableRow>)}</TableBody></Table></TableContainer> : <Empty icon="ph:pill-duotone" title={db.products.length ? 'Nema rezultata' : 'Još nema preparata'} text="Preparati upisani na pregledu automatski se dodaju ovde." />}</Card>
    {edit && <ProductDialog product={edit} onClose={() => setEdit(null)} />}<Confirm open={!!del} title="Brisanje preparata" onClose={() => setDel(null)} onOk={() => remove('products', del!.id, 'Preparat je obrisan')}><b>{del?.name}</b> se uklanja iz liste za izbor. Na ranijim pregledima ostaje upisan.</Confirm></>);
}
