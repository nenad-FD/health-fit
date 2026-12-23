import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { GCATS } from '../constants';
import type { Good } from '@/types';

// Crtež ambalaže dok nema prave fotografije
/** Crteži ambalaže: [telo, poklopac, [x, y, širina, visina] nalepnice] */
const ART: Record<string, [string, string, [number, number, number, number]]> = {
  pump: ['M34 40h32a8 8 0 0 1 8 8v46a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V48a8 8 0 0 1 8-8z', 'M42 30h16v10H42zM48 18h4v12h-4zM36 12h18a4 4 0 0 1 4 4v3H44v4h-8z', [33, 58, 34, 26]],
  bottle: ['M36 34h28c8 5 12 13 12 22v38a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V56c0-9 4-17 12-22z', 'M39 16h22a3 3 0 0 1 3 3v15H36V19a3 3 0 0 1 3-3z', [31, 58, 38, 28]],
  spray: ['M38 42h24l8 16v36a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V58z', 'M42 30h16v12H42zM30 12h30a8 8 0 0 1 8 8v10H46l-4 12-5-2 3-12-10-4z', [36, 64, 28, 24]],
  bar: ['M22 52h56a12 12 0 0 1 12 12v14a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12V64a12 12 0 0 1 12-12z', 'M26 38a6 6 0 1 1 0 .1zM44 28a8 8 0 1 1 0 .1zM66 36a5 5 0 1 1 0 .1z', [26, 63, 48, 16]],
  box: ['M22 30h56v64a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6z', 'M28 16h44l6 14H22z', [30, 48, 40, 30]],
  jar: ['M22 48h56v40a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z', 'M20 32h60a3 3 0 0 1 3 3v13H17V35a3 3 0 0 1 3-3z', [30, 60, 40, 24]],
};
export function Pack({ g, h = 150, r = 0 }: { g: Pick<Good, 'cat' | 'shape' | 'image' | 'name'>; h?: number; r?: number }) {
  const tone = GCATS[g.cat]?.[1] ?? 'primary'; const [body, cap, [x, y, w, hh]] = ART[g.shape] ?? ART.bottle;
  if (g.image) return <Box component="img" src={g.image} alt={g.name} sx={{ width: 1, height: h, objectFit: 'cover', display: 'block', borderRadius: r }} />;
  return <Box aria-hidden sx={(t) => ({ height: h, borderRadius: r, bgcolor: alpha(t.palette[tone].main, 0.14), display: 'grid', placeItems: 'center', '& .b': { fill: t.palette[tone].main }, '& .c': { fill: t.palette[tone][t.palette.mode === 'dark' ? 'light' : 'darker'] }, '& .l': { fill: '#fff' }, '& .s': { stroke: t.palette[tone].main } })}><svg viewBox="0 0 100 104" height={h * 0.78}><path className="c" d={cap} /><path className="b" d={body} /><rect className="l" x={x} y={y} width={w} height={hh} rx="3" /><path className="s" d={`M${x + w / 2 - 6} ${y + hh / 2 + 4}c0-7 4-10 12-10 0 7-4 10-12 10z`} fill="none" strokeWidth="2" /></svg></Box>;
}
