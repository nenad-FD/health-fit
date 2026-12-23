import { useStore } from '@/shared/store/store';
import { Confirm } from '@/shared/ui';
import { plansN, recipeUse } from '../lib/recipes';
import type { Recipe } from '@/types';

export function DeleteRecipe({ r, onClose, after }: { r: Recipe | null; onClose: () => void; after?: () => void }) {
  const { db, remove } = useStore(); const n = r ? recipeUse(r.id, db).length : 0;
  return <Confirm open={!!r} title="Brisanje recepta" onClose={onClose} onOk={() => { remove('recipes', r!.id, 'Recept je obrisan'); after?.(); }}>Obrisaćete recept <b>{r?.name}</b>.{n > 0 && ` Koristi se u ${plansN(n)}: obroci ostaju, ali bez linka na recept.`}</Confirm>;
}
