import { useEffect, useRef, useState } from 'react';
import { Autocomplete, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, InputAdornment, InputBase, MenuItem, Paper, Stack, Switch, TextField, Typography } from '@mui/material';
import { EditorContent, useEditor } from '@tiptap/react';
import dayjs from 'dayjs';
import { full } from '@/shared/lib/format';
import { match } from '@/shared/lib/text';
import { useStore } from '@/shared/store/store';
import { Head, Icon, Label } from '@/shared/ui';
import { BLOCKS, day } from '../blocks';
import { CATEGORIES } from '../constants';
import { BlockRow } from './BlockRow';
import { ProgramDoc } from './ProgramDoc';
import { Toolbar } from './Toolbar';
import { docSx, extensions } from './doc';
import type { ChainedCommands, Range } from '@tiptap/core';
import type { Client, Program } from '@/types';
import type { Block } from '../blocks';
import type { Editor } from '@tiptap/react';
import type { ProgramCategory } from '@/types';

/** Meni blokova koji se otvara kucanjem / u editoru */
type Slash = { q: string; top: number; left: number; from: number; i: number; off?: boolean };

/** Stavka koja se ubacuje u dokument: blok sa HTML-om ili komanda editora */
export type Insertable = Pick<Block, 'id' | 'title' | 'hint' | 'icon'> & { html?: Block['html']; run?: (c: ChainedCommands) => ChainedCommands };
const nextDay = (ed: Editor) => { let n = 0; ed.state.doc.descendants((x) => { const m = x.type.name === 'heading' && x.textContent.match(/^Dan (\d+)/); if (m) n = Math.max(n, +m[1]); }); return n + 1; };
const SLASH: Insertable[] = [...BLOCKS,
  { id: 'h2', title: 'Naslov', hint: 'Veliki naslov odeljka', icon: 'ri:h-2', run: (c) => c.setHeading({ level: 2 }) }, { id: 'ul', title: 'Lista', hint: 'Nabrajanje', icon: 'ri:list-unordered', run: (c) => c.toggleBulletList() }, { id: 'ol', title: 'Numerisana lista', hint: 'Koraci po redu', icon: 'ri:list-ordered', run: (c) => c.toggleOrderedList() },
  { id: 'tb', title: 'Tabela', hint: 'Prazna, 3 × 3', icon: 'ri:table-line', run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }) }, { id: 'hr', title: 'Razdelnik', hint: 'Linija između celina', icon: 'ri:separator', run: (c) => c.setHorizontalRule() }];
/** Šabloni: [naziv, ikonica, broj dana, HTML] */
const TEMPLATES: [string, string, number | '', () => string][] = [
  ['Sedmodnevni jelovnik', 'solar:calendar-bold', 7, () => '<p>Kratak uvod: kome je program namenjen i šta je cilj.</p>' + [1, 2, 3, 4, 5, 6, 7].map((n) => day(n)).join('') + '<p></p>'],
  ['Detoks program', 'solar:leaf-bold-duotone', 3, () => '<p>Kratak uvod: kome je program namenjen i šta je cilj.</p>' + BLOCKS[5].html() + BLOCKS[3].html() + day(1) + BLOCKS[2].html()],
  ['Zbirka recepata', 'solar:chef-hat-bold-duotone', '', () => '<p>Recepti koje klijent može slobodno da kombinuje.</p>' + BLOCKS[1].html() + BLOCKS[1].html()],
];
export function Builder({ id }: { id: string }) {
  const { db, save } = useStore(); const stored = db.programs.find((p) => p.id === id);
  const [p, setP] = useState<Program>(() => stored ?? ({ id, name: '', category: 'Detoks', days: 7, status: 'draft', desc: '', html: '' } as Program));
  const [state, setState] = useState<'saved' | 'dirty' | 'new'>(stored ? 'saved' : 'new'); const [preview, setPreview] = useState(false); const [slash, setSlash] = useState<Slash | null>(null); const [link, setLink] = useState<string | null>(null); const [nameErr, setNameErr] = useState(false);
  const latest = useRef(p); latest.current = p; const dirty = useRef(false); const slashRef = useRef<{ key: (e: KeyboardEvent) => boolean } | null>(null); const file = useRef<HTMLInputElement>(null); const nameRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const change = (x: Partial<Program>) => { dirty.current = true; setState('dirty'); setP((o) => ({ ...o, ...x })); };
  const flush = () => { if (!dirty.current) return; dirty.current = false; const c = latest.current; save('programs', { ...c, name: c.name.trim() || 'Program bez naziva', days: +(c.days as number) || null, updatedAt: dayjs().format('YYYY-MM-DD') }); setState('saved'); };
  // Automatsko čuvanje: posle kratke pauze u kucanju i pri izlasku sa stranice
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(flush, 700); return () => clearTimeout(t); }, [p]);
  useEffect(() => () => flush(), []);

  const editor = useEditor({
    extensions, content: p.html, shouldRerenderOnTransaction: true,
    editorProps: { attributes: { 'aria-label': 'Sadržaj programa' }, handleKeyDown: (_, e) => slashRef.current?.key(e) ?? false },
    onUpdate: ({ editor: ed }) => change({ html: ed.isEmpty ? '' : ed.getHTML() }),
    onTransaction: ({ editor: ed }) => {
      const { $from, empty } = ed.state.selection; const m = empty && $from.parent.type.name === 'paragraph' && ed.isFocused && $from.parent.textBetween(0, $from.parentOffset, '\n', '￼').match(/^\/([^/]{0,20})$/);
      if (!m) return setSlash(null);
      const c = ed.view.coordsAtPos(ed.state.selection.from); setSlash((s) => ({ q: m[1], top: c.bottom, left: c.left, from: ed.state.selection.from - m[0].length, i: s?.q === m[1] ? s.i : 0, off: s?.off }));
    },
  });
  const insert = (b: Insertable, range?: Range) => {
    const c = editor!.chain().focus(); if (range) c.deleteRange(range);
    if (b.run) return b.run(c).run();
    const { $from } = editor!.state.selection; const html = b.html!(nextDay(editor!));
    if (range) c.insertContent(html).run();
    else { // ubacuje posle bloka u kome je kursor, da se ne prekine tabela ili rečenica
      const top = $from.depth ? $from.node(1) : null; const at = top ? (top.type.name === 'paragraph' && !top.childCount ? { from: $from.before(1), to: $from.after(1) } : $from.after(1)) : editor!.state.doc.content.size;
      c.insertContentAt(at, html).run();
    }
    editor!.commands.scrollIntoView();
  };
  const items = slash && !slash.off ? SLASH.filter((b) => match(b.title, slash.q)) : [];
  const pick = (b: Insertable) => insert(b, { from: slash!.from, to: editor!.state.selection.from });
  slashRef.current = items.length ? { key: (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { setSlash((s) => ({ ...s!, i: (s!.i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length })); return true; }
    if (e.key === 'Enter') { pick(items[slash!.i] ?? items[0]); return true; }
    if (e.key === 'Escape') { setSlash((s) => ({ ...s!, off: true })); return true; } return false;
  } } : null;

  const assigned = db.clients.filter((c) => c.programIds.includes(id));
  const assign = (list: Client[]) => { if (!stored) { dirty.current = true; flush(); } db.clients.forEach((c) => { const on = list.some((x) => x.id === c.id); if (on !== c.programIds.includes(id)) save('clients', { id: c.id, programIds: on ? [...c.programIds, id] : c.programIds.filter((x) => x !== id) }); }); };
  const publish = (on: boolean) => { if (on && !p.name.trim()) { setNameErr(true); nameRef.current?.focus(); return; } change({ status: on ? 'published' : 'draft' }); };
  const image = (f: File | undefined) => { if (!f?.type.startsWith('image/')) return; const r = new FileReader(); r.onload = () => { const im = new window.Image(); im.onload = () => { const s = Math.min(1, 1000 / im.width); const cv = document.createElement('canvas'); cv.width = im.width * s; cv.height = im.height * s; cv.getContext('2d')!.drawImage(im, 0, 0, cv.width, cv.height); editor!.chain().focus().setImage({ src: cv.toDataURL('image/webp', 0.8), alt: '' }).run(); }; im.src = r.result as string; }; r.readAsDataURL(f); };
  if (!editor) return null;
  return (<>
    <Head back="programi" title={stored ? 'Izmena programa' : 'Novi program'} crumbs={[['Programi', 'programi'], [p.name || 'Novi program']]} action={<>
      <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 0.75, mr: 1, color: 'text.secondary', typography: 'body2' }}>{state === 'saved' && <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'success.main' }} />}{{ saved: 'Sačuvano', dirty: 'Čuvanje…', new: 'Čuva se automatski' }[state]}</Stack>
      <Button variant="outlined" startIcon={<Icon i="solar:eye-bold" />} onClick={() => setPreview(true)}>Prikaz</Button>{p.status === 'draft' ? <Button variant="contained" onClick={() => publish(true)}>Objavi</Button> : <Label color="success" sx={{ height: 40, px: 1.5 }}>Objavljen</Label>}</>} />
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 300px' }, alignItems: 'start' }}>
      <Card sx={{ overflow: 'visible' }}>
        <Toolbar editor={editor} insert={insert} onLink={() => setLink(editor.getAttributes('link').href || '')} onImage={() => file.current!.click()} /><input ref={file} type="file" accept="image/*" hidden onChange={(e) => { image(e.target.files![0]); e.target.value = ''; }} />
        <Box sx={{ maxWidth: 800, mx: 'auto', px: { xs: 2, sm: 5 }, pt: { xs: 3, sm: 5 }, pb: 8 }}>
          <InputBase inputRef={nameRef} id="program-name" multiline fullWidth placeholder="Naziv programa" value={p.name} onChange={(e) => { setNameErr(false); change({ name: e.target.value.replace(/\n/g, '') }); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); editor.commands.focus('start'); } }} inputProps={{ 'aria-label': 'Naziv programa' }} sx={{ typography: 'h3', p: 0 }} />
          {nameErr && <Typography variant="body2" sx={{ color: 'error.main' }}>Unesite naziv pre objavljivanja.</Typography>}
          {editor.isEmpty && <Box sx={{ my: 3 }}><Typography variant="subtitle2" sx={{ mb: 1.5 }}>Počnite od šablona</Typography><Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>{TEMPLATES.map(([t, i, days, html]) => <Button key={t} variant="outlined" startIcon={<Icon i={i} sx={{ color: 'primary.main' }} />} onClick={() => { editor.chain().setContent(html(), { emitUpdate: true }).focus('start').run(); change({ days }); }}>{t}</Button>)}</Stack></Box>}
          <Box sx={docSx}><EditorContent editor={editor} /></Box>
        </Box>
      </Card>
      <Stack sx={{ gap: 3, position: { md: 'sticky' }, top: { md: 84 }, maxHeight: { md: 'calc(100vh - 100px)' }, overflow: { md: 'auto' }, mx: { md: -1.5 }, px: { md: 1.5 }, pb: 2 }}>
        <Card sx={{ p: 2, flexShrink: 0 }}><Typography variant="subtitle1" component="h2" sx={{ px: 1, pb: 1 }}>Ubaci blok</Typography>{BLOCKS.map((b) => <BlockRow key={b.id} b={b} onClick={() => insert(b)} />)}</Card>
        <Card sx={{ p: 3, flexShrink: 0 }}><Typography variant="subtitle1" component="h2" sx={{ mb: 2.5 }}>Podešavanja</Typography><Stack sx={{ gap: 2.5 }}>
          <TextField id="p-cat" select label="Kategorija" value={p.category} onChange={(e) => change({ category: e.target.value as ProgramCategory })}>{Object.keys(CATEGORIES).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField>
          <TextField id="p-days" label="Trajanje" value={p.days ?? ''} onChange={(e) => change({ days: e.target.value.replace(/\D/g, '').slice(0, 3) })} slotProps={{ htmlInput: { inputMode: 'numeric' }, input: { endAdornment: <InputAdornment position="end">dana</InputAdornment> } }} />
          <TextField id="p-desc" label="Kratak opis" multiline minRows={2} value={p.desc} onChange={(e) => change({ desc: e.target.value })} />
          <Autocomplete id="p-clients" multiple options={db.clients} value={assigned} getOptionLabel={(c: Client) => full(c)} isOptionEqualToValue={(a, b) => a.id === b.id} onChange={(_, x) => assign(x)} noOptionsText="Nema klijenata" renderInput={(x) => <TextField {...x} label="Dodeljen klijentima" helperText="Dodaje se uz ostalo što klijent već ima" />} />
          <FormControlLabel control={<Switch checked={p.status === 'published'} onChange={(e) => publish(e.target.checked)} />} label="Vidljiv klijentima" /></Stack></Card>
      </Stack>
    </Box>
    {items.length > 0 && slash && <Paper role="listbox" aria-label="Blokovi" onMouseDown={(e) => e.preventDefault()} sx={{ position: 'fixed', zIndex: 1300, left: Math.max(8, Math.min(slash.left, innerWidth - 300)), width: 288, maxHeight: 300, overflow: 'auto', p: 0.75, borderRadius: 1.5, boxShadow: 16, ...(slash.top + 320 > innerHeight ? { bottom: innerHeight - slash.top + 30 } : { top: slash.top + 8 }) }}>{items.map((b, i) => <BlockRow key={b.id} b={b} on={i === slash.i} onClick={() => pick(b)} />)}</Paper>}
    <Dialog open={link !== null} onClose={() => setLink(null)} fullWidth maxWidth="xs"><form onSubmit={(e) => { e.preventDefault(); const u = link!.trim(); const c = editor.chain().focus().extendMarkRange('link'); if (!u) c.unsetLink().run(); else { const href = /^(https?:|mailto:|tel:)/i.test(u) ? u : 'https://' + u; editor.state.selection.empty && !editor.isActive('link') ? c.insertContent([{ type: 'text', text: u, marks: [{ type: 'link', attrs: { href } }] }]).run() : c.setLink({ href }).run(); } setLink(null); }}><DialogTitle>Link</DialogTitle><DialogContent><TextField id="link-url" autoFocus fullWidth label="Adresa" placeholder="www.primer.rs" value={link ?? ''} onChange={(e) => setLink(e.target.value)} sx={{ mt: 1 }} /></DialogContent><DialogActions><Button variant="outlined" onClick={() => setLink(null)}>Otkaži</Button><Button variant="contained" type="submit">{link ? 'Primeni' : 'Ukloni link'}</Button></DialogActions></form></Dialog>
    <Dialog open={preview} onClose={() => setPreview(false)} fullWidth maxWidth="md"><DialogTitle component="div" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>Kako vidi klijent<IconButton aria-label="Zatvori" onClick={() => setPreview(false)}><Icon i="solar:close-circle-bold" /></IconButton></DialogTitle><DialogContent><Box sx={{ maxWidth: 720, mx: 'auto', py: 4 }}><ProgramDoc p={p} /></Box></DialogContent></Dialog>
  </>);
}
