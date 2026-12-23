import { useStore } from '@/shared/store/store';

/** Liste namirnica klijenta, najnovija prva */
export const useLists = (id: string, onlyPublished?: boolean) => { const { db } = useStore(); return db.foodLists.filter((l) => l.clientId === id && (!onlyPublished || l.status === 'published')).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)); };
