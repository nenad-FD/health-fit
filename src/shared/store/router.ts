import { useSyncExternalStore } from 'react';

const sub = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
export const useRoute = () => useSyncExternalStore(sub, () => location.hash.slice(1) || 'klijenti');
export const go = (r: string) => { location.hash = r; scrollTo(0, 0); };
