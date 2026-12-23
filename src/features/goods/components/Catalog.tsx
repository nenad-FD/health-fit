import { useState } from 'react';
import { ButtonBase, Card, InputAdornment, Stack, TextField } from '@mui/material';
import { fold } from '@/shared/lib/text';
import { Empty, Grid, Icon } from '@/shared/ui';
import { GCATS } from '../constants';
import type { ReactNode } from 'react';
import type { Good } from '@/types';

export function Catalog({ goods, card, children }: { goods: Good[]; card: (g: Good) => ReactNode; children?: ReactNode }) {
  const [cat, setCat] = useState(''); const [q, setQ] = useState(''); const list = goods.filter((g) => (!cat || g.cat === cat) && fold([g.name, g.brand, g.replaces, g.ingredients, ...g.tags].join(' ')).includes(fold(q)));
  return <>
    <Stack direction="row" role="group" aria-label="Kategorije" sx={{ gap: 1, mb: 3, flexWrap: 'wrap' }}>{['', ...Object.keys(GCATS)].map((c) => { const on = c === cat; return <ButtonBase key={c} aria-pressed={on} onClick={() => setCat(c)} sx={{ height: 44, px: 1.75, gap: 1, borderRadius: 1.5, typography: 'subtitle2', bgcolor: on ? 'text.primary' : 'background.neutral', color: on ? 'background.paper' : 'text.primary' }}>{c && <Icon i={GCATS[c][0]} size={22} />}{c || 'Sve'}</ButtonBase>; })}</Stack>
    <TextField id="goods-search" fullWidth placeholder="Pretraži po nazivu, sastavu ili onome što menjate" value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 3 }} slotProps={{ htmlInput: { 'aria-label': 'Pretraži proizvode' }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } }} />
    {list.length ? <Grid min={230} gap={3}>{list.map(card)}</Grid> : goods.length ? <Card><Empty icon="ph:storefront-duotone" title="Nema rezultata" text="Promenite pretragu ili kategoriju." /></Card> : children}</>;
}
