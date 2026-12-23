import { useEffect, useRef, useState } from 'react';
import { Box, Button, IconButton, InputBase, Stack, Typography } from '@mui/material';
import { Icon } from './Icon';

// Lista redova koja se uređuje na mestu: Enter dodaje novi red, Backspace u praznom redu ga briše
type Props = { items: string[]; onChange: (items: string[]) => void; placeholder?: string; numbered?: boolean; label: string; /** Originalni redovi, za prikaz izmena */ was?: string[] };
export function Rows({ items, onChange, placeholder, numbered, label, was }: Props) {
  const refs = useRef<(HTMLTextAreaElement | HTMLInputElement | null)[]>([]); const [focus, setFocus] = useState<number | null>(null);
  useEffect(() => { if (focus != null) { refs.current[focus]?.focus(); setFocus(null); } }, [focus]);
  const set = (i: number, x: string) => onChange(items.map((y, j) => (j === i ? x : y)));
  const rows = items.length ? items : [''];
  // Poređenje sa originalom: novi ili izmenjen red, šta je bilo na tom mestu i šta je uklonjeno
  const changed = (x: string, i: number) => was && x.trim() && !was.includes(x) ? (was[i] && !rows.includes(was[i]) ? `bilo: ${was[i]}` : 'dodato') : null;
  const shown = new Set(rows.map((x, i) => changed(x, i)).filter((t): t is string => !!t?.startsWith('bilo: ')).map((t) => t.slice(6)));
  const gone = was ? was.filter((x) => x.trim() && !rows.includes(x) && !shown.has(x)) : [];
  return <Stack sx={{ gap: 0.5 }}>{rows.map((x, i) => <Stack key={i} direction="row" sx={{ gap: 1.5, alignItems: 'flex-start', py: 0.75, borderBottom: '1px dashed', borderColor: 'divider', '&:hover .del, &:focus-within .del': { opacity: 1 } }}>
    {numbered ? <Box sx={{ width: 26, height: 26, borderRadius: 26, flexShrink: 0, display: 'grid', placeItems: 'center', bgcolor: 'text.primary', color: 'background.paper', fontSize: 13, fontWeight: 700 }}>{i + 1}</Box> : <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'primary.main', mt: '4px' }} />}
    <Box sx={{ flexGrow: 1, minWidth: 0 }}><InputBase inputRef={(el) => { refs.current[i] = el; }} multiline fullWidth value={x} placeholder={placeholder} inputProps={{ 'aria-label': `${label} ${i + 1}` }} sx={{ p: 0, fontSize: 15, lineHeight: 1.6, ...(changed(x, i) && { color: 'warning.dark', fontWeight: 600 }) }}
      onChange={(e) => (items.length ? set(i, e.target.value.replace(/\n/g, '')) : onChange([e.target.value.replace(/\n/g, '')]))}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const a = [...rows]; a.splice(i + 1, 0, ''); onChange(a); setFocus(i + 1); } else if (e.key === 'Backspace' && !x && rows.length > 1) { e.preventDefault(); onChange(rows.filter((_, j) => j !== i)); setFocus(Math.max(0, i - 1)); } }} />{changed(x, i) && <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>{changed(x, i) === 'dodato' ? 'Dodato za klijenta' : changed(x, i)!.replace('bilo: ', 'Bilo: ')}</Typography>}</Box>
    {rows.length > 1 && <IconButton size="small" className="del" aria-label={`Ukloni: ${label} ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))} sx={{ opacity: 0, '@media (hover: none)': { opacity: 1 } }}><Icon i="solar:close-circle-bold" size={18} /></IconButton>}
  </Stack>)}
    {gone.length > 0 && <Typography variant="caption" sx={{ color: 'text.secondary', pt: 0.75 }}>Uklonjeno iz originala: {gone.join(', ')}</Typography>}
    <Button startIcon={<Icon i="solar:add-circle-bold" />} onClick={() => { onChange([...rows, '']); setFocus(rows.length); }} sx={{ alignSelf: 'flex-start', ml: -1, mt: 0.5 }}>{numbered ? 'Dodaj korak' : 'Dodaj sastojak'}</Button></Stack>;
}
