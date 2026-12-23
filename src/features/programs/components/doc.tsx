// Dokument programa: TipTap ekstenzije, stilovi i prikaz. Minimals takođe koristi TipTap.
import { Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { TableKit } from '@tiptap/extension-table';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import Image from '@tiptap/extension-image';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import { Placeholder } from '@tiptap/extensions';
import { Box } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';

const Callout = Node.create({
  name: 'callout', group: 'block', content: 'block+', defining: true,
  addAttributes: () => ({ tone: { default: 'info', parseHTML: (e) => e.getAttribute('data-callout'), renderHTML: (a) => ({ 'data-callout': a.tone }) } }),
  parseHTML: () => [{ tag: 'div[data-callout]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes), 0],
});
export const extensions = [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false } }), TableKit.configure({ table: { resizable: false } }), TaskList, TaskItem.configure({ nested: true }), Image.configure({ allowBase64: true }), Highlight, Callout,
  TextAlign.configure({ types: ['heading', 'paragraph'] }), Placeholder.configure({ placeholder: 'Počnite da pišete ili ukucajte / za blokove' }),
];

export const docSx = (t: Theme) => ({
  fontSize: 16, lineHeight: 1.65, overflowWrap: 'anywhere', '& .tiptap': { outline: 'none', minHeight: 360 },
  '& p': { my: 1 }, '& h1': { typography: 'h4', mt: 4, mb: 1.5 }, '& h2': { typography: 'h5', mt: 4, mb: 1.5 }, '& h3': { typography: 'h6', mt: 3, mb: 1 }, '& h2, & h3': { breakAfter: 'avoid' },
  '& a': { color: 'primary.main' }, '& ul, & ol': { pl: 3, my: 1 }, '& li > p': { my: 0.5 }, '& mark': { bgcolor: alpha(t.palette.warning.main, 0.32), color: 'inherit', borderRadius: 0.5, px: 0.25 },
  '& blockquote': { m: 0, my: 2, pl: 2.5, borderLeft: `3px solid ${t.palette.divider}`, color: 'text.secondary' }, '& hr': { border: 0, borderTop: `1px dashed ${alpha(t.palette.grey[500], 0.4)}`, my: 3 }, '& img': { maxWidth: '100%', borderRadius: 1.5, display: 'block', my: 2 },
  '& .tableWrapper': { overflowX: 'auto', my: 2 }, '& table': { width: '100%', borderCollapse: 'separate', borderSpacing: 0, border: 1, borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden', my: 2, tableLayout: 'fixed' },
  '& th, & td': { p: 1.25, textAlign: 'left', verticalAlign: 'top', borderBottom: `1px dashed ${t.palette.divider}`, fontSize: 15, position: 'relative', '& p': { m: 0 } }, '& th': { bgcolor: 'background.neutral', color: 'text.secondary', fontWeight: 600, fontSize: 14 }, '& tr:last-child > td': { borderBottom: 0 }, '& .selectedCell': { bgcolor: alpha(t.palette.primary.main, 0.12) },
  '& ul[data-type=taskList]': { listStyle: 'none', pl: 0, '& li': { display: 'flex', gap: 1.5, alignItems: 'flex-start' }, '& li > label': { flexShrink: 0, mt: 0.5, userSelect: 'none' }, '& li > div': { flex: 1, minWidth: 0 }, '& li > div > p': { my: 0.5 }, '& input': { width: 18, height: 18, m: 0, mt: '3px', accentColor: t.palette.primary.main } },
  '& [data-callout]': { my: 2, px: 2.5, py: 1.5, borderRadius: 1.5, bgcolor: alpha(t.palette.info.main, 0.12), color: t.palette.info[t.palette.mode === 'dark' ? 'lighter' : 'darker'] }, '& [data-callout=warning]': { bgcolor: alpha(t.palette.warning.main, 0.16), color: t.palette.warning[t.palette.mode === 'dark' ? 'lighter' : 'darker'] },
  '& p.is-editor-empty:first-of-type::before': { content: 'attr(data-placeholder)', color: 'text.secondary', float: 'left', height: 0, pointerEvents: 'none' },
});
// html dolazi isključivo iz TipTap šeme (editor.getHTML). Na serveru ga svakako treba sanitizovati.
export const DocView = ({ html }: { html: string }) => <Box sx={docSx} dangerouslySetInnerHTML={{ __html: html || '<p>Program još nema sadržaj.</p>' }} />;
