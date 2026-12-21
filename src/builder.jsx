import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { alpha } from '@mui/material/styles';
import { Autocomplete, Box, Button, ButtonBase, Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, IconButton, InputAdornment, InputBase, Menu, MenuItem, Paper, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { EditorContent, useEditor } from '@tiptap/react';
import { BLOCKS, CATEGORIES, day } from './data';
import { useStore } from './store';
import { Head, Icon, Label, full, plural } from './ui';
import { DocView, docSx, extensions } from './doc';
import { match } from './layout';

const STYLES = [['Običan tekst', 0], ['Naslov 1', 1], ['Naslov 2', 2], ['Naslov 3', 3]];
const nextDay = (ed) => { let n = 0; ed.state.doc.descendants((x) => { const m = x.type.name === 'heading' && x.textContent.match(/^Dan (\d+)/); if (m) n = Math.max(n, +m[1]); }); return n + 1; };
const SLASH = [...BLOCKS,
  { id: 'h2', title: 'Naslov', hint: 'Veliki naslov odeljka', icon: 'ri:h-2', run: (c) => c.setHeading({ level: 2 }) }, { id: 'ul', title: 'Lista', hint: 'Nabrajanje', icon: 'ri:list-unordered', run: (c) => c.toggleBulletList() }, { id: 'ol', title: 'Numerisana lista', hint: 'Koraci po redu', icon: 'ri:list-ordered', run: (c) => c.toggleOrderedList() },
  { id: 'tb', title: 'Tabela', hint: 'Prazna, 3 × 3', icon: 'ri:table-line', run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }) }, { id: 'hr', title: 'Razdelnik', hint: 'Linija između celina', icon: 'ri:separator', run: (c) => c.setHorizontalRule() }];
const TEMPLATES = [
  ['Sedmodnevni jelovnik', 'solar:calendar-bold', 7, () => '<p>Kratak uvod: kome je program namenjen i šta je cilj.</p>' + [1, 2, 3, 4, 5, 6, 7].map((n) => day(n)).join('') + '<p></p>'],
  ['Detoks program', 'solar:leaf-bold-duotone', 3, () => '<p>Kratak uvod: kome je program namenjen i šta je cilj.</p>' + BLOCKS[5].html() + BLOCKS[3].html() + day(1) + BLOCKS[2].html()],
  ['Zbirka recepata', 'solar:chef-hat-bold-duotone', '', () => '<p>Recepti koje klijent može slobodno da kombinuje.</p>' + BLOCKS[1].html() + BLOCKS[1].html()],
];

export function Builder({ id }) {
  const { db, save } = useStore(); const stored = db.programs.find((p) => p.id === id);
  const [p, setP] = useState(() => stored ?? { id, name: '', category: 'Detoks', days: 7, status: 'draft', desc: '', html: '' });
  const [state, setState] = useState(stored ? 'saved' : 'new'); const [preview, setPreview] = useState(false); const [slash, setSlash] = useState(null); const [link, setLink] = useState(null); const [nameErr, setNameErr] = useState(false);
  const latest = useRef(p); latest.current = p; const dirty = useRef(false); const slashRef = useRef(null); const file = useRef(); const nameRef = useRef();
  const change = (x) => { dirty.current = true; setState('dirty'); setP((o) => ({ ...o, ...x })); };
  const flush = () => { if (!dirty.current) return; dirty.current = false; const c = latest.current; save('programs', { ...c, name: c.name.trim() || 'Program bez naziva', days: +c.days || null, updatedAt: dayjs().format('YYYY-MM-DD') }); setState('saved'); };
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
  const insert = (b, range) => {
    const c = editor.chain().focus(); if (range) c.deleteRange(range);
    if (b.run) return b.run(c).run();
    const { $from } = editor.state.selection; const html = b.html(nextDay(editor));
    if (range) c.insertContent(html).run();
    else { // ubacuje posle bloka u kome je kursor, da se ne prekine tabela ili rečenica
      const top = $from.depth ? $from.node(1) : null; const at = top ? (top.type.name === 'paragraph' && !top.childCount ? { from: $from.before(1), to: $from.after(1) } : $from.after(1)) : editor.state.doc.content.size;
      c.insertContentAt(at, html).run();
    }
    editor.commands.scrollIntoView();
  };
  const items = slash && !slash.off ? SLASH.filter((b) => match(b.title, slash.q)) : [];
  const pick = (b) => insert(b, { from: slash.from, to: editor.state.selection.from });
  slashRef.current = items.length ? { key: (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { setSlash((s) => ({ ...s, i: (s.i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length })); return true; }
    if (e.key === 'Enter') { pick(items[slash.i] ?? items[0]); return true; }
    if (e.key === 'Escape') { setSlash((s) => ({ ...s, off: true })); return true; } return false;
  } } : null;

  const assigned = db.clients.filter((c) => c.programIds.includes(id));
  const assign = (list) => { if (!stored) { dirty.current = true; flush(); } db.clients.forEach((c) => { const on = list.some((x) => x.id === c.id); if (on !== c.programIds.includes(id)) save('clients', { id: c.id, programIds: on ? [...c.programIds, id] : c.programIds.filter((x) => x !== id) }); }); };
  const publish = (on) => { if (on && !p.name.trim()) { setNameErr(true); nameRef.current?.focus(); return; } change({ status: on ? 'published' : 'draft' }); };
  const image = (f) => { if (!f?.type.startsWith('image/')) return; const r = new FileReader(); r.onload = () => { const im = new window.Image(); im.onload = () => { const s = Math.min(1, 1000 / im.width); const cv = document.createElement('canvas'); cv.width = im.width * s; cv.height = im.height * s; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); editor.chain().focus().setImage({ src: cv.toDataURL('image/webp', 0.8), alt: '' }).run(); }; im.src = r.result; }; r.readAsDataURL(f); };
  if (!editor) return null;
  return (<>
    <Head back="programi" title={stored ? 'Izmena programa' : 'Novi program'} crumbs={[['Programi', 'programi'], [p.name || 'Novi program']]} action={<>
      <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 0.75, mr: 1, color: 'text.secondary', typography: 'body2' }}>{state === 'saved' && <Icon i="solar:check-circle-bold" size={18} sx={{ color: 'success.main' }} />}{{ saved: 'Sačuvano', dirty: 'Čuvanje…', new: 'Čuva se automatski' }[state]}</Stack>
      <Button variant="outlined" startIcon={<Icon i="solar:eye-bold" />} onClick={() => setPreview(true)}>Prikaz</Button>{p.status === 'draft' ? <Button variant="contained" onClick={() => publish(true)}>Objavi</Button> : <Label color="success" sx={{ height: 40, px: 1.5 }}>Objavljen</Label>}</>} />
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 300px' }, alignItems: 'start' }}>
      <Card sx={{ overflow: 'visible' }}>
        <Toolbar editor={editor} insert={insert} onLink={() => setLink(editor.getAttributes('link').href || '')} onImage={() => file.current.click()} /><input ref={file} type="file" accept="image/*" hidden onChange={(e) => { image(e.target.files[0]); e.target.value = ''; }} />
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
          <TextField id="p-cat" select label="Kategorija" value={p.category} onChange={(e) => change({ category: e.target.value })}>{Object.keys(CATEGORIES).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField>
          <TextField id="p-days" label="Trajanje" value={p.days ?? ''} onChange={(e) => change({ days: e.target.value.replace(/\D/g, '').slice(0, 3) })} slotProps={{ htmlInput: { inputMode: 'numeric' }, input: { endAdornment: <InputAdornment position="end">dana</InputAdornment> } }} />
          <TextField id="p-desc" label="Kratak opis" multiline minRows={2} value={p.desc} onChange={(e) => change({ desc: e.target.value })} />
          <Autocomplete id="p-clients" multiple options={db.clients} value={assigned} getOptionLabel={full} isOptionEqualToValue={(a, b) => a.id === b.id} onChange={(_, x) => assign(x)} noOptionsText="Nema klijenata" renderInput={(x) => <TextField {...x} label="Dodeljen klijentima" helperText="Dodaje se uz ostalo što klijent već ima" />} />
          <FormControlLabel control={<Switch checked={p.status === 'published'} onChange={(e) => publish(e.target.checked)} />} label="Vidljiv klijentima" /></Stack></Card>
      </Stack>
    </Box>
    {items.length > 0 && <Paper role="listbox" aria-label="Blokovi" onMouseDown={(e) => e.preventDefault()} sx={{ position: 'fixed', zIndex: 1300, left: Math.max(8, Math.min(slash.left, innerWidth - 300)), width: 288, maxHeight: 300, overflow: 'auto', p: 0.75, borderRadius: 1.5, boxShadow: 16, ...(slash.top + 320 > innerHeight ? { bottom: innerHeight - slash.top + 30 } : { top: slash.top + 8 }) }}>{items.map((b, i) => <BlockRow key={b.id} b={b} on={i === slash.i} onClick={() => pick(b)} />)}</Paper>}
    <Dialog open={link !== null} onClose={() => setLink(null)} fullWidth maxWidth="xs"><form onSubmit={(e) => { e.preventDefault(); const u = link.trim(); const c = editor.chain().focus().extendMarkRange('link'); if (!u) c.unsetLink().run(); else { const href = /^(https?:|mailto:|tel:)/i.test(u) ? u : 'https://' + u; editor.state.selection.empty && !editor.isActive('link') ? c.insertContent([{ type: 'text', text: u, marks: [{ type: 'link', attrs: { href } }] }]).run() : c.setLink({ href }).run(); } setLink(null); }}><DialogTitle>Link</DialogTitle><DialogContent><TextField id="link-url" autoFocus fullWidth label="Adresa" placeholder="www.primer.rs" value={link ?? ''} onChange={(e) => setLink(e.target.value)} sx={{ mt: 1 }} /></DialogContent><DialogActions><Button variant="outlined" onClick={() => setLink(null)}>Otkaži</Button><Button variant="contained" type="submit">{link ? 'Primeni' : 'Ukloni link'}</Button></DialogActions></form></Dialog>
    <Dialog open={preview} onClose={() => setPreview(false)} fullWidth maxWidth="md"><DialogTitle component="div" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>Kako vidi klijent<IconButton aria-label="Zatvori" onClick={() => setPreview(false)}><Icon i="solar:close-circle-bold" /></IconButton></DialogTitle><DialogContent><Box sx={{ maxWidth: 720, mx: 'auto', py: 4 }}><ProgramDoc p={p} /></Box></DialogContent></Dialog>
  </>);
}
export const ProgramDoc = ({ p }) => <><Stack direction="row" sx={{ gap: 1, mb: 1.5 }}><Label color={CATEGORIES[p.category]}>{p.category}</Label>{p.days && <Label>{plural(+p.days, 'dan', 'dana', 'dana')}</Label>}</Stack><Typography variant="h3" component="h1" sx={{ mb: 2 }}>{p.name || 'Program bez naziva'}</Typography><DocView html={p.html} /></>;

const BlockRow = ({ b, onClick, on }) => <ButtonBase role={on === undefined ? undefined : 'option'} aria-selected={on} onMouseDown={(e) => e.preventDefault()} onClick={onClick} ref={(el) => { if (on && el) el.scrollIntoView({ block: 'nearest' }); }} sx={{ width: 1, gap: 1.5, p: 1, borderRadius: 1, textAlign: 'left', justifyContent: 'flex-start', bgcolor: on ? 'action.selected' : 'transparent', '&:hover': { bgcolor: 'action.hover' } }}><Box sx={(t) => ({ width: 36, height: 36, borderRadius: 1, display: 'grid', placeItems: 'center', flexShrink: 0, color: 'primary.main', bgcolor: alpha(t.palette.primary.main, 0.1) })}><Icon i={b.icon} /></Box><Box><Typography variant="subtitle2" sx={{ lineHeight: 1.4 }}>{b.title}</Typography><Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.3, display: 'block' }}>{b.hint}</Typography></Box></ButtonBase>;

function Toolbar({ editor: ed, insert, onLink, onImage }) {
  const [a, setA] = useState(null); const [ins, setIns] = useState(null); const run = (f) => f(ed.chain().focus()).run();
  const B = ({ i, t, on, f, off }) => <Tooltip title={t}><span><IconButton aria-label={t} aria-pressed={!!on} disabled={off} onMouseDown={(e) => e.preventDefault()} onClick={f} sx={{ width: 34, height: 34, borderRadius: 0.75, color: 'text.primary', bgcolor: on ? 'action.selected' : 'transparent' }}><Icon i={i} size={19} /></IconButton></span></Tooltip>;
  const D = <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />; const cur = STYLES.find(([, l]) => l && ed.isActive('heading', { level: l })) ?? STYLES[0];
  const al = (v, i, t) => <B i={i} t={t} on={ed.isActive({ textAlign: v })} f={() => run((c) => c.setTextAlign(v))} />;
  return (
    <Box role="toolbar" aria-label="Formatiranje" sx={{ position: 'sticky', top: 68, zIndex: 10, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', borderRadius: '16px 16px 0 0', p: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', rowGap: 0.5 }}>
      <Button size="small" variant="outlined" onClick={(e) => setA(e.currentTarget)} endIcon={<Icon i="solar:alt-arrow-down-linear" size={14} />} sx={{ fontWeight: 500, minWidth: 128, justifyContent: 'space-between', mr: 0.5 }}>{cur[0]}</Button>
      <Menu open={!!a} anchorEl={a} onClose={() => setA(null)}>{STYLES.map(([t, l]) => <MenuItem key={t} selected={t === cur[0]} onClick={() => { setA(null); setTimeout(() => run((c) => (l ? c.setHeading({ level: l }) : c.setParagraph()))); }} sx={l ? { fontWeight: 700, fontSize: 22 - l * 2 } : {}}>{t}</MenuItem>)}</Menu>
      <B i="ri:bold" t="Podebljano" on={ed.isActive('bold')} f={() => run((c) => c.toggleBold())} /><B i="ri:italic" t="Kurziv" on={ed.isActive('italic')} f={() => run((c) => c.toggleItalic())} /><B i="ri:underline" t="Podvučeno" on={ed.isActive('underline')} f={() => run((c) => c.toggleUnderline())} /><B i="ri:strikethrough" t="Precrtano" on={ed.isActive('strike')} f={() => run((c) => c.toggleStrike())} /><B i="ri:mark-pen-line" t="Obeleži" on={ed.isActive('highlight')} f={() => run((c) => c.toggleHighlight())} />{D}
      <B i="ri:list-unordered" t="Lista" on={ed.isActive('bulletList')} f={() => run((c) => c.toggleBulletList())} /><B i="ri:list-ordered" t="Numerisana lista" on={ed.isActive('orderedList')} f={() => run((c) => c.toggleOrderedList())} /><B i="ri:list-check-2" t="Lista za štikliranje" on={ed.isActive('taskList')} f={() => run((c) => c.toggleTaskList())} />{D}
      {al('left', 'ri:align-left', 'Levo')}{al('center', 'ri:align-center', 'Centrirano')}{al('right', 'ri:align-right', 'Desno')}{D}
      <B i="ri:double-quotes-l" t="Citat" on={ed.isActive('blockquote')} f={() => run((c) => c.toggleBlockquote())} /><B i="ri:link" t="Link" on={ed.isActive('link')} f={onLink} /><B i="ri:image-line" t="Slika" f={onImage} /><B i="ri:table-line" t="Tabela" f={() => run((c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }))} /><B i="ri:format-clear" t="Ukloni formatiranje" f={() => run((c) => c.unsetAllMarks().clearNodes())} />{D}
      <B i="ri:arrow-go-back-line" t="Poništi" off={!ed.can().undo()} f={() => run((c) => c.undo())} /><B i="ri:arrow-go-forward-line" t="Ponovi" off={!ed.can().redo()} f={() => run((c) => c.redo())} />
      <Button size="small" variant="soft" startIcon={<Icon i="solar:add-circle-bold" size={18} />} onClick={(e) => setIns(e.currentTarget)} sx={{ ml: 0.5, display: { md: 'none' } }}>Blok</Button>
      <Menu open={!!ins} anchorEl={ins} onClose={() => setIns(null)}>{BLOCKS.map((b) => <MenuItem key={b.id} onClick={() => { setIns(null); setTimeout(() => insert(b)); }}><Icon i={b.icon} />{b.title}</MenuItem>)}</Menu>
      {ed.isActive('table') && <Stack direction="row" sx={{ width: 1, gap: 0.5, pt: 0.5, flexWrap: 'wrap' }}>{[['Dodaj red', (c) => c.addRowAfter()], ['Dodaj kolonu', (c) => c.addColumnAfter()], ['Obriši red', (c) => c.deleteRow()], ['Obriši kolonu', (c) => c.deleteColumn()], ['Obriši tabelu', (c) => c.deleteTable()]].map(([t, f]) => <Button key={t} size="small" variant="soft" onMouseDown={(e) => e.preventDefault()} onClick={() => run(f)}>{t}</Button>)}</Stack>}
    </Box>
  );
}
