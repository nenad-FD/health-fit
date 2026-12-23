import { useState } from 'react';
import { Button, Card, Stack, Typography } from '@mui/material';
import { useStore } from '@/shared/store/store';
import { Empty, Icon } from '@/shared/ui';
import { ResponsesTable } from './ResponsesTable';
import { SendDialog } from './SendDialog';
import type { Client } from '@/types';

// Kartica „Upitnici“ na profilu klijenta
export function ClientForms({ client }: { client: Client }) {
  const { db } = useStore(); const [send, setSend] = useState(false); const rows = db.responses.filter((r) => r.clientId === client.id).sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const btn = <Button variant="contained" startIcon={<Icon i="ph:paper-plane-tilt-duotone" />} onClick={() => setSend(true)} disabled={!db.forms.length}>Pošalji upitnik</Button>;
  return <>{rows.length ? <Card><Stack direction="row" sx={{ p: 3, justifyContent: 'space-between', alignItems: 'center', gap: 2 }}><Typography variant="h6" component="h2">Upitnici</Typography>{btn}</Stack><ResponsesTable rows={rows} /></Card> : <Card><Empty icon="ph:clipboard-text-duotone" title="Klijent još nema upitnika" text="Pošaljite upitnik, a odgovori će se pojaviti ovde čim ih klijent pošalje." action={btn} /></Card>}{send && <SendDialog client={client} onClose={() => setSend(false)} />}</>;
}
