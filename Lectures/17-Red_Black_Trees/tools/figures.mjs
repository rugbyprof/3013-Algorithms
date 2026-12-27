// Draws every figure in this lecture.
//
//   npm run figures
//
// Gold rings mark the nodes a step is about. Every node also says R or B, for printing in gray.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {RBTree} from './rbtree.mjs';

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

const RED = '#c62828', STEP = 76, RAD = 25;
const B = (k, l = null, r = null) => [k, 'B', l, r], R = (k, l = null, r = null) => [k, 'R', l, r];
const depth = s => s ? 1 + Math.max(depth(s[2]), depth(s[3])) : 0;
const size = s => s ? 1 + size(s[2]) + size(s[3]) : 0;
const say = s => !s ? 'empty' : `${s[0]} ${s[1] === 'R' ? 'red' : 'black'}` + (s[2] || s[3] ? ` (${say(s[2])}, ${say(s[3])})` : '');

// Draws a tree in a panel. marks: key -> label. nil: show the empty leaves. dim: keys to fade.
function tree(spec, {x = 0, w = 1168, y = 34, marks = {}, short = null, nil = false, gap = 62, ring = []} = {}) {
  const n = size(spec), g = Math.min(gap, (w - 60) / n), left0 = x + (w - (n - 1) * g) / 2 + (short ? 22 : 0), at = {};
  let i = 0, lines = '', nodes = '';
  const place = (s, d) => { if (!s) return; place(s[2], d + 1); at[s[0]] = [left0 + i++ * g, y + d * STEP]; place(s[3], d + 1); };
  place(spec, 0);
  const draw = (s, isRight = false) => {
    const [cx, cy] = at[s[0]], fill = s[1] === 'R' ? RED : INK;
    [s[2], s[3]].forEach((c, side) => {
      const dir = side ? 1 : -1;
      if (c) {
        const [a, b] = at[c[0]];
        lines += `<path d="M${cx} ${cy}L${a} ${b}" stroke="${GRAY}" stroke-width="3"/>\n`;
        draw(c, side === 1);
      } else if (short && short[0] === s[0] && short[1] === (side ? 'right' : 'left')) {
        const a = cx + dir * 58, b = cy + STEP;
        lines += `<path d="M${cx} ${cy}L${a} ${b}" stroke="${GRAY}" stroke-width="3" stroke-dasharray="6 6"/>\n`;
        nodes += `<circle cx="${a}" cy="${b}" r="${RAD}" fill="#fff" stroke="${WINE}" stroke-width="3" stroke-dasharray="6 6"/>\n` + text(a, b + 6, 'short', 15, WINE);
      } else if (nil) {
        lines += `<path d="M${cx} ${cy}L${cx + dir * 17} ${cy + 46}" stroke="${GRAY}" stroke-width="2"/>\n`;
        nodes += `<rect x="${cx + dir * 17 - 11}" y="${cy + 42}" width="22" height="13" rx="2" fill="${INK}"/>\n`;
      }
    });
    const label = marks[s[0]], hot = label || ring.includes(s[0]);
    nodes += `<circle cx="${cx}" cy="${cy}" r="${RAD}" fill="${fill}" stroke="${hot ? GOLD : fill}" stroke-width="${hot ? 6 : 2}"/>\n` + text(cx, cy + 3, s[0], 19, '#fff') + text(cx, cy + 18, s[1], 12, '#fff');
    if (label) nodes += text(cx + (isRight ? 42 : -42), cy - 12, label, 20, WINE);
  };
  draw(spec);
  return lines + nodes;
}
// One or more trees side by side, with arrows between them.
function panels(name, title, list, {arrows = true, nil = false, gap = 62, foot = 0} = {}) {
  const w = 1168 / list.length, h = Math.max(...list.map(p => depth(p.tree) + (p.short ? 1 : 0))) * STEP + 14 + (nil ? 14 : 0) + (list.some(p => p.caption) ? 30 : 0);
  let s = '';
  list.forEach((p, i) => {
    s += tree(p.tree, {...p, x: i * w, w, nil, gap}) + (p.caption ? text(i * w + w / 2, h - 8, p.caption, 20, WINE) : '');
    if (i && arrows) s += arrow(`M${i * w - 28} 34H${i * w + 28}`, WINE);
  });
  save(name, h, title, list.map(p => say(p.tree) + (p.caption ? '. ' + p.caption : '')).join('. Then: ') + '.', s);
}

const start = B(7, B(3), R(18, B(10, R(8), R(11)), B(22, null, R(26))));      // from 01_RedBlack-Trees.ppt
panels('rules', 'A red-black tree', [{tree: start}], {nil: true, gap: 96});
panels('paths', 'The longest and shortest paths', [{tree: start, ring: [7, 18, 22, 26]}], {gap: 96});
panels('broken', 'Three trees that break a rule', [{tree: B(20, R(10, R(5)), B(30)), caption: 'A'}, {tree: B(20, B(10), B(30, B(25))), caption: 'B'}, {tree: R(20, B(10), B(30)), caption: 'C'}], {arrows: false});

{ // the cases
  const cases = (spec, key) => { const t = RBTree.from(spec); t.insert(key); return t; };
  let t = cases(B(40, B(20, R(10), R(30)), B(60)), 5);
  panels('case-3', 'Case 3: the uncle is red', [{...t.steps[0], caption: 'P and U are red'}, {tree: t.spec(), ring: [10, 30, 20], caption: 'swap colors with G'}]);
  t = cases(B(40, B(20, R(10)), B(60)), 15);
  panels('case-4', 'Case 4: a bend', [{...t.steps[0], caption: 'x is on the inside'}, {...t.steps[1], caption: 'now a straight line: case 5'}]);
  t = cases(B(40, B(20, R(10)), B(60)), 5);
  panels('case-5', 'Case 5: a straight line', [{...t.steps[0], caption: 'x is on the outside'}, {tree: t.spec(), ring: [5, 10, 20], caption: 'P on top, G red'}]);
}
{ // insert 15, as in the PowerPoint
  const t = RBTree.from(start);
  panels('ins-0', 'Before', [{tree: t.spec()}], {gap: 92});
  t.insert(15);
  t.steps.forEach((s, i) => panels(`ins-${i + 1}`, s.what, [s], {gap: 92}));
  console.log('insert 15:', t.steps.map(s => s.what).join(' > '), t.text());
}
{ // sorted input
  const t = new RBTree(), shots = {};
  for (let k = 1; k <= 10; k++) { t.insert(k); shots[k] = {tree: t.spec(), caption: `1 to ${k}`}; }
  panels('sorted-0', 'The first few', [shots[2], shots[3], shots[4], shots[5]]);
  panels('sorted-1', 'Ten in order', [shots[10]], {gap: 84});
}
{ // removing
  const gone = (name, title, spec, key, captions, skipFirst = false) => {
    const t = RBTree.from(spec);
    t.erase(key);
    const list = [{tree: spec, ring: [key]}, ...t.steps.filter(s => s.what !== 'done'), {tree: t.spec()}].slice(skipFirst ? 1 : 0).map((p, i) => ({...p, caption: captions[i]}));
    panels(name, title, list);
    console.log(name, t.steps.map(s => s.what).join(' > '), t.text());
  };
  gone('del-red', 'Remove a red leaf', B(20, B(10, R(5)), B(30)), 5, ['remove 5', 'nothing to fix']);
  gone('del-child', 'Remove a black node with one red child', B(20, B(10, R(5)), B(30)), 10, ['remove 10', '5 moves up, and turns black']);
  gone('del-borrow', 'The outside nephew is red', B(20, B(10), B(30, null, R(40))), 10, ['remove 10', 'one black short', 'rotate left at 20']);
  gone('del-inside', 'The inside nephew is red', B(20, B(10), B(30, R(25))), 10, ['25 is on the inside', 'rotate right at 30', 'rotate left at 20'], true);
  gone('del-push', 'No red to borrow', B(40, R(20, B(10), B(30)), B(60)), 10, ['remove 10', '30 has no red child', '30 turns red, 20 black']);
  gone('del-sibling', 'The sibling is red', B(20, B(10), R(40, B(30), B(50))), 10, ['the sibling, 40, is red', 'now the sibling is black', 'paint 30 red and 20 black'], true);
}
