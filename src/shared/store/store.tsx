import { createContext, useCallback, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Alert, Button, Snackbar } from '@mui/material';
import type { DB, Row, Table } from '@/types';

/** Ključ pod kojim se podaci čuvaju u pregledaču */
export const KEY = 'tanjir-prototip-v1';
type Toast = { msg: string; open: boolean; undo?: () => void };
export type Store = {
  db: DB; setDb: Dispatch<SetStateAction<DB>>;
  /** Dodaje novi red ili spaja izmene u postojeći (po id) */
  save: <T extends Table>(table: T, item: Partial<Row<T>> & { id: string }, msg?: string) => void;
  /** Briše red uz mogućnost poništavanja */
  remove: (table: Table, id: string, msg: string) => void;
  notify: (msg: string) => void; reset: () => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx) as Store;
export const uid = (p: string) => p + Date.now().toString(36);
type Props = { children: ReactNode; load: () => DB; seed: () => DB };
type AnyRow = { id: string; clientId?: string };
export function StoreProvider({ children, load, seed }: Props) {
  const [db, setDb] = useState(load);
  const [toast, setToast] = useState<Toast | null>(null);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} }, [db]);
  const save = useCallback<Store['save']>((table, item, msg) => {
    setDb((d) => { const rows = d[table] as AnyRow[]; return { ...d, [table]: rows.some((x) => x.id === item.id) ? rows.map((x) => (x.id === item.id ? { ...x, ...item } : x)) : [item, ...rows] }; });
    if (msg) setToast({ msg, open: true });
  }, []);
  // Brisanje uz mogućnost poništavanja
  const remove = useCallback<Store['remove']>((table, id, msg) => {
    const before = db;
    setDb((d) => {
      const n = { ...d, [table]: (d[table] as AnyRow[]).filter((x) => x.id !== id) } as DB;
      if (table === 'clients') for (const t of ['checkups', 'foodLists', 'plans', 'responses'] as const) (n[t] as AnyRow[]) = (d[t] as AnyRow[]).filter((x) => x.clientId !== id);
      if (table === 'programs') n.clients = d.clients.map((c) => ({ ...c, programIds: c.programIds.filter((x) => x !== id) }));
      return n;
    });
    setToast({ msg, open: true, undo: () => setDb(before) });
  }, [db]);
  const value = useMemo<Store>(() => ({ db, setDb, save, remove, notify: (msg) => setToast({ msg, open: true }), reset: () => { setDb(seed()); setToast({ msg: 'Primer podaci su vraćeni', open: true }); } }), [db, save, remove]);
  const close = () => setToast((t) => (t ? { ...t, open: false } : t));
  return (
    <Ctx.Provider value={value}>
      {children}
      <Snackbar open={!!toast?.open} autoHideDuration={toast?.undo ? 7000 : 3000} onClose={(_, r) => r !== 'clickaway' && close()} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="success" variant="outlined" sx={{ bgcolor: 'background.paper', color: 'text.primary', borderRadius: 1.5, boxShadow: 8, borderColor: 'divider', alignItems: 'center', fontWeight: 500 }} action={toast?.undo && <Button size="small" variant="soft" onClick={() => { toast.undo?.(); close(); }}>Poništi</Button>}>{toast?.msg}</Alert>
      </Snackbar>
    </Ctx.Provider>
  );
}
