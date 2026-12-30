// Pravi src/shared/icons/icons.gen.ts samo sa ikonicama koje se koriste u kodu (Solar, Remix, Phosphor)
import fs from 'node:fs';
const read = (s) => JSON.parse(fs.readFileSync(`node_modules/@iconify-json/${s}/icons.json`, 'utf8'));
const sets = { solar: read('solar'), ri: read('ri'), ph: read('ph') };
const out = {};
const OUT = 'src/shared/icons/icons.gen.ts';
const files = fs.readdirSync('src', { recursive: true }).filter((f) => /\.(jsx?|tsx?|mjs)$/.test(f) && `src/${f}` !== OUT);
for (const f of files) {
  for (const [, set, name] of fs.readFileSync(`src/${f}`, 'utf8').matchAll(/(solar|ri|ph):([a-z0-9-]+)/g)) {
    const ic = sets[set].icons[name];
    if (!ic) console.error('Nema ikonice', f, set, name);
    else out[`${set}:${name}`] = set === 'ph' ? `<g transform="scale(.09375)">${ic.body}</g>` : ic.body;
  }
}
fs.mkdirSync('src/shared/icons', { recursive: true });
fs.writeFileSync(OUT, 'const icons: Record<string, string> = ' + JSON.stringify(out, null, 1) + ';\nexport default icons;\n');
