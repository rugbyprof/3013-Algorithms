// Draws every figure in this lecture.
//
//   npm run figures
//
// Gold is what's happening now.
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

// ---------------------------------------------------------------- B-trees
// n([40], a, b) is a node with the key 40 and two children.
const n = (keys, ...kids) => ({keys, kids});
// hot: keys to paint gold. ring: keys whose whole node gets a dark red ring. path: child links to draw in dark red, by the child's first key.
function btree(root, x, y, {w = 44, h = 44, dy = 104, gap = 18, hot = [], ring = [], path = [], size = 21} = {}) {
  let at = x;
  const place = (t, d) => {
    t.kids.forEach(k => place(k, d + 1));
    t.w = Math.max(t.keys.length, 1) * w;
    if (t.kids.length) t.x = (t.kids[0].x + t.kids[0].w / 2 + t.kids.at(-1).x + t.kids.at(-1).w / 2 - t.w) / 2;
    else { t.x = at; at += t.w + gap; }
    t.y = y + d * dy;
  };
  place(root, 0);
  const show = t => t.kids.map((k, i) => {
    const on = path.includes(k.keys[0]);
    return `<path d="M${t.x + (t.keys.length ? i * w : w / 2)} ${t.y + h}L${k.x + k.w / 2} ${k.y - (ring.includes(k.keys[0]) ? 7 : 0)}" stroke="${on ? WINE : GRAY}" stroke-width="${on ? 5 : 3}"/>\n` + show(k);
  }).join('')
    + (t.keys.some(k => ring.includes(k)) ? `<rect x="${t.x - 7}" y="${t.y - 7}" width="${t.w + 14}" height="${h + 14}" rx="9" fill="none" stroke="${WINE}" stroke-width="4"/>\n` : '')
    + (t.keys.length ? t.keys.map((k, i) => box(t.x + i * w, t.y, w, h, hot.includes(k) ? GOLD : PALE) + text(t.x + (i + .5) * w, t.y + h / 2 + 7, k, size)).join('')
      : box(t.x, t.y, w, h, '#fff', true));
  return show(root);
}
const split = (name, title, desc, body) => save(name, 390, title, desc, body, 592);

{
  const t = n([40, 70, 80], n([1, 3, 5]), n([60, 65, 68]), n([78]), n([82, 90]));
  const say = ['less than 40', '40 to 70', '70 to 80', 'more than 80'];
  save('node', 330, 'One node with three keys and four children', 'The root holds 40, 70, and 80. Its children hold the keys below 40, from 40 to 70, from 70 to 80, and above 80.',
    btree(t, 190, 50, {w: 58, h: 54, dy: 140, gap: 74, hot: [40, 70, 80], size: 24})
    + t.kids.map((k, i) => text(k.x + k.w / 2, 290, say[i], 20, WINE)).join(''));
}
{
  const t = () => n([42, 65],
    n([22, 37], n([11, 12]), n([24, 29]), n([38, 40, 41])),
    n([46, 58], n([43, 45]), n([48, 50, 51, 53, 56]), n([59, 63])),
    n([72, 80, 93], n([66, 70]), n([74, 75]), n([83, 85, 86]), n([95, 98])));
  const o = {w: 34, h: 42, dy: 120, gap: 18, size: 18};
  [['find-0', {}, 'The whole tree. The root holds 42 and 65.'],
   ['find-1', {ring: [42]}, 'Looking in the root, 42 and 65.'],
   ['find-2', {ring: [72], path: [72]}, 'Looking in the node with 72, 80, and 93.'],
   ['find-3', {ring: [66], path: [72, 66], hot: [70]}, 'Looking in the leaf with 66 and 70. Found.']]
    .forEach(([f, more, d]) => save(f, 340, 'Searching for 70', d, btree(t(), 34, 22, {...o, ...more})));
}
save('broken', 330, 'Three trees that each break one rule', 'A: one leaf is higher than the others. B: a node with two keys has only two children. C: 45 is in the child for keys below 40.',
  text(190, 36, 'A', 26, WINE) + btree(n([40], n([20], n([10]), n([30])), n([60])), 90, 60, {dy: 92, gap: 30})
  + text(580, 36, 'B', 26, WINE) + btree(n([40, 70], n([10, 20]), n([80, 90])), 480, 60, {dy: 92, gap: 34})
  + text(970, 36, 'C', 26, WINE) + btree(n([40], n([20, 45]), n([60, 70])), 870, 60, {dy: 92, gap: 34}));

const T = {
  30: () => n([10, 20, 30]),
  '40a': () => n([10, 20, 30, 40]),
  40: () => n([20], n([10]), n([30, 40])),
  50: () => n([20], n([10]), n([30, 40, 50])),
  '60a': () => n([20], n([10]), n([30, 40, 50, 60])),
  60: () => n([20, 40], n([10]), n([30]), n([50, 60])),
  '100a': () => n([20, 40, 60], n([10]), n([30]), n([50]), n([70, 80, 90, 100])),
  '100b': () => n([20, 40, 60, 80], n([10]), n([30]), n([50]), n([70]), n([90, 100])),
  100: () => n([40], n([20], n([10]), n([30])), n([60, 80], n([50]), n([70]), n([90, 100]))),
};
[['30', {hot: [30]}, 150, 'Three keys fit in one node.'], ['40a', {hot: [40], ring: [10]}, 150, 'Four keys are one too many.'],
 ['40', {hot: [20]}, 90, '20 moved up into a new root.'], ['50', {hot: [50]}, 90, '50 fits in the right leaf.'],
 ['60a', {hot: [60], ring: [30]}, 90, 'The right leaf has four keys.'], ['60', {hot: [40]}, 90, '40 moved up next to 20.'],
 ['100a', {hot: [100], ring: [70]}, 50, 'The last leaf has four keys.'], ['100b', {hot: [80], ring: [20]}, 50, 'Now the root has four keys.'],
 ['100', {hot: [40]}, 30, '40 moved up into a new root. The tree has three levels.']]
  .forEach(([k, o, y, d]) => split('ins-' + k, 'Inserting ' + parseInt(k), d, btree(T[k](), k.startsWith('100') ? 90 : 130, y, o)));

const pair = (name, title, desc, say, before, after, a, b, x1 = 60, x2 = 690) => save(name, 330, title, desc,
  btree(before, x1, 30, a) + arrow('M515 150H645', WINE) + text(580, 130, say, 19, WINE) + btree(after, x2, 30, b));
const R70 = () => n([40], n([20], n([10]), n([30])), n([60, 90], n([50]), n([80]), n([100])));
const R50 = () => n([40], n([20], n([10]), n([30])), n([90], n([60, 80]), n([100])));
const R10 = () => n([40, 90], n([20, 30]), n([60, 80]), n([100]));
pair('rem-borrow', 'Removing 70', '80 comes down from the parent, and 90 moves up from the sibling.', 'remove 70', T[100](), R70(), {hot: [70], ring: [90]}, {hot: [80, 90]});
pair('rem-merge', 'Removing 50', 'The empty leaf joins its sibling 80, and 60 comes down from the parent.', 'remove 50', R70(), R50(), {hot: [50], ring: [80]}, {hot: [60]});
{
  const mid = n([40], n([], n([20, 30])), n([90], n([60, 80]), n([100])));
  save('rem-short', 330, 'Removing 10', 'First 20 joins 30, which leaves their parent empty. Then 40 comes down to join 90, and the tree has two levels.',
    btree(R50(), 20, 30, {w: 40, hot: [10]}) + arrow('M325 150H395', WINE)
    + btree(mid, 430, 30, {w: 40, hot: [20]}) + arrow('M725 150H795', WINE)
    + btree(R10(), 840, 80, {w: 40, hot: [40]}));
}
pair('rem-inner', 'Removing 40', '30 is the largest key below 40, so it takes its place.', 'remove 40', R10(), n([30, 90], n([20]), n([60, 80]), n([100])), {hot: [40], ring: [20]}, {hot: [30]}, 90, 740);
{
  const t = n([30, 50, 80], n([10, 20]), n([30, 40]), n([50, 60, 70]), n([80, 90]));
  let s = btree(t, 160, 40, {w: 58, h: 52, dy: 140, gap: 66, hot: [20, 40, 60], size: 23});
  // The keys in the root are only signs, so they aren't gold. 30 and 50 in the leaves are part of the scan.
  t.kids.forEach((k, i) => { if (t.kids[i + 1]) s += arrow(`M${k.x + k.w + 4} ${k.y + 26}H${t.kids[i + 1].x - 4}`, WINE); });
  for (const [i, j] of [[1, 0], [2, 0]]) { const k = t.kids[i]; s += box(k.x + j * 58, k.y, 58, 52, GOLD) + text(k.x + (j + .5) * 58, k.y + 33, k.keys[j], 23); }
  save('bplus', 300, 'A B+ tree', 'Every key is in a leaf, and the leaves are linked. 30, 50, and 80 are in the root too, as signs. The keys from 20 to 60 are gold.',
    s + text(584, 280, 'Every key from 20 to 60: find 20, then follow the links.', 21, WINE));
}

// ---------------------------------------------------------------- R-trees
// The same rectangles as examples/rtree.cpp: left, top, right, bottom.
const THINGS = {
  A: [4, 6, 16, 16], B: [20, 4, 30, 20], C: [8, 22, 22, 30], D: [60, 6, 74, 14], E: [80, 10, 94, 22], F: [30, 36, 44, 46], G: [36, 50, 52, 60],
  H: [62, 34, 70, 46], I: [74, 44, 90, 52], J: [66, 54, 78, 62], K: [24, 23, 30, 29], W: [5, 17, 12, 21], X: [81, 55, 88, 61], Y: [52, 26, 58, 32],
};
const around = rs => [Math.min(...rs.map(r => r[0])), Math.min(...rs.map(r => r[1])), Math.max(...rs.map(r => r[2])), Math.max(...rs.map(r => r[3]))];
const area = r => (r[2] - r[0]) * (r[3] - r[1]);
const cover = names => around([...names].map(c => THINGS[c]));
const growth = (names, c) => area(around([cover(names), THINGS[c]])) - area(cover(names));

const SCALE = 5.3;
// groups: {P1: 'ABC'}. outer: {Q1: ['P1', 'P5']}. hot: things or groups to paint gold. win: a search window.
function map(groups, X, Y, {hot = [], win = null, outer = {}, extra = '', k = SCALE} = {}) {
  const px = v => X + v * k, py = v => Y + v * k;
  const rect = (r, g, style) => `<rect x="${px(r[0]) - g}" y="${py(r[1]) - g}" width="${(r[2] - r[0]) * k + 2 * g}" height="${(r[3] - r[1]) * k + 2 * g}" ${style}/>\n`;
  let s = `<rect x="${X}" y="${Y}" width="${100 * k}" height="${66 * k}" fill="#fff" stroke="#c4ced8" stroke-width="2"/>\n`;
  for (const [name, list] of Object.entries(outer)) {
    const r = around(list.map(p => cover(groups[p])));
    s += rect(r, 9, `fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="12 6"`) + text(px(r[0]) + 4, py(r[3]) + 32, name, 19, INK, 'start');
  }
  if (win) s += rect(win, 0, `fill="${GOLD}" fill-opacity=".45" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"`);
  for (const [name, list] of Object.entries(groups)) {
    const r = cover(list), on = hot.includes(name);
    s += rect(r, 3, `fill="none" stroke="${WINE}" stroke-width="${on ? 5 : 2.5}"`) + text(px(r[2]) + 9, py(r[1]) + 15, name, 18, WINE, 'start');
  }
  for (const c of new Set(Object.values(groups).join('') + extra)) {
    const r = THINGS[c];
    s += rect(r, 0, `fill="${hot.includes(c) ? GOLD : '#dbe4ec'}" stroke="${INK}" stroke-width="1.5"`) + text(px((r[0] + r[2]) / 2), py((r[1] + r[3]) / 2) + 7, c, 19);
  }
  return s;
}
// The same thing as a tree. top: rows of names above the leaves.
function rtree(groups, X, Y, {hot = [], outer = null, w = 34, h = 40, gap = 22, dy = 96} = {}) {
  const row = (x, y, names) => names.map((c, i) => box(x + i * w, y, w, h, hot.includes(c) ? GOLD : PALE) + text(x + (i + .5) * w, y + 27, c, c.length > 1 ? 16 : 19, c.length > 1 ? WINE : INK)).join('');
  const link = (x, y, to) => `<path d="M${x} ${y + h}L${to} ${y + dy}" stroke="${GRAY}" stroke-width="2.5"/>\n`;
  const order = outer ? Object.values(outer).flat() : Object.keys(groups);
  const mid = {};
  let x = X, s = '';
  const leafY = Y + dy * (outer ? 2 : 1);
  for (const p of order) { const names = [...groups[p]]; mid[p] = x + names.length * w / 2; s += row(x, leafY, names); x += names.length * w + gap; }
  const above = (names, y) => {
    const c = (mid[names[0]] + mid[names.at(-1)]) / 2, x0 = c - names.length * w / 2;
    names.forEach((p, i) => { s = link(x0 + (i + .5) * w, y, mid[p]) + s; });
    s += row(x0, y, names);
    return c;
  };
  if (outer) { for (const [q, list] of Object.entries(outer)) mid[q] = above(list, Y + dy); above(Object.keys(outer), Y); }
  else above(order, Y);
  return s;
}
const START = {P1: 'ABC', P2: 'DE', P3: 'FG', P4: 'HIJ'};
const both = (name, title, desc, groups, o = {}, t = {}, more = '') => save(name, 390, title, desc, map(groups, 16, 16, o) + rtree(groups, 604, 70, {...o, ...t}) + more);
const window = [46, 40, 64, 48];

both('r-tree', 'Ten things on a map, and their R-tree', 'P1 is the box around A, B, and C. P2 is around D and E, P3 around F and G, and P4 around H, I, and J.', START);
save('sorted', 390, 'Sorting by x alone', 'The search window is small, but the strip with the same x values runs from the top of the map to the bottom.',
  map({}, 16, 16, {win: window, extra: 'ABCDEFGHIJ'})
  + `<rect x="${16 + 46 * SCALE}" y="16" width="${18 * SCALE}" height="${66 * SCALE}" fill="${WINE}" fill-opacity=".10" stroke="${WINE}" stroke-width="2" stroke-dasharray="6 5"/>\n`
  + left(610, 120, 'The question: what touches the gold window?', 22)
  + left(610, 185, 'Right x: D, G, H', 22, WINE) + left(610, 230, 'Right y: F, H, I', 22, WINE) + left(610, 275, 'Right both: H', 22, WINE));
{
  const f = (d, r, name) => `<path d="${d}" fill="#dbe4ec" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>\n<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="none" stroke="${WINE}" stroke-width="4"/>\n` + text(r[0] + r[2] / 2, 300, name, 22);
  save('mbr', 330, 'Boxes around shapes', 'A lake, a road, and an L-shaped building, each in the smallest upright rectangle that holds it.',
    f('M90 150C90 80 170 60 230 80S340 60 340 130S290 240 220 230S90 230 90 150Z', [90, 71, 250, 161], 'a lake')
    + f('M460 220L560 170L620 185L730 80', [460, 80, 270, 140], 'a road').replace('fill="#dbe4ec"', 'fill="none"')
    + f('M850 80H930V160H1060V230H850Z', [850, 80, 210, 150], 'a building'));
}
both('r-search', 'Searching the window', 'The window touches P3 and P4. Nothing in P3 touches it. In P4, H does.', START, {win: window, hot: ['P3', 'P4', 'H']});
{
  const P4X = {...START, P4: 'HIJX'};
  both('r-x', 'Inserting X', 'X is inside P4 already, and P4 has room.', P4X, {hot: ['X', 'P4']});
  both('r-y1', 'Where should Y go?', 'Y is outside every box. ' + Object.keys(P4X).map(p => `${p} would grow by ${growth(P4X[p], 'Y')}`).join(', ') + '.', P4X, {hot: ['Y'], extra: 'Y'}, {},
    text(604, 300, 'Growth to hold Y:', 20, INK, 'start') + Object.keys(P4X).map((p, i) => text(640 + i * 130, 340, `${p}  +${growth(P4X[p], 'Y')}`, 21, p === 'P3' ? WINE : GRAY)).join(''));
  const Y3 = {...P4X, P3: 'FGY'};
  both('r-y2', 'Inserting Y', 'Y went into P3, and the box of P3 grew.', Y3, {hot: ['Y', 'P3']});
  const full = {...Y3, P1: 'ABCKW'};
  save('r-w1', 390, 'P1 has too many', 'A, B, C, K, and W are all in P1. A node holds four at most.', map(full, 16, 16, {hot: ['W', 'P1']}) + rtree(full, 590, 70, {hot: ['W', 'P1'], w: 31, gap: 16}));
  const halves = {P1: 'ABW', P5: 'CK', P2: 'DE', P3: 'FGY', P4: 'HIJX'};
  save('r-w2', 390, 'After splitting P1', 'P1 now holds A, B, and W. P5 holds C and K. The root has five entries.', map(halves, 16, 16, {hot: ['P1', 'P5']}) + rtree(halves, 582, 70, {hot: ['P1', 'P5'], w: 31, gap: 15}));
  const outer = {Q1: ['P1', 'P5'], Q2: ['P2', 'P3', 'P4']};
  save('r-w3', 390, 'After splitting the root', 'Q1 holds P1 and P5. Q2 holds P2, P3, and P4. The tree has three levels.', map(halves, 16, 16, {outer}) + rtree(halves, 582, 40, {outer, hot: ['Q1', 'Q2'], w: 31, gap: 15}));
}
{
  const k = 5;
  save('r-del', 400, 'Removing D', 'E would be alone in P2, so P2 is taken apart. E is inserted again, into P4.',
    map(START, 16, 30, {hot: ['D'], k}) + arrow('M530 195H632', WINE) + text(581, 175, 'remove D', 18, WINE) + map({P1: 'ABC', P3: 'FG', P4: 'HIJE'}, 652, 30, {hot: ['E'], k}));
}
