// Čitanje teksta iz .txt, .docx i .pdf, potpuno u pregledaču
import { strFromU8, unzipSync } from 'fflate';
const loadPdf = () => import('./pdf').catch(() => { throw new Error('Čitač PDF fajlova nije učitan. Nalepite tekst.'); });
const decode = (b: Uint8Array) => { if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1250').decode(b); } };
export async function readFile(file: File): Promise<string> {
  if (file.size > 15e6) throw new Error('Fajl je veći od 15 MB.');
  const b = new Uint8Array(await file.arrayBuffer()); const ext = file.name.split('.').pop()!.toLowerCase();
  if (['txt', 'csv', 'text'].includes(ext)) return decode(b);
  if (ext === 'docx') {
    const z = unzipSync(b, { filter: (f) => f.name === 'word/document.xml' })['word/document.xml']; if (!z) throw new Error('Word dokument nije ispravan.');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'; const doc = new DOMParser().parseFromString(strFromU8(z), 'application/xml');
    return [...doc.getElementsByTagNameNS(W, 'p')].map((p) => [...p.getElementsByTagNameNS(W, '*')].map((e) => (e.localName === 't' ? e.textContent : e.localName === 'br' ? '\n' : e.localName === 'tab' && (e.parentNode as Element).localName === 'r' ? ' ' : '')).join('')).join('\n');
  }
  if (ext === 'pdf') { await loadPdf(); const t = await window.__pdfText!(b); if (!t.trim()) throw new Error('PDF je skeniran i nema tekst. Nalepite tekst izveštaja.'); return t; }
  throw new Error('Podržani su .txt, .docx i .pdf.');
}
