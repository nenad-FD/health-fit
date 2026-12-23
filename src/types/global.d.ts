// Globalne deklaracije: PDF čitač se učitava naknadno i ostavlja funkciju na window
declare module 'pdfjs-dist/legacy/build/pdf.worker.mjs';
interface Window { __pdfText?: (data: Uint8Array) => Promise<string> }
declare var pdfjsWorker: unknown;
