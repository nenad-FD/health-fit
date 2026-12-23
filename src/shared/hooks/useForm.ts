import { useState, type ChangeEvent } from 'react';

type Errors = Record<string, string | undefined>;
type Base = { first?: string; last?: string; email?: string };

/** Stanje forme za osobu (klijent, administrator) sa proverom imena, prezimena i emaila */
export const useForm = <T extends Base>(init: T) => {
  const [v, setV] = useState(init); const [err, setErr] = useState<Errors>({});
  const set = (k: keyof T & string, x: unknown) => { setV((o) => ({ ...o, [k]: x })); setErr((e) => ({ ...e, [k]: undefined })); };
  const f = (k: keyof T & string, label: string, p: object = {}) => ({ id: 'f-' + k, label, value: (v[k] as unknown) ?? '', onChange: (e: ChangeEvent<HTMLInputElement>) => set(k, e.target.value), error: !!err[k], helperText: err[k], fullWidth: true, ...p });
  const check = (extra: Errors = {}) => { const e: Errors = { ...extra }; if (!v.first?.trim()) e.first = 'Unesite ime'; if (!v.last?.trim()) e.last = 'Unesite prezime'; if (!/^\S+@\S+\.\S+$/.test(v.email || '')) e.email = 'Unesite ispravan email'; setErr(e); return !Object.keys(e).length; };
  return { v, set, f, check };
};
