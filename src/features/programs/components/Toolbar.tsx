import { useState } from 'react';
import { Box, Button, Divider, IconButton, Menu, MenuItem, Stack, Tooltip } from '@mui/material';
import { Icon } from '@/shared/ui';
import { BLOCKS } from '../blocks';
import type { Block } from '../blocks';
import type { Editor } from '@tiptap/react';
import type { ChainedCommands } from '@tiptap/core';

const STYLES: [string, number][] = [['Običan tekst', 0], ['Naslov 1', 1], ['Naslov 2', 2], ['Naslov 3', 3]];
export function Toolbar({ editor: ed, insert, onLink, onImage }: { editor: Editor; insert: (b: Block) => void; onLink: () => void; onImage: () => void }) {
  const [a, setA] = useState<HTMLElement | null>(null); const [ins, setIns] = useState<HTMLElement | null>(null); const run = (f: (c: ChainedCommands) => ChainedCommands) => f(ed.chain().focus()).run();
  const B = ({ i, t, on, f, off }: { i: string; t: string; on?: boolean; f: () => void; off?: boolean }) => <Tooltip title={t}><span><IconButton aria-label={t} aria-pressed={!!on} disabled={off} onMouseDown={(e) => e.preventDefault()} onClick={f} sx={{ width: 34, height: 34, borderRadius: 0.75, color: 'text.primary', bgcolor: on ? 'action.selected' : 'transparent' }}><Icon i={i} size={19} /></IconButton></span></Tooltip>;
  const D = <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />; const cur = STYLES.find(([, l]) => l && ed.isActive('heading', { level: l })) ?? STYLES[0];
  const al = (v: string, i: string, t: string) => <B i={i} t={t} on={ed.isActive({ textAlign: v })} f={() => run((c) => c.setTextAlign(v))} />;
  return (
    <Box role="toolbar" aria-label="Formatiranje" sx={{ position: 'sticky', top: 68, zIndex: 10, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', borderRadius: '16px 16px 0 0', p: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', rowGap: 0.5 }}>
      <Button size="small" variant="outlined" onClick={(e) => setA(e.currentTarget)} endIcon={<Icon i="solar:alt-arrow-down-linear" size={14} />} sx={{ fontWeight: 500, minWidth: 128, justifyContent: 'space-between', mr: 0.5 }}>{cur[0]}</Button>
      <Menu open={!!a} anchorEl={a} onClose={() => setA(null)}>{STYLES.map(([t, l]) => <MenuItem key={t} selected={t === cur[0]} onClick={() => { setA(null); setTimeout(() => run((c) => (l ? c.setHeading({ level: l as 1 | 2 | 3 }) : c.setParagraph()))); }} sx={l ? { fontWeight: 700, fontSize: 22 - l * 2 } : {}}>{t}</MenuItem>)}</Menu>
      <B i="ri:bold" t="Podebljano" on={ed.isActive('bold')} f={() => run((c) => c.toggleBold())} /><B i="ri:italic" t="Kurziv" on={ed.isActive('italic')} f={() => run((c) => c.toggleItalic())} /><B i="ri:underline" t="Podvučeno" on={ed.isActive('underline')} f={() => run((c) => c.toggleUnderline())} /><B i="ri:strikethrough" t="Precrtano" on={ed.isActive('strike')} f={() => run((c) => c.toggleStrike())} /><B i="ri:mark-pen-line" t="Obeleži" on={ed.isActive('highlight')} f={() => run((c) => c.toggleHighlight())} />{D}
      <B i="ri:list-unordered" t="Lista" on={ed.isActive('bulletList')} f={() => run((c) => c.toggleBulletList())} /><B i="ri:list-ordered" t="Numerisana lista" on={ed.isActive('orderedList')} f={() => run((c) => c.toggleOrderedList())} /><B i="ri:list-check-2" t="Lista za štikliranje" on={ed.isActive('taskList')} f={() => run((c) => c.toggleTaskList())} />{D}
      {al('left', 'ri:align-left', 'Levo')}{al('center', 'ri:align-center', 'Centrirano')}{al('right', 'ri:align-right', 'Desno')}{D}
      <B i="ri:double-quotes-l" t="Citat" on={ed.isActive('blockquote')} f={() => run((c) => c.toggleBlockquote())} /><B i="ri:link" t="Link" on={ed.isActive('link')} f={onLink} /><B i="ri:image-line" t="Slika" f={onImage} /><B i="ri:table-line" t="Tabela" f={() => run((c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }))} /><B i="ri:format-clear" t="Ukloni formatiranje" f={() => run((c) => c.unsetAllMarks().clearNodes())} />{D}
      <B i="ri:arrow-go-back-line" t="Poništi" off={!ed.can().undo()} f={() => run((c) => c.undo())} /><B i="ri:arrow-go-forward-line" t="Ponovi" off={!ed.can().redo()} f={() => run((c) => c.redo())} />
      <Button size="small" variant="soft" startIcon={<Icon i="solar:add-circle-bold" size={18} />} onClick={(e) => setIns(e.currentTarget)} sx={{ ml: 0.5, display: { md: 'none' } }}>Blok</Button>
      <Menu open={!!ins} anchorEl={ins} onClose={() => setIns(null)}>{BLOCKS.map((b) => <MenuItem key={b.id} onClick={() => { setIns(null); setTimeout(() => insert(b)); }}><Icon i={b.icon} />{b.title}</MenuItem>)}</Menu>
      {ed.isActive('table') && <Stack direction="row" sx={{ width: 1, gap: 0.5, pt: 0.5, flexWrap: 'wrap' }}>{([['Dodaj red', (c) => c.addRowAfter()], ['Dodaj kolonu', (c) => c.addColumnAfter()], ['Obriši red', (c) => c.deleteRow()], ['Obriši kolonu', (c) => c.deleteColumn()], ['Obriši tabelu', (c) => c.deleteTable()]] as [string, (c: ChainedCommands) => ChainedCommands][]).map(([t, f]) => <Button key={t} size="small" variant="soft" onMouseDown={(e) => e.preventDefault()} onClick={() => run(f)}>{t}</Button>)}</Stack>}
    </Box>
  );
}
