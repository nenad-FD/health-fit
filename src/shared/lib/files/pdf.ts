import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as worker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker = worker;
type TextItem = { str: string; transform: number[]; hasEOL: boolean };
window.__pdfText = async (data) => {
  const doc = await pdfjs.getDocument({ data, isEvalSupported: false, useSystemFonts: true } as Parameters<typeof pdfjs.getDocument>[0]).promise; const out: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) { const { items } = await (await doc.getPage(i)).getTextContent(); let y: number | null = null; let line = ''; for (const t of items as TextItem[]) { if (y !== null && Math.abs(t.transform[5] - y) > 3) { out.push(line); line = ''; } line += t.str; y = t.transform[5]; if (t.hasEOL) { out.push(line); line = ''; y = null; } } out.push(line); }
  return out.join('\n');
};
