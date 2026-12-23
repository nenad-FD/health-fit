import { useStore } from '@/shared/store/store';

/** Pregledi klijenta, najnoviji prvi */
export const useHistory = (id: string) => { const { db } = useStore(); return db.checkups.filter((k) => k.clientId === id).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)); };
