import { seed } from '@/app/data/seed';
import { KEY } from '@/shared/store/store';
import type { DB } from '@/types';

// Podaci sačuvani u starijim verzijama prototipa mogu imati polja koja više ne postoje, pa nemaju tačan tip
type Saved = any;
// Stariji sačuvani podaci: jedan program po klijentu postaje lista stavki na pregledu
const migrate = (d: Saved): DB => { const s = seed(); const n: Saved = { ...s, ...d };
  n.clients = n.clients.map(({ programId, ...c }: Saved) => (c.programIds ? c : { ...c, programIds: programId ? [programId] : [] }));
  n.checkups = n.checkups.map(({ programId, ...k }: Saved) => (k.items ? k : { ...k, items: s.checkups.find((x) => x.id === k.id && x.items.length)?.items ?? (programId ? [{ id: 'i' + k.id, kind: 'program', programId, note: '' }] : []) }));
  // Podaci sačuvani pre kataloga proizvoda: primer klijent dobija i primer zamena
  if (!d.goods) { const demo = s.checkups.find((k) => k.id === 'k5')!.items.filter((x) => x.kind === 'good'); n.checkups = n.checkups.map((k: Saved) => (k.id === 'k5' && !k.items.some((x: Saved) => x.kind === 'good') ? { ...k, items: [...k.items, ...demo] } : k)); }
  // Stari jelovnik (namirnice po obroku) zamenjen je planovima ishrane sa slobodnim tekstom i receptima
  if (!d.mealPlans) n.plans = s.plans;
  n.recipes = n.recipes.map((r: Saved) => (r.cat ? r : { ...(s.recipes.find((x) => x.id === r.id) ?? { cat: 'Glavno jelo', time: '', serves: '', img: '' }), ...r, cat: s.recipes.find((x) => x.id === r.id)?.cat ?? 'Glavno jelo' }));
  return n; };
export const load = (): DB => { try { const d = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (d?.clients && d?.programs && d?.checkups && d?.admins) return migrate(d); } catch {} return seed(); };
