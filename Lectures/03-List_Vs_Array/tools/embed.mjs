// Put the images inside each deck's HTML, so one file can be shared by itself.
import {readFileSync, writeFileSync, readdirSync, realpathSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const decks = root + sep + 'decks';
for (const name of readdirSync(decks).filter(f => f.endsWith('.html'))) {
  let count = 0;
  const html = readFileSync(decks + sep + name, 'utf8').replace(/(<img\b[^>]*?\bsrc=")([^"]+)"/gi, (match, start, src) => {
    if (/^(data:|https?:|\/\/)/i.test(src)) return match;
    const file = realpathSync(resolve(decks, decodeURIComponent(src)));
    if (!file.startsWith(root + sep) || !/\.(svg|png)$/i.test(file)) throw Error('Expected an SVG or PNG from this lecture: ' + src);
    count++;
    const type = file.toLowerCase().endsWith('.png') ? 'image/png' : 'image/svg+xml';
    return `${start}data:${type};base64,${readFileSync(file).toString('base64')}"`;
  });
  writeFileSync(decks + sep + name, html);
  console.log(`${name}: embedded ${count} images`);
}
