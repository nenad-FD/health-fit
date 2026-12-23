const CYR: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'đ', е: 'e', ж: 'ž', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'ć', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'č', џ: 'dž', ш: 'š' };
export const latin = (s: string) => s.replace(/[Ѐ-ӿ]/g, (c: string) => { const l = CYR[c.toLowerCase()]; return !l ? c : c === c.toLowerCase() ? l : l[0].toUpperCase() + l.slice(1); });
export const fold = (s: string) => latin(s.normalize('NFC')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj').replace(/\s+/g, ' ').trim();
const simpleFold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj');
export const match = (hay: string, q: string) => simpleFold(hay).includes(simpleFold(q.trim()));
// Prepoznavanje naziva u slobodnom tekstu, otporno na padeže: „krema protiv anemije“ nalazi „Krem protiv anemije“
const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
const stem = (w: string) => (w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w.length > 3 ? w.slice(0, 3) : w);
export const mentions = (text: string, name: string) => {
  const t = words(text); const n = words(name).map(stem); if (!n.length) return false;
  for (let i = 0; i + n.length <= t.length; i++) if (n.every((s, j) => t[i + j].startsWith(s))) return true;
  return false;
};
