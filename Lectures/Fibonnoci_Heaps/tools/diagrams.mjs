// Draws the figures by running the same operations as examples/main.cpp.
//
//   node tools/diagrams.mjs
//
// It prints each state in the same format as "make run", so you can compare.
// If you change the keys, the slide text and README need to change too.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const images = fileURLToPath(new URL('../images/', import.meta.url));
const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6';
const WIDTH = 1168, LEAF = 82, GAP = 26, LEVEL = 80, R = 26, TOP = 76;

// ------------------------------------------------------------- A small heap
// Roots and children are plain arrays, read from the minimum rightward.
const make = key => ({key, kids: [], parent: null, marked: false});
const rotate = h => {          // start the list at the minimum
  let m = 0;
  h.forEach((t, i) => { if (t.key < h[m].key) m = i; });
  return [...h.slice(m), ...h.slice(0, m)];
};
const insert = (h, t) => rotate([...h, t]);
const link = (a, b) => {
  if (b.key < a.key) [a, b] = [b, a];
  b.parent = a;
  a.kids.push(b);
  return a;
};
function consolidate(roots, visit = () => {}) {
  const table = [];
  roots.forEach((root, i) => {
    let tree = root, links = 0;
    while (table[tree.kids.length]) {
      const d = tree.kids.length, other = table[d];
      table[d] = null;
      tree = link(other, tree);
      links++;
    }
    table[tree.kids.length] = tree;
    visit(i + 1, root, tree, links, table, roots.slice(i + 1));
  });
  return table.filter(Boolean).reduce(insert, []);
}
const promote = h => {
  const [min, ...rest] = h;
  min.kids.forEach(k => { k.parent = null; k.marked = false; });
  return [...rest, ...min.kids];
};
const cut = (h, t) => {
  t.parent.kids.splice(t.parent.kids.indexOf(t), 1);
  t.parent = null;
  t.marked = false;
  return insert(h, t);
};
const all = h => h.flatMap(t => [t, ...all(t.kids)]);
const find = (h, key) => all(h).find(t => t.key === key);
const show = h => h.map(t => t.key + (t.marked ? '*' : '') + (t.kids.length ? `(${show(t.kids)})` : '')).join(' ');

// ----------------------------------------------------------------- Drawing
const text = (x, y, s, size, fill = INK, extra = 'text-anchor="middle" font-weight="700"') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>\n`;
const leaves = t => t.kids.length ? t.kids.reduce((n, k) => n + leaves(k), 0) : 1;
const depth = t => t.kids.length ? 1 + Math.max(...t.kids.map(depth)) : 0;

function drawTree(t, x0, y, hot) {
  let x = x0 + LEAF / 2, svg = '';
  if (t.kids.length) {
    let at = x0;
    const spots = t.kids.map(k => {
      const d = drawTree(k, at, y + LEVEL, hot);
      at += leaves(k) * LEAF;
      return d;
    });
    x = (spots[0].x + spots.at(-1).x) / 2;
    svg += spots.map(s => `<path d="M${x} ${y}L${s.x} ${y + LEVEL}" stroke="${GRAY}" stroke-width="2.5"/>\n`).join('');
    svg += spots.map(s => s.svg).join('');
  }
  const gold = hot.includes(t.key);
  svg += `<circle cx="${x}" cy="${y}" r="${R}" fill="${t.marked ? WINE : gold ? GOLD : PALE}" stroke="${t.marked || gold ? WINE : INK}" stroke-width="${t.marked || gold ? 3.5 : 2}"/>`;
  svg += text(x, y + 8, t.key, 23, t.marked ? '#fff' : INK);
  return {x, svg};
}

// options: hot (keys in gold), min (label the minimum), table, minHeight
function forest(h, y, {hot = [], min = true, from = null} = {}) {
  const width = h.reduce((w, t) => w + leaves(t) * LEAF, 0) + GAP * (h.length - 1);
  if (width > WIDTH) throw Error('too wide');
  let x = from ?? (WIDTH - width) / 2;
  const roots = h.map(t => {
    const d = drawTree(t, x, y, hot);
    x += leaves(t) * LEAF + GAP;
    return d;
  });
  let svg = '';
  if (h.length > 1) svg += `<path d="M${roots[0].x} ${y}H${roots.at(-1).x}" stroke="${GRAY}" stroke-width="2" stroke-dasharray="3 6"/>\n`;
  svg += roots.map(d => d.svg).join('');
  if (min) {
    const m = roots[h.findIndex(t => t.key === Math.min(...h.map(r => r.key)))].x;
    svg += text(m, y - 58, 'min', 20, WINE);
    svg += `<path d="M${m} ${y - 52}V${y - R - 3}" stroke="${WINE}" stroke-width="2.5" marker-end="url(#a)"/>\n`;
  }
  return {svg, height: Math.max(...h.map(depth)) * LEVEL + R + 6, right: x};
}

function save(name, height, title, desc, body) {
  writeFileSync(images + name + '.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" role="img" aria-labelledby="t d">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<defs><marker id="a" markerWidth="9" markerHeight="8" refX="6" refY="3" orient="auto-start-reverse"><path d="M0 0L7 3L0 6Z" fill="${WINE}"/></marker></defs>
<rect width="${WIDTH}" height="${height}" fill="#fff"/>
<g font-family="Arial, Liberation Sans, sans-serif">
${body}</g></svg>
`);
}
const picture = (name, title, h, options) => {
  const f = forest(h, TOP, options);
  save(name, TOP + f.height, title, 'Trees: ' + show(h), f.svg);
};

function tableStrip(table, y) {
  let svg = text(330, y + 32, 'tree of degree', 21, GRAY, 'text-anchor="end"');
  for (let d = 0; d < 4; d++) {
    const x = 350 + d * 130;
    svg += text(x + 16, y + 32, d, 21, GRAY);
    svg += `<rect x="${x + 34}" y="${y}" width="66" height="46" fill="${table[d] ? PALE : '#fff'}" stroke="${INK}" stroke-width="1.5"/>`;
    if (table[d]) svg += text(x + 67, y + 31, table[d].key, 23);
  }
  return svg;
}

// ----------------------------------------------------- The lecture example
const potential = h => h.length + 2 * all(h).filter(t => t.marked).length;
const log = (step, h) => console.log(step.padEnd(24) + 'potential ' + String(potential(h)).padEnd(4) + show(h));

let heap = [];
for (const key of [23, 7, 21]) heap = insert(heap, make(key));
picture('insert-1', 'Three trees with one node each', heap);
heap = insert(heap, make(3));
picture('insert-2', 'Inserting 3 adds a tree and moves min', heap, {hot: [3]});
for (const key of [17, 24, 18, 52, 38, 30]) heap = insert(heap, make(key));
log('insert 10 keys', heap);
picture('insert-3', 'Ten keys, ten trees', heap);

heap = promote(heap);
picture('extract-0', 'Nine trees are left after removing 3', heap, {min: false});
const HEIGHT = TOP + 3 * LEVEL + R + 30;
heap = consolidate(heap, (n, root, tree, links, table, waiting) => {
  if (n % 2 && n !== 9) return; // show every second root, then the last one
  const done = [...table].reverse().filter(Boolean);
  const f = forest([...done, ...waiting], 34, {hot: [tree.key], min: false});
  save(`extract-${Math.ceil(n / 2)}`, HEIGHT + 50, `After visiting ${n} roots`,
    'Trees: ' + show([...done, ...waiting]), f.svg + tableStrip(table, HEIGHT));
  console.log(`   visited ${n} (${root.key}), ${links} links: ${show(done)} | ${show(waiting)}`);
});
log('extractMin', heap);
picture('extract-done', 'Two trees are left', heap);

find(heap, 52).key = 40;
log('decrease 52 to 40', heap);
picture('decrease-0', 'Changing 52 to 40 breaks nothing', heap, {hot: [40]});

const n24 = find(heap, 24), n18 = find(heap, 18), n38 = find(heap, 38);
n24.key = 5;
picture('decrease-1a', '5 is now smaller than its parent 18', heap, {hot: [5], min: false});
heap = cut(heap, n24);
n18.marked = true;
log('decrease 24 to 5', heap);
picture('decrease-1b', '5 is cut to the root list and 18 is marked', heap, {hot: [5]});

n38.key = 10;
picture('decrease-2a', '10 is now smaller than its parent 18, which is marked', heap, {hot: [10], min: false});
heap = cut(heap, n38);
picture('decrease-2b', '10 is cut; 18 has now lost two children', heap, {hot: [10]});
heap = cut(heap, n18);
log('decrease 38 to 10', heap);
picture('decrease-2c', '18 is cut as well and is no longer marked', heap, {hot: [18]});

heap = consolidate(promote(heap));
log('extractMin', heap);
picture('extract-again', 'One tree with all eight keys', heap);

// ------------------------------------------------------------------- Merge
{
  const a = [3, 17, 8].map(make), b = [5, 12].map(make);
  link(a[1], make(20)); link(b[0], make(9)); link(b[0], make(6));
  const fa = forest(a, TOP, {from: 190}), fb = forest(b, TOP, {from: 680});
  const y = 272, joined = [...a, ...b], fj = forest(joined, y);
  save('merge', y + fj.height, 'Merging joins the two root lists', `Before: ${show(a)} and ${show(b)}. After: ${show(joined)}`,
    fa.svg + fb.svg + fj.svg);
}

// ------------------------------------------------- Smallest possible trees
{
  const smallest = d => {
    const t = make('');
    for (let i = 1; i <= d; i++) t.kids.push(smallest(Math.max(0, i - 2)));
    return t;
  };
  const size = t => 1 + t.kids.reduce((n, k) => n + size(k), 0);
  const trees = [0, 1, 2, 3, 4].map(smallest);
  let x = 32, body = '';
  trees.forEach((t, d) => {
    const s = drawTree(t, x, 34, []);
    body += s.svg;
    const mid = x + leaves(t) * LEAF / 2;
    body += text(mid, 300, `degree ${d}`, 21, GRAY) + text(mid, 332, `${size(t)} node${d ? 's' : ''}`, 25, WINE);
    x += leaves(t) * LEAF + 30;
  });
  save('smallest-trees', 345, 'The smallest possible tree of each degree', 'Sizes ' + trees.map(size).join(', '), body);
  console.log('smallest', trees.map(size).join(' '), 'width', x);
}

// ---------------------------------------------------------------- Pointers
{
  const box = (x, y, key, degree) =>
    `<rect x="${x - 50}" y="${y - 32}" width="100" height="64" rx="7" fill="${PALE}" stroke="${INK}" stroke-width="2"/>` +
    text(x, y - 1, key, 26) + text(x, y + 22, `degree ${degree}`, 16, GRAY);
  const arrow = (d, color, both = false) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" marker-end="url(#${color === INK ? 'k' : 'a'})"${both ? ` marker-start="url(#${color === INK ? 'k' : 'a'})"` : ''}/>\n`;
  let b = `<defs><marker id="k" markerWidth="9" markerHeight="8" refX="6" refY="3" orient="auto-start-reverse"><path d="M0 0L7 3L0 6Z" fill="${INK}"/></marker></defs>`;
  b += box(320, 45, 7, 3) + box(110, 215, 23, 0) + box(320, 215, 17, 1) + box(530, 215, 18, 2);
  b += arrow('M272 62L128 179', WINE) + text(165, 112, 'child', 19, WINE);
  b += arrow('M320 180V81', INK) + arrow('M160 188L286 81', INK) + arrow('M500 180L368 78', INK);
  b += text(490, 125, 'parent', 19, INK);
  b += arrow('M164 215H266', WINE, true) + arrow('M374 215H476', WINE, true);
  b += arrow('M530 251V285H110V251', WINE, true) + text(320, 310, 'left and right go all the way around', 19, WINE);
  writeFileSync(images + 'pointers.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 325" width="640" height="325" role="img" aria-labelledby="t d">
<title id="t">Pointers in a Fibonacci heap</title><desc id="d">7 points to one child, 23. The children 23, 17, and 18 point back to 7 and to each other in a circle.</desc>
<defs><marker id="a" markerWidth="9" markerHeight="8" refX="6" refY="3" orient="auto-start-reverse"><path d="M0 0L7 3L0 6Z" fill="${WINE}"/></marker></defs>
<rect width="640" height="325" fill="#fff"/><g font-family="Arial, Liberation Sans, sans-serif">
${b}</g></svg>
`);
}
