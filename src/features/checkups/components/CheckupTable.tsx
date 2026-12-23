import { useState } from 'react';
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { bmi, fmt, num } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Confirm, Delta, menuIcons, RowMenu } from '@/shared/ui';
import type { Checkup, Client } from '@/types';

export function CheckupTable({ client, list, base, readOnly }: { client: Client; list: Checkup[]; base: string; readOnly?: boolean }) {
  const { remove } = useStore(); const [del, setDel] = useState<Checkup | null>(null); const sm = { display: { xs: 'none', sm: 'table-cell' } }; const md = { display: { xs: 'none', md: 'table-cell' } };
  return (<>
    <TableContainer><Table><TableHead><TableRow><TableCell>Pregled</TableCell><TableCell align="right">Težina</TableCell><TableCell align="right" sx={sm}>BMI</TableCell><TableCell align="right" sx={md}>Masti</TableCell><TableCell align="right" sx={md}>Struk</TableCell><TableCell align="right" sx={sm}>Pridržavanje</TableCell>{!readOnly && <TableCell />}</TableRow></TableHead>
      <TableBody>{list.map((k, i) => <TableRow key={k.id} hover onClick={() => go(base + k.id)} sx={{ cursor: 'pointer' }}>
        <TableCell><Typography variant="subtitle2" component="a" href={`#${base}${k.id}`} onClick={(e) => e.stopPropagation()} sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>{fmt(k.date)}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{k.type}</Typography></TableCell>
        <TableCell align="right"><Box sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{num(k.weight)} kg</Box><Delta now={k.weight} prev={list[i + 1]?.weight} unit="kg" /></TableCell>
        <TableCell align="right" sx={sm}>{num(bmi(k.weight, client.height))}</TableCell><TableCell align="right" sx={md}>{k.fat != null ? `${num(k.fat)} %` : '–'}</TableCell><TableCell align="right" sx={md}>{k.waist != null ? `${num(k.waist)} cm` : '–'}</TableCell><TableCell align="right" sx={sm}>{k.adherence ? `${k.adherence} %` : '–'}</TableCell>
        {!readOnly && <TableCell align="right" sx={{ width: 56, pl: 0, pr: 1 }}><RowMenu label={`Opcije za pregled ${fmt(k.date)}`} items={[['Otvori', menuIcons.view, () => go(base + k.id)], ['Izmeni', menuIcons.edit, () => go(`pregled-${client.id}-izmena-${k.id}`)], ['Obriši', menuIcons.del, () => setDel(k), true]]} /></TableCell>}
      </TableRow>)}</TableBody></Table></TableContainer>
    <Confirm open={!!del} title="Brisanje pregleda" onClose={() => setDel(null)} onOk={() => remove('checkups', del!.id, 'Pregled je obrisan')}>Obrisaćete pregled od {fmt(del?.date)}</Confirm>
  </>);
}
