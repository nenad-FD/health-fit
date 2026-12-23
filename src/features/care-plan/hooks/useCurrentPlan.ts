import { useMemo } from 'react';
import { GOODS } from '@/shared/config/features';
import { useStore } from '@/shared/store/store';
import type { Client, PlanItem } from '@/types';

/** Sve što klijent trenutno ima: stavke sa poslednjeg pregleda i programi dodeljeni iz same stranice programa. */
export function useCurrentPlan(client: Client | undefined) {
  const { db } = useStore();
  return useMemo(() => {
    const last = db.checkups.filter((k) => k.clientId === client?.id).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))[0];
    const ids = client?.programIds ?? []; const items: PlanItem[] = (last?.items ?? []).filter((x) => x.kind !== 'program' || ids.includes(x.programId));
    ids.forEach((id) => { if (!items.some((x) => x.programId === id)) items.push({ id, kind: 'program', programId: id, note: '' }); });
    return { last, items: items.filter((x) => (x.kind === 'program' ? db.programs.some((p) => p.id === x.programId) : x.kind !== 'good' || (GOODS && db.goods.some((g) => g.id === x.goodId)))) };
  }, [db, client]);
}
