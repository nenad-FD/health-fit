import { full, plural } from '@/shared/lib/format';
import { useStore } from '@/shared/store/store';
import { Confirm } from '@/shared/ui';
import type { Client } from '@/types';

export const DeleteClient = ({ client, onClose, after }: { client: Client | null; onClose: () => void; after?: () => void }) => { const { db, remove } = useStore(); const n = db.checkups.filter((k) => k.clientId === client?.id).length; return <Confirm open={!!client} title="Brisanje klijenta" onClose={onClose} onOk={() => { remove('clients', client!.id, 'Klijent je obrisan'); after?.(); }}>Obrisaćete klijenta <b>{client && full(client)}</b>{n ? <> i {plural(n, 'njegov pregled', 'pregleda', 'pregleda')}</> : null}.</Confirm>; };
