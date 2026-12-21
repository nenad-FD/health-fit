// Pravi src/icons.gen.js samo sa ikonicama koje se koriste u kodu (Solar, Remix, Phosphor)
import fs from 'node:fs';
const read = (s) => JSON.parse(fs.readFileSync(`node_modules/@iconify-json/${s}/icons.json`, 'utf8'));
const sets = { solar: read('solar'), ri: read('ri'), ph: read('ph') };
const out = {};
for (const f of fs.readdirSync('src').filter((f) => /\.(jsx?|mjs)$/.test(f) && f !== 'icons.gen.js')) {
  for (const [, set, name] of fs.readFileSync(`src/${f}`, 'utf8').matchAll(/(solar|ri|ph):([a-z0-9-]+)/g)) {
    const ic = sets[set].icons[name];
    if (!ic) console.error('Nema ikonice', f, set, name);
    else out[`${set}:${name}`] = set === 'ph' ? `<g transform="scale(.09375)">${ic.body}</g>` : ic.body;
  }
}
fs.writeFileSync('src/icons.gen.js', 'export default ' + JSON.stringify(out, null, 1));
