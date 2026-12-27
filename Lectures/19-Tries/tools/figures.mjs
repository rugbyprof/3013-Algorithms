// Draws every figure in this lecture.
//
//   npm run figures
//
// Gold is what's happening now. A dark red ring means a word ends there.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const images = fileURLToPath(new URL('../images/', import.meta.url));
const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6';

const text = (x, y, s, size = 22, fill = INK, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>\n`;
const box = (x, y, w, h, fill = PALE, dashed = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${dashed ? GRAY : INK}" stroke-width="2"${dashed ? ' stroke-dasharray="6 6"' : ''}/>\n`;
const arrow = (d, color = GRAY, dashed = false) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" marker-end="url(#${color === WINE ? 'w' : 'g'})"${dashed ? ' stroke-dasharray="6 6"' : ''}/>\n`;

function save(name, h, title, desc, body, W = 1168) {
  const head = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
  writeFileSync(images + name + '.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-labelledby="t d" font-family="Arial, 'Liberation Sans', sans-serif">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<defs>${head('w', WINE)}${head('g', GRAY)}</defs>
<rect width="${W}" height="${h}" fill="#fff"/>
${body}</svg>
`);
}

const label = (x, y, s) => text(x, y - 38, s, 20, WINE) + arrow(`M${x} ${y - 32}V${y - 5}`, WINE);
const left = (x, y, s, size = 21, fill = INK) => text(x, y, s, size, fill, 'start');

// A row of joined cells. A null cell is empty.
const cells = (x, y, w, h, items, {hot = [], dim = [], index = false} = {}) => items.map((v, i) =>
  box(x + i * w, y, w, h, v === null ? '#fff' : hot.includes(i) ? GOLD : dim.includes(i) ? '#d5dce6' : PALE)
  + (v === null ? '' : text(x + i * w + w / 2, y + h / 2 + 8, v, 23, dim.includes(i) ? GRAY : INK))
  + (index ? text(x + i * w + w / 2, y + h + 26, i, 18, GRAY, 'middle', 400) : '')).join('');

// A small trie. Every figure below is drawn from one that these functions built.
const node = (label, path) => ({label, path, word: false, kids: []});
function insert(root, word) {
  let n = root;
  for (const c of word) {
    let next = n.kids.find(k => k.label === c);
    if (!next) {
      next = node(c, n.path + c);
      n.kids.push(next);
      n.kids.sort((a, b) => (a.label < b.label ? -1 : 1));
    }
    n = next;
  }
  n.word = true;
}
const build = words => { const root = node('', ''); words.forEach(w => insert(root, w)); return root; };
// Join each node that only passes the walk along with its one child.
function compress(n, top = true) {
  while (!top && !n.word && n.kids.length === 1) {
    const k = n.kids[0];
    n = {...k, label: n.label + k.label};
  }
  return {...n, kids: n.kids.map(k => compress(k, false))};
}
const every = n => [n, ...n.kids.flatMap(every)];

// like: a bigger trie to take the positions from, so that nodes don't move between steps.
// hot: paths of gold nodes. walk: paths whose links are dark red. miss: a path that isn't there.
function draw(root, x, y, {dx = 110, dy = 78, r = 24, hot = [], walk = [], miss = '', gone = [], notes = {}, like = root} = {}) {
  let leaf = 0;
  const place = (n, d) => {
    n.kids.forEach(k => place(k, d + 1));
    n.x = n.kids.length ? (n.kids[0].x + n.kids.at(-1).x) / 2 : x + leaf++ * dx;
    n.y = y + d * dy;
  };
  place(like, 0);
  const spots = Object.fromEntries(every(like).map(n => [n.path, n]));
  const all = every(root);
  for (const n of all) ({x: n.x, y: n.y} = spots[n.path]);
  let s = '';
  for (const n of all) for (const k of n.kids) {
    const on = walk.includes(k.path);
    s += `<path d="M${n.x} ${n.y}L${k.x} ${k.y}" stroke="${on ? WINE : GRAY}" stroke-width="${on ? 5 : 3}"${gone.includes(k.path) ? ' stroke-dasharray="6 6"' : ''}/>\n`;
  }
  const pill = (n, fill, dashed) => {
    const w = Math.max(2 * r, 20 + 17 * n.label.length);
    const rect = (g, stroke, width, f, dash = '') => `<rect x="${n.x - w / 2 - g}" y="${n.y - r - g}" width="${w + 2 * g}" height="${2 * r + 2 * g}" rx="${r + g}" fill="${f}" stroke="${stroke}" stroke-width="${width}"${dash}/>\n`;
    return (n.word ? rect(5, WINE, 4, '#fff') : '') + rect(0, dashed ? GRAY : INK, 2, fill, dashed ? ' stroke-dasharray="6 6"' : '');
  };
  for (const n of all) {
    const dead = gone.includes(n.path);
    s += pill(n, dead ? '#fff' : hot.includes(n.path) ? GOLD : PALE, dead)
      + (n.label ? text(n.x, n.y + 8, n.label, 23, dead ? GRAY : INK) : text(n.x, n.y + 6, 'root', 16, GRAY));
    if (notes[n.path]) s += left(n.x + r + 14, n.y + 7, notes[n.path], 19, WINE);
  }
  if (miss) {
    const p = all.find(n => n.path === miss.slice(0, -1));
    const mx = p.x + 88, my = p.y + dy;
    s += `<path d="M${p.x} ${p.y + r}L${mx} ${my - r}" stroke="${WINE}" stroke-width="3" stroke-dasharray="6 6"/>\n`
      + `<circle cx="${mx}" cy="${my}" r="${r}" fill="#fff" stroke="${WINE}" stroke-width="3" stroke-dasharray="6 6"/>\n` + text(mx, my + 8, miss.at(-1), 23, WINE);
  }
  return s;
}
const prefixes = w => [...w].map((_, i) => w.slice(0, i + 1));
const SIX = ['CAT', 'CAR', 'CARD', 'CART', 'DO', 'DOG'];
const split = (name, title, desc, body) => save(name, 390, title, desc, body, 592);
const at = [130, 34];

// ---------------------------------------------------------------- 1. How it works
{
  const t = build(SIX);
  save('six', 400, 'Six words in one trie', 'A trie with CAR, CARD, CART, CAT, DO, and DOG. The C, A, and R are shared.',
    draw(t, 90, 36, {dx: 130, dy: 80})
    + left(650, 60, 'CAR, CARD, CART, CAT, DO, DOG', 23)
    + left(650, 118, 'Each step down adds one letter.')
    + left(650, 160, 'A node stands for the letters on its path.')
    + `<circle cx="674" cy="232" r="29" fill="#fff" stroke="${WINE}" stroke-width="4"/><circle cx="674" cy="232" r="24" fill="${PALE}" stroke="${INK}" stroke-width="2"/>\n`
    + left(720, 240, 'A word ends here')
    + `<circle cx="674" cy="308" r="24" fill="${PALE}" stroke="${INK}" stroke-width="2"/>\n`
    + left(720, 316, 'Only the start of a word'));
}
{
  const a = build(['CART']), b = build(['CAR', 'CART']);
  save('flag', 400, 'The same shape, with different words', 'Two tries with the path C, A, R, T. On the left only T ends a word. On the right R does too.',
    draw(a, 300, 36, {dy: 80}) + draw(b, 800, 36, {dy: 80, hot: ['CAR']})
    + left(350, 205, 'CART', 24) + left(850, 205, 'CAR and CART', 24));
}
SIX.forEach((w, i) => {
  const before = new Set(every(build(SIX.slice(0, i))).map(n => n.path));
  const fresh = prefixes(w).filter(p => !before.has(p));
  split('ins-' + (i + 1), 'Inserting ' + w, `${w} is added. ${fresh.length} new node${fresh.length === 1 ? '' : 's'}: ${fresh.map(p => p.at(-1)).join(', ')}.`,
    draw(build(SIX.slice(0, i + 1)), ...at, {hot: fresh, walk: prefixes(w), like: build(SIX)}));
});
split('find-yes', 'Searching for CARD', 'The path C, A, R, D exists, and a word ends at D.', draw(build(SIX), ...at, {hot: ['CARD'], walk: prefixes('CARD')}));
split('find-prefix', 'Searching for CA', 'The path C, A exists, but no word ends at A.', draw(build(SIX), ...at, {hot: ['CA'], walk: prefixes('CA')}));
split('find-missing', 'Searching for COD', 'C exists, but it has no child O.', draw(build(SIX), 220, 34, {dx: 100, hot: ['C'], walk: ['C'], miss: 'CO'}));
{
  const w = 40, x = 64, on = {2: 'C', 3: 'D'};
  let s = left(x, 46, 'The root', 23) + left(x + 150, 46, 'isWord = false', 21, GRAY);
  for (let i = 0; i < 26; i++)
    s += box(x + i * w, 90, w, 54, on[i] ? GOLD : '#fff') + text(x + i * w + w / 2, 80, String.fromCharCode(65 + i), 19, on[i] ? WINE : GRAY)
      + text(x + i * w + w / 2, 170, i, 15, GRAY, 'middle', 400)
      + (on[i] ? `<circle cx="${x + i * w + w / 2}" cy="117" r="6" fill="${INK}"/>\n` : '');
  s += arrow(`M${x + 2.5 * w} 117V228`, WINE) + arrow(`M${x + 3.5 * w} 117V190H${x + 9 * w}V228`, WINE);
  s += box(x + 1.2 * w, 232, 150, 54) + text(x + 1.2 * w + 75, 267, 'node for C', 21) + box(x + 7.2 * w, 232, 150, 54) + text(x + 7.2 * w + 75, 267, 'node for D', 21);
  s += left(620, 267, '24 of the 26 links are empty.', 21, GRAY);
  save('inside', 310, 'What the root holds', 'An array of 26 links, one for each letter. Only C and D are used.', s);
}

// ---------------------------------------------------------------- 2. What prefixes give you
{
  const t = () => build(SIX);
  split('auto-1', 'Walk to CAR', 'The walk goes C, A, R.', draw(t(), ...at, {hot: ['CAR'], walk: prefixes('CAR')}));
  ['CAR', 'CARD', 'CART'].forEach((w, i, a) => split('auto-' + (i + 2), 'Visiting ' + w, `${a.slice(0, i + 1).join(', ')} found so far.`,
    draw(t(), ...at, {hot: [w], walk: prefixes(w)})));
  split('pattern', 'Matching C.R', 'From C, only A exists. Under A, only R fits.', draw(build([...SIX, 'CUR', 'CUT']), 70, 34, {dx: 90, hot: ['CAR', 'CUR'], walk: ['C', 'CA', 'CAR', 'CU', 'CUR']}));
}
const pair = (name, title, desc, words, gone, word, after) => save(name, 400, title, desc,
  draw(build(words), 110, 36, {dy: 80, dx: 105, hot: [word], gone}) + arrow('M520 190H630', WINE) + text(575, 170, 'remove', 19, WINE)
  + draw(build(after), 730, 36, {dy: 80, dx: 105, like: build(words)}));
{
  const less = w => SIX.filter(x => x !== w);
  pair('rem-inner', 'Removing CAR', 'Only the mark on R goes away. D and T still need the node.', SIX, [], 'CAR', less('CAR'));
  pair('rem-leaf', 'Removing DOG', 'G has no children, so it goes. O ends the word DO, so it stays.', SIX, ['DOG'], 'DOG', less('DOG'));
  const w = ['CAT', 'CARTON', 'DO'];
  save('rem-chain', 400, 'Removing CARTON', 'N, O, T, and R all go. A stays, because CAT needs it.',
    draw(build(w), 130, 26, {dy: 58, dx: 110, r: 20, gone: ['CAR', 'CART', 'CARTO', 'CARTON']}) + arrow('M480 190H590', WINE) + text(535, 170, 'remove', 19, WINE)
    + draw(build(['CAT', 'DO']), 730, 26, {dy: 58, dx: 110, r: 20, like: build(w)}));
}
{
  const routes = {'0': 'port 1', '011': 'port 2', '01101': 'port 3', '10': 'port 4'};
  const t = build(Object.keys(routes));
  save('routes', 400, 'A routing table as a trie', 'Routes 0, 011, 01101, and 10. The address 01100110 walks 0, 1, 1, 0, 0 and passes routes 0 and 011.',
    draw(t, 110, 30, {dx: 230, dy: 68, r: 22, hot: ['011'], walk: ['0', '01', '011', '0110'], notes: routes})
    + left(590, 60, 'Routes: 0, 011, 01101, 10', 23)
    + left(590, 130, 'Address: 0110 0110', 23)
    + left(590, 190, 'Passed 0: port 1')
    + left(590, 232, 'Passed 011: port 2')
    + left(590, 274, 'At 0110, the next bit is 0. No link.')
    + left(590, 336, 'Longest match: 011, so port 2', 23, WINE));
}

// ---------------------------------------------------------------- 3. What it costs
{
  const w = ['CART', 'CARTOON', 'CARTOONIST', 'CAT'];
  const a = build(w), b = compress(a);
  const opt = {dy: 39, dx: 90, r: 14};
  save('compressed', 440, 'A plain trie and a compressed one', `The same four words. The plain trie has ${every(a).length} nodes, and the compressed one has ${every(b).length}.`,
    draw(a, 230, 24, opt) + draw(b, 720, 50, {dy: 84, dx: 130})
    + left(380, 230, every(a).length + ' nodes', 24, WINE) + left(900, 230, every(b).length + ' nodes', 24, WINE));
}
{
  const rows = [['Trie, 26 links', 71.9], ['Trie, map in each node', 31.6], ['std::unordered_set', 8.3], ['std::set', 7.1], ['Sorted array', 3.0]];
  save('memory', 330, 'Memory for the dictionary, in megabytes', rows.map(r => r.join(': ')).join(', '),
    rows.map(([n, v], i) => text(330, 48 + i * 60, n, 22, INK, 'end') + `<rect x="350" y="${22 + i * 60}" width="${v * 9.5}" height="38" fill="${i ? '#9fb0c0' : GOLD}"/>\n` + left(362 + v * 9.5, 48 + i * 60, v.toFixed(1) + ' MB', 22)).join(''));
}
