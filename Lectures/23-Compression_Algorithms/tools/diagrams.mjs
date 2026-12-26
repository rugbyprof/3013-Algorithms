// Draws the Huffman and LZW figures by running the algorithms.
//
//   node tools/diagrams.mjs
//
// If you change FREQ or TEXT, the slide text and README need to change too.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const FREQ = {S: 4, I: 5, N: 7, T: 8, P: 12, E: 29};
const TEXT = 'BANANABANDANA';
const images = fileURLToPath(new URL('../images/', import.meta.url));
const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6';
const WIDTH = 1168;

function save(name, height, title, desc, body) {
  writeFileSync(images + name + '.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" role="img" aria-labelledby="t d">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<rect width="${WIDTH}" height="${height}" fill="#fff"/>
<g font-family="Arial, Liberation Sans, sans-serif">
${body}</g></svg>
`);
}
const text = (x, y, s, size, fill = INK, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>\n`;
const middle = 'text-anchor="middle" font-weight="700"';

// ------------------------------------------------------------------- Huffman
const LEVEL = 86, R = 27, LEAF = 104, GAP = 46;
const leaves = t => t.left ? leaves(t.left) + leaves(t.right) : 1;
const depth = t => t.left ? 1 + Math.max(depth(t.left), depth(t.right)) : 0;
const names = t => t.left ? names(t.left) + names(t.right) : t.ch;
const show = t => t.left ? `(${show(t.left)} ${show(t.right)})` : t.ch + t.freq;

// Returns {x, svg}. Edges are drawn before circles so circles sit on top.
function drawTree(t, x0, level, fresh, codes, path = '') {
  const y = R + 6 + level * LEVEL;
  let x, svg = '';
  if (t.left) {
    const l = drawTree(t.left, x0, level + 1, fresh, codes, path + '0');
    const r = drawTree(t.right, x0 + leaves(t.left) * LEAF, level + 1, fresh, codes, path + '1');
    x = (l.x + r.x) / 2;
    for (const [c, bit] of [[l, '0'], [r, '1']]) {
      svg += `<path d="M${x} ${y}L${c.x} ${y + LEVEL}" stroke="${GRAY}" stroke-width="2.5"/>\n`;
      svg += text((x + c.x) / 2 + (bit === '0' ? -15 : 15), y + LEVEL / 2 + 4, bit, 21, WINE, middle);
    }
    svg += l.svg + r.svg;
    svg += `<circle cx="${x}" cy="${y}" r="${R}" fill="${t === fresh ? GOLD : '#fff'}" stroke="${t === fresh ? WINE : INK}" stroke-width="${t === fresh ? 3.5 : 2}"/>`;
    svg += text(x, y + 8, t.freq, 23, INK, middle);
  } else {
    x = x0 + LEAF / 2;
    svg += `<rect x="${x - 36}" y="${y - R}" width="72" height="${2 * R}" rx="6" fill="${PALE}" stroke="${INK}" stroke-width="2"/>`;
    svg += text(x, y + 8, `${t.ch} ${t.freq}`, 23, INK, middle);
    if (codes) svg += text(x, y + R + 24, path, 21, WINE, middle);
  }
  return {x, svg};
}

function drawForest(name, title, forest, fresh, codes) {
  const width = forest.reduce((w, t) => w + leaves(t) * LEAF, 0) + GAP * (forest.length - 1);
  let x = (WIDTH - width) / 2, body = '';
  for (const t of forest) {
    body += drawTree(t, x, 0, fresh, codes).svg;
    x += leaves(t) * LEAF + GAP;
  }
  const height = 2 * R + 14 + Math.max(...forest.map(depth)) * LEVEL + (codes ? 28 : 0);
  save(name, height, title, 'Trees in queue order: ' + forest.map(show).join(', '), body);
}

{
  let order = 0;
  const sort = q => q.sort((a, b) => a.freq - b.freq || a.order - b.order);
  // Same tie-break as examples/huffman.hpp: map order first, then creation.
  let queue = sort(Object.keys(FREQ).sort().map(ch => ({ch, freq: FREQ[ch], order: order++})));
  drawForest('huffman-0', 'Six letters in order of frequency', queue);
  let bits = 0;
  for (let step = 1; queue.length > 1; step++) {
    const [left, right] = queue.splice(0, 2);
    const merged = {left, right, freq: left.freq + right.freq, order: order++};
    bits += merged.freq;
    sort(queue.push(merged) && queue);
    drawForest(`huffman-${step}`, `Merge ${step}: ${left.freq} and ${right.freq} make ${merged.freq}`, queue, merged);
    console.log(`merge ${step}: ${left.freq} + ${right.freq} = ${merged.freq}; queue ${queue.map(t => t.freq)}`);
  }
  drawForest('huffman-codes', 'The finished tree with a code under each letter', queue, null, true);
  console.log('total bits', bits, names(queue[0]));
}

// ----------------------------------------------------------------------- LZW
const CELL = 42, PITCH = 66, BOX = 42, LEFT = 60;
const strip = (r, look, shown = TEXT.length) => {
  let out = '';
  for (let i = 0; i < shown; i++) {
    const [fill, stroke, color, w] = {
      match: [GOLD, WINE, INK, 3], next: ['#fff', WINE, INK, 3],
      done: [INK, INK, '#fff', 1.5], plain: [PALE, INK, INK, 1.5],
    }[look(i)];
    const x = LEFT + i * CELL, y = 6 + r * PITCH;
    out += `<rect x="${x + 2}" y="${y}" width="${CELL - 4}" height="${BOX}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${look(i) === 'next' ? ' stroke-dasharray="6 4"' : ''}/>`;
    out += text(x + CELL / 2, y + 30, TEXT[i], 24, color, middle);
  }
  return out;
};
const AFTER = LEFT + TEXT.length * CELL + 40;
const pages = (steps, size) => [steps.slice(0, size), steps.slice(size)];

const codes = [];
{
  const dict = new Map([...new Set(TEXT)].map(c => [c, c.charCodeAt(0)]));
  let next = 256;
  const steps = [];
  for (let at = 0; at < TEXT.length;) {
    let end = at + 1;
    while (end < TEXT.length && dict.has(TEXT.slice(at, end + 1))) end++;
    const phrase = TEXT.slice(at, end), code = dict.get(phrase);
    const step = {at, end, phrase, code};
    if (end < TEXT.length) {
      step.added = `${next} = ${phrase + TEXT[end]}`;
      dict.set(phrase + TEXT[end], next++);
    }
    codes.push(code);
    steps.push(step);
    at = end;
  }
  pages(steps, 5).forEach((page, p) => {
    let body = '';
    page.forEach((s, r) => {
      const y = 6 + r * PITCH + 30;
      body += text(0, y, p * 5 + r + 1, 22, GRAY);
      body += strip(r, i => i < s.at ? 'done' : i < s.end ? 'match' : i === s.end ? 'next' : 'plain');
      body += text(AFTER, y, `output ${s.code}`, 25, INK, 'font-weight="700"');
      body += text(AFTER + 180, y, s.added ? `add ${s.added}` : 'end of text', 25, WINE);
    });
    save(`lzw-encode-${p + 1}`, page.length * PITCH, `LZW encoding ${TEXT}, part ${p + 1}`,
      page.map(s => `match ${s.phrase}, output ${s.code}${s.added ? ', add ' + s.added : ''}`).join('; '), body);
  });
  console.log('codes', codes.join(' '), 'bits', codes.length * 9, 'of', TEXT.length * 8);
}
{
  const dict = new Map([...new Set(TEXT)].map(c => [c.charCodeAt(0), c]));
  let next = 256, previous = '', at = 0;
  const steps = codes.map(code => {
    const phrase = dict.get(code);
    const step = {code, phrase, at, end: at + phrase.length};
    if (previous) {
      step.added = `${next} = ${previous} + ${phrase[0]}`;
      dict.set(next++, previous + phrase[0]);
    }
    previous = phrase;
    at = step.end;
    return step;
  });
  if (at !== TEXT.length) throw Error('decode failed');
  pages(steps, 5).forEach((page, p) => {
    let body = '';
    page.forEach((s, r) => {
      const y = 6 + r * PITCH + 30;
      body += text(0, y, s.code, 24, INK, 'font-weight="700"');
      body += strip(r, i => i < s.at ? 'done' : 'match', s.end);
      body += text(AFTER, y, `write ${s.phrase}`, 25, INK, 'font-weight="700"');
      body += text(AFTER + 180, y, s.added ? `add ${s.added}` : 'nothing to add yet', 25, WINE);
    });
    save(`lzw-decode-${p + 1}`, page.length * PITCH, `LZW decoding, part ${p + 1}`,
      page.map(s => `read ${s.code}, write ${s.phrase}${s.added ? ', add ' + s.added : ''}`).join('; '), body);
  });
}
