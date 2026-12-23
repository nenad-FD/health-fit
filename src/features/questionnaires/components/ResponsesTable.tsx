import { Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { fmt, full } from '@/shared/lib/format';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Face } from '@/shared/ui';
import { answered, asked } from '../lib/questions';
import { Status } from './ResponseStatus';
import type { FormResponse } from '@/types';

export function ResponsesTable({ rows, showClient }: { rows: FormResponse[]; showClient?: boolean }) {
  const { db } = useStore(); const sm = { display: { xs: 'none', sm: 'table-cell' } };
  return <TableContainer><Table><TableHead><TableRow>{showClient && <TableCell>Klijent</TableCell>}<TableCell>Upitnik</TableCell><TableCell sx={sm}>Poslat</TableCell><TableCell sx={sm}>Odgovori</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
    <TableBody>{rows.map((r) => { const c = db.clients.find((x) => x.id === r.clientId); const q = asked(r.questions); return <TableRow key={r.id} hover onClick={() => go('odgovori-' + r.id)} sx={{ cursor: 'pointer' }}>
      {showClient && <TableCell>{c && <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}><Face p={c} size={32} /><Typography variant="subtitle2" noWrap>{full(c)}</Typography></Stack>}</TableCell>}
      <TableCell><Typography variant="subtitle2">{r.name}</Typography></TableCell><TableCell sx={sm}>{fmt(r.sentAt)}</TableCell><TableCell sx={sm}>{q.filter((x) => answered(x, r.answers)).length} / {q.length}</TableCell><TableCell><Status r={r} /></TableCell></TableRow>; })}</TableBody></Table></TableContainer>;
}
