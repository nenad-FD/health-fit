import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Alert, Button, Snackbar } from '@mui/material';
import { seed } from './data';

const KEY = 'tanjir-prototip-v1';
// Stariji sačuvani podaci: jedan program po klijentu postaje lista stavki na pregledu
const migrate = (d) => { const s = seed(); const n = { ...s, ...d };
  n.clients = n.clients.map(({ programId, ...c }) => (c.programIds ? c : { ...c, programIds: programId ? [programId] : [] }));
  n.checkups = n.checkups.map(({ programId, ...k }) => (k.items ? k : { ...k, items: s.checkups.find((x) => x.id === k.id && x.items.length)?.items ?? (programId ? [{ id: 'i' + k.id, kind: 'program', programId, note: '' }] : []) }));
  // Podaci sačuvani pre kataloga proizvoda: primer klijent dobija i primer zamena
  if (!d.goods) { const demo = s.checkups.find((k) => k.id === 'k5').items.filter((x) => x.kind === 'good'); n.checkups = n.checkups.map((k) => (k.id === 'k5' && !k.items.some((x) => x.kind === 'good') ? { ...k, items: [...k.items, ...demo] } : k)); }
  // Stari jelovnik (namirnice po obroku) zamenjen je planovima ishrane sa slobodnim tekstom i receptima
  if (!d.mealPlans) n.plans = s.plans;
  n.recipes = n.recipes.map((r) => (r.cat ? r : { ...(s.recipes.find((x) => x.id === r.id) ?? { cat: 'Glavno jelo', time: '', serves: '', img: '' }), ...r, cat: s.recipes.find((x) => x.id === r.id)?.cat ?? 'Glavno jelo' }));
  return n; };
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.clients && d?.programs && d?.checkups && d?.admins) return migrate(d); } catch {} return seed(); };
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
export const uid = (p) => p + Date.now().toString(36);

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load);
  const [toast, setToast] = useState(null);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} }, [db]);
  const save = useCallback((table, item, msg) => {
    setDb((d) => ({ ...d, [table]: d[table].some((x) => x.id === item.id) ? d[table].map((x) => (x.id === item.id ? { ...x, ...item } : x)) : [item, ...d[table]] }));
    if (msg) setToast({ msg, open: true });
  }, []);
  // Brisanje uz mogućnost poništavanja
  const remove = useCallback((table, id, msg) => {
    const before = db;
    setDb((d) => {
      const n = { ...d, [table]: d[table].filter((x) => x.id !== id) };
      if (table === 'clients') for (const t of ['checkups', 'foodLists', 'plans', 'responses']) n[t] = d[t].filter((x) => x.clientId !== id);
      if (table === 'programs') n.clients = d.clients.map((c) => ({ ...c, programIds: c.programIds.filter((x) => x !== id) }));
      return n;
    });
    setToast({ msg, open: true, undo: () => setDb(before) });
  }, [db]);
  const value = useMemo(() => ({ db, setDb, save, remove, notify: (msg) => setToast({ msg, open: true }), reset: () => { setDb(seed()); setToast({ msg: 'Primer podaci su vraćeni', open: true }); } }), [db, save, remove]);
  const close = () => setToast((t) => ({ ...t, open: false }));
  return (
    <Ctx.Provider value={value}>
      {children}
      <Snackbar open={!!toast?.open} autoHideDuration={toast?.undo ? 7000 : 3000} onClose={(_, r) => r !== 'clickaway' && close()} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="success" variant="outlined" sx={{ bgcolor: 'background.paper', color: 'text.primary', borderRadius: 1.5, boxShadow: 8, borderColor: 'divider', alignItems: 'center', fontWeight: 500 }} action={toast?.undo && <Button size="small" variant="soft" onClick={() => { toast.undo(); close(); }}>Poništi</Button>}>{toast?.msg}</Alert>
      </Snackbar>
    </Ctx.Provider>
  );
}

const sub = (f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
export const useRoute = () => useSyncExternalStore(sub, () => location.hash.slice(1) || 'klijenti');
export const go = (r) => { location.hash = r; scrollTo(0, 0); };
