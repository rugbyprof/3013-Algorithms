// Draws the figures for the slides. (The other pictures in images/ come from main.cpp and graphviz_demo.cpp.)
//
//   npm run figures
//
// Every tree is built by inserting its values in order, so the drawings can't disagree with the rule.
// Gold is what's happening now. Blue-gray is done. Pink is what's coming, or what to compare.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const images = fileURLToPath(new URL('../images/', import.meta.url));
const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6', DONE = '#c5d2de', PINK = '#f2dbe2', FADE = '#c4ced8';

const text = (x, y, s, size = 22, fill = INK, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>\n`;
const left = (x, y, s, size = 21, fill = INK) => text(x, y, s, size, fill, 'start');
const box = (x, y, w, h, fill = PALE) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${INK}" stroke-width="2"/>\n`;
const line = (x1, y1, x2, y2, color = GRAY, width = 3, dash = false) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${width}"${dash ? ' stroke-dasharray="6 6"' : ''} fill="none"/>\n`;
const arrow = (x1, y1, x2, y2, color = WINE) => {
  const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  return line(x1, y1, x2 - ux * 9, y2 - uy * 9, color) + `<path d="M${x2} ${y2}l${-ux * 15 - uy * 8} ${-uy * 15 + ux * 8}l${uy * 16} ${-ux * 16}z" fill="${color}"/>\n`;
};
function save(name, h, title, desc, body, W = 1168) {
  writeFileSync(images + name + '.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-labelledby="t d" font-family="Arial, 'Liberation Sans', sans-serif">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<rect width="${W}" height="${h}" fill="#fff"/>
${body}</svg>
`);
}

// ---------------------------------------------------------------- The tree
const insert = (t, key) => !t ? {key, left: null, right: null} : key < t.key ? {...t, left: insert(t.left, key)} : key > t.key ? {...t, right: insert(t.right, key)} : t;
const build = keys => keys.reduce(insert, null);
const least = t => t.left ? least(t.left) : t;
function remove(t, key) {
  if (key < t.key) return {...t, left: remove(t.left, key)};
  if (key > t.key) return {...t, right: remove(t.right, key)};
  if (t.left && t.right) { const s = least(t.right).key; return {...t, key: s, right: remove(t.right, s)}; }
  return t.left || t.right;
}
const inorder = t => t ? [...inorder(t.left), t.key, ...inorder(t.right)] : [];
const preorder = t => t ? [t.key, ...preorder(t.left), ...preorder(t.right)] : [];
const postorder = t => t ? [...postorder(t.left), ...postorder(t.right), t.key] : [];
const height = t => t ? 1 + Math.max(height(t.left), height(t.right)) : 0;
const pathTo = (t, key) => { const p = []; while (t) { p.push(t.key); if (key === t.key) break; t = key < t.key ? t.left : t.right; } return p; };
const below = (t, key) => t.key === key ? inorder(t) : below(key < t.key ? t.left : t.right, key);

// Nodes are spaced by their place in sorted order. Returns the drawing, and where each node is.
function draw(t, {x = 0, w = 640, y = 50, step = 84, r = 28, gap = 88, size = 24, now = [], done = [], pink = [], fade = [], ghost = [], hot = [], tags = {}, names = {}} = {}) {
  const keys = inorder(t), g = Math.min(gap, w / keys.length), x0 = x + (w - (keys.length - 1) * g) / 2, at = {};
  let lines = '', nodes = '';
  const place = (n, d) => { if (!n) return; at[n.key] = [x0 + keys.indexOf(n.key) * g, y + d * step]; place(n.left, d + 1); place(n.right, d + 1); };
  place(t, 0);
  const go = n => {
    const [cx, cy] = at[n.key], pale = fade.includes(n.key);
    for (const c of [n.left, n.right]) if (c) {
      const [a, b] = at[c.key], on = hot.includes(`${n.key}-${c.key}`);
      lines += line(cx, cy, a, b, on ? WINE : fade.includes(c.key) ? FADE : GRAY, on ? 7 : 3, ghost.includes(c.key));
      go(c);
    }
    const fill = now.includes(n.key) ? GOLD : pink.includes(n.key) ? PINK : done.includes(n.key) ? DONE : '#fff';
    nodes += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${pale ? FADE : INK}" stroke-width="2.5"${ghost.includes(n.key) ? ' stroke-dasharray="6 6"' : ''}/>\n`
      + text(cx, cy + size / 3, names[n.key] ?? n.key, size, pale ? '#9aa8b5' : INK);
    if (tags[n.key] !== undefined) nodes += text(cx, cy - r - 8, tags[n.key], 20, WINE);
  };
  go(t);
  return {svg: lines + nodes, at};
}
const chips = (x, y, title, items, {hot = [], w = 58} = {}) => left(x, y, title, 19, GRAY)
  + (items.length ? items.map((v, i) => box(x + i * w, y + 12, w, 46, hot.includes(i) ? GOLD : PALE) + text(x + (i + .5) * w, y + 43, v, 21)).join('') : left(x, y + 42, 'empty', 20, GRAY));

const SMALL = build([50, 30, 70, 20, 40, 60, 80]);          // the tree from main.cpp

// ---------------------------------------------------------------- 1. Trees and traversals
{
  const {svg, at} = draw(SMALL, {x: 240, w: 640, y: 60, step: 105, gap: 92, now: [50], pink: [20, 30, 40]});
  const [lx, ly] = at[20], [rx, ry] = at[40];
  save('vocabulary', 360, 'The parts of a tree', '50 is the root. 20, 40, 60, and 80 are leaves. 30 is the left child of 50, and the subtree at 30 holds 20, 30, and 40.',
    `<rect x="${lx - 44}" y="${at[30][1] - 44}" width="${rx - lx + 88}" height="${ly - at[30][1] + 88}" rx="18" fill="none" stroke="${WINE}" stroke-width="3" stroke-dasharray="8 7"/>\n` + svg
    + left(700, 45, 'root: the top node', 22, WINE) + arrow(692, 40, at[50][0] + 36, at[50][1] - 4)
    + text(130, 140, 'a subtree:', 22, WINE) + text(130, 168, 'a node and all', 22, WINE) + text(130, 196, 'that is below it', 22, WINE)
    + left(930, 172, 'parent of 60 and 80', 22, WINE) + arrow(922, 166, at[70][0] + 36, at[70][1])
    + left(930, 277, 'leaf: no children', 22, WINE) + arrow(922, 271, at[80][0] + 36, at[80][1]));
}
{
  const {svg} = draw(SMALL, {x: 60, w: 640, y: 60, step: 105, gap: 92});
  const rows = [['Level 1', '1 node'], ['Level 2', '2 nodes'], ['Level 3', '4 nodes']];
  save('levels', 340, 'Three levels', 'Level 1 has 1 node, level 2 has 2, and level 3 has 4. That is 7 nodes, and the height is 3.',
    rows.map((r, i) => `<rect x="20" y="${18 + i * 105}" width="1128" height="84" rx="10" fill="${i % 2 ? '#fff' : PALE}"/>\n` + left(780, 68 + i * 105, r[0], 24, WINE) + left(930, 68 + i * 105, 'at most ' + r[1], 24)).join('') + svg);
}
{
  const cell = (x, y, v, l, r) => box(x, y, 210, 56, '#fff') + line(x + 65, y, x + 65, y + 56, INK, 2) + line(x + 145, y, x + 145, y + 56, INK, 2) + text(x + 105, y + 37, v, 25)
    + (l ? '' : line(x + 12, y + 46, x + 53, y + 10, GRAY)) + (r ? '' : line(x + 157, y + 46, x + 198, y + 10, GRAY));
  save('node', 320, 'Nodes and pointers', '50 points to 30 and 70. 30 points to 20, and its right pointer is null. The other pointers are null.',
    cell(480, 50, 50, 1, 1) + cell(270, 150, 30, 1, 0) + cell(690, 150, 70, 0, 0) + cell(90, 250, 20, 0, 0)
    + arrow(512, 78, 380, 148) + arrow(658, 78, 795, 148) + arrow(302, 178, 200, 248)
    + text(300, 40, 'root', 22, WINE) + arrow(330, 45, 476, 72)
    + text(512, 34, 'left', 19, GRAY) + text(585, 34, 'data', 19, GRAY) + text(658, 34, 'right', 19, GRAY)
    + left(930, 186, 'slash: null, so', 21, GRAY) + left(930, 214, 'no subtree here', 21, GRAY));
}
{
  const order = inorder(SMALL);
  for (let i = 0; i <= order.length; i++) {
    const v = order[i - 1], calls = i ? pathTo(SMALL, v) : [];
    save('inorder-' + i, 350, i ? 'Inorder: visit ' + v : 'Inorder: before we start', i ? `Printed so far: ${order.slice(0, i).join(' ')}. Calls that are not finished: ${calls.join(', ')}.` : 'Nothing is printed yet.',
      draw(SMALL, {now: i ? [v] : [], done: order.slice(0, Math.max(0, i - 1)), pink: calls.filter(c => c !== v && !order.slice(0, i).includes(c)), step: 105, gap: 88}).svg
      + chips(690, 70, 'Printed', order.slice(0, i), {hot: [i - 1], w: 62}) + chips(690, 190, 'Calls that are not finished, first one at the left', calls, {hot: [calls.length - 1], w: 62}));
  }
}
{
  const three = [['Preorder', preorder], ['Inorder', inorder], ['Postorder', postorder]];
  save('three-orders', 350, 'Three orders for one tree', three.map(([n, f]) => `${n}: ${f(SMALL).join(' ')}`).join('. ') + '.',
    three.map(([n, f], i) => { const o = f(SMALL); return text(195 + i * 390, 28, n, 25, WINE) + draw(SMALL, {x: 10 + i * 390, w: 370, y: 88, step: 92, gap: 52, r: 23, size: 20, tags: Object.fromEntries(o.map((v, j) => [v, j + 1]))}).svg + text(195 + i * 390, 336, o.join(' '), 21); }).join(''));
}

// ---------------------------------------------------------------- 2. Find, insert, delete
{
  const good = draw(SMALL, {x: 10, w: 560, y: 80, step: 95, gap: 80, now: [40]});
  const bad = draw(SMALL, {x: 600, w: 560, y: 80, step: 95, gap: 80, pink: [40], names: {40: 55}});
  save('rule', 340, 'A search tree, and one that is not', 'At the left, everything below 30 is smaller than 50. At the right, 55 is in the left subtree of 50, and that breaks the rule.',
    text(290, 28, 'Follows the rule', 24, WINE) + good.svg + line(585, 10, 585, 330, '#d3dce3', 2) + text(880, 28, 'Breaks the rule', 24, WINE) + bad.svg
    + text(bad.at[40][0], bad.at[40][1] + 54, '55 is on the left of 50', 20, WINE));
}
{
  // Search for a key. Subtrees that we skip fade away.
  const search = (key, name) => {
    const path = pathTo(SMALL, key), found = path.at(-1) === key, fade = [];
    for (let i = 0; i < path.length; i++) {
      const v = path[i], next = path[i + 1];
      save(`${name}-${i + 1}`, 340, `Find ${key}: look at ${v}`, v === key ? `${v} is the key.` : `${key} is ${key < v ? 'smaller' : 'larger'} than ${v}, so go ${key < v ? 'left' : 'right'}.`,
        draw(SMALL, {now: [v], done: path.slice(0, i), fade: [...fade], step: 100, gap: 88, hot: path.slice(1, i + 1).map((c, j) => `${path[j]}-${c}`)}).svg
        + left(720, 80, `Looking for ${key}`, 24, WINE) + left(720, 130, v === key ? `${key} = ${v}` : `${key} ${key < v ? '&lt;' : '&gt;'} ${v}`, 32)
        + left(720, 175, v === key ? 'Found it.' : `Go ${key < v ? 'left' : 'right'}.`, 24) + left(720, 235, `Nodes visited: ${i + 1}`, 22, GRAY));
      if (next !== undefined) { const other = next < v ? inorder(SMALL).filter(k => k > v && below(SMALL, v).includes(k)) : inorder(SMALL).filter(k => k < v && below(SMALL, v).includes(k)); fade.push(...other); }
    }
    return found;
  };
  search(60, 'find');
}
{
  const after = insert(SMALL, 65), path = pathTo(SMALL, 65);
  path.forEach((v, i) => save('insert-' + (i + 1), 420, `Insert 65: look at ${v}`, `65 is ${65 < v ? 'smaller' : 'larger'} than ${v}, so go ${65 < v ? 'left' : 'right'}.`,
    draw(after, {now: [v], done: path.slice(0, i), step: 98, gap: 78, ghost: [65], names: {65: ''}, fade: [65], hot: path.slice(1, i + 1).map((c, j) => `${path[j]}-${c}`)}).svg
    + left(720, 100, 'Inserting 65', 24, WINE) + left(720, 150, `65 ${65 < v ? '&lt;' : '&gt;'} ${v}`, 32) + left(720, 195, `Go ${65 < v ? 'left' : 'right'}.`, 24)));
  save('insert-4', 420, 'Insert 65: attach it', 'The right link of 60 is null, so 65 goes there.',
    draw(after, {now: [65], done: path, step: 98, gap: 78, hot: ['50-70', '70-60', '60-65']}).svg + left(720, 100, 'Inserting 65', 24, WINE) + left(720, 150, 'null', 32) + left(720, 195, 'Attach it here.', 24));
}
{
  const n = (x, y, v, fill = '#fff') => `<circle cx="${x}" cy="${y}" r="28" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>\n` + text(x, y + 8, v, 24);
  const half = (dx, title, ref) => text(dx + 280, 28, title, 24, WINE) + n(dx + 180, 100, 60) + box(dx + 235, 78, 120, 44, ref ? GOLD : '#fff') + text(dx + 295, 107, 'right', 20)
    + line(dx + 208, 100, dx + 235, 100) + n(dx + 440, 230, 65, GOLD)
    + (ref ? text(dx + 295, 66, 'node is this link', 20, WINE) + arrow(dx + 340, 122, dx + 418, 208) + text(dx + 280, 318, '65 is in the tree', 22)
      : text(dx + 385, 106, 'still null', 20, GRAY, 'start') + box(dx + 90, 208, 150, 44, GOLD) + text(dx + 165, 237, 'node, a copy', 20) + arrow(dx + 240, 230, dx + 410, 230) + text(dx + 280, 318, '65 is lost when the function returns', 22));
  save('reference', 340, 'A reference to a pointer', 'With the ampersand, node is the right link of 60, so the new node joins the tree. Without it, node is a copy, and the tree does not change.',
    half(0, 'Node&lt;T&gt; *&amp;node', true) + line(585, 10, 585, 330, '#d3dce3', 2) + half(600, 'Node&lt;T&gt; *node', false));
}
{
  const pair = (name, title, desc, a, b, opt = {}) => save(name, 420, title, desc,
    text(280, 26, 'Before', 23, WINE) + draw(a, {x: 0, w: 560, y: 80, step: 92, gap: 72, ...opt.a}).svg + line(584, 10, 584, 410, '#d3dce3', 2)
    + text(880, 26, 'After', 23, WINE) + draw(b, {x: 604, w: 560, y: 80, step: 92, gap: 72, ...opt.b}).svg);
  const t0 = insert(SMALL, 65), t1 = remove(t0, 20), t2 = remove(t1, 30), t3 = remove(t2, 50);
  pair('delete-leaf', 'Delete 20, a leaf', 'The left link of 30 becomes null.', t0, t1, {a: {now: [20], hot: ['30-20']}, b: {pink: [30]}});
  pair('delete-one', 'Delete 30, with one child', '50 now links to 40.', t1, t2, {a: {now: [30], pink: [40], hot: ['50-30', '30-40']}, b: {pink: [40], hot: ['50-40']}});
  const side = (...rows) => rows.map(([s, big], i) => left(720, 100 + i * 48, s, big ? 28 : 23, big ? WINE : INK)).join('');
  const opt = {step: 92, gap: 88, y: 60};
  save('delete-two-1', 400, 'Delete 50: find the successor', 'From 50, go right to 70, then left to 60. 60 has no left child, so it is the successor.',
    draw(t2, {...opt, now: [50], pink: [60], hot: ['50-70', '70-60']}).svg + side(['Find the successor', 1], ['Go right once: 70.'], ['Then left as far as you can: 60.']));
  const gone = remove(t2, 60);
  save('delete-two-2', 400, 'Delete 50: take 60 out', '60 has one child, 65. 70 now links to 65.',
    draw(gone, {...opt, now: [50], pink: [65], hot: ['70-65']}).svg + side(['Take 60 out', 1], ['It has one child, 65.'], ['So 70 links to 65.'], ['Remember the value 60.']));
  save('delete-two-3', 400, 'Delete 50: copy 60 in', '60 replaces 50 in the root. Inorder is ' + inorder(t3).join(' ') + '.',
    draw(t3, {...opt, now: [60]}).svg + side(['Copy 60 over 50', 1], ['The node stays. Its value changes.'], ['Inorder: ' + inorder(t3).join(' ')]));
}

// ---------------------------------------------------------------- 3. Shape and speed
{
  const bushy = build([4, 2, 6, 1, 3, 5, 7]), chain = build([1, 2, 3, 4, 5, 6, 7]);
  save('two-shapes', 440, 'The same seven values', 'Inserted as 4 2 6 1 3 5 7, the height is 3. Inserted as 1 2 3 4 5 6 7, it is 7.',
    text(280, 28, 'Insert 4 2 6 1 3 5 7', 24, WINE) + draw(bushy, {x: 0, w: 560, y: 90, step: 95, gap: 72, now: [7], hot: ['4-6', '6-7']}).svg + text(280, 400, `Height ${height(bushy)}`, 24)
    + line(584, 10, 584, 430, '#d3dce3', 2) + text(880, 28, 'Insert 1 2 3 4 5 6 7', 24, WINE)
    + draw(chain, {x: 604, w: 560, y: 75, step: 54, gap: 72, r: 23, size: 21, now: [7], hot: [1, 2, 3, 4, 5, 6].map(i => `${i}-${i + 1}`)}).svg + text(720, 400, `Height ${height(chain)}`, 24));
}
{
  // A small random number generator with a fixed seed, so the picture is always the same.
  let seed = 3013;
  const random = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const keys = Array.from({length: 31}, (_, i) => i + 1);
  for (let i = 30; i > 0; i--) { const j = random(i + 1); [keys[i], keys[j]] = [keys[j], keys[i]]; }
  const t = build(keys);
  console.log('random tree:', keys.join(' '), '| height', height(t));
  save('random', 30 + height(t) * 52, 'A typical tree', `1 to 31 in a shuffled order. The height is ${height(t)}, and the shortest possible is 5.`,
    draw(t, {x: 0, w: 1168, y: 28, step: 52, gap: 37, r: 17, size: 16}).svg);
}
{
  const n = 15, cells = Array.from({length: n}, (_, i) => i + 1), mid = [], color = [GOLD, PINK, DONE, '#fff'];
  (function go(lo, hi, d) { if (lo > hi) return; const m = (lo + hi) >> 1; mid.push([m, d]); go(lo, m - 1, d + 1); go(m + 1, hi, d + 1); })(1, n, 0);
  const level = Object.fromEntries(mid), byLevel = d => mid.filter(m => m[1] === d).map(m => m[0]), order = [0, 1, 2, 3].flatMap(byLevel);
  const t = build(order);
  save('middle', 440, 'Insert the middle first', `The sorted values 1 to 15. Insert 8, then 4 and 12, then 2, 6, 10, and 14, then the rest. The height is ${height(t)}.`,
    cells.map(v => box(104 + (v - 1) * 64, 6, 64, 46, color[level[v]]) + text(136 + (v - 1) * 64, 37, v, 22)).join('')
    + draw(t, {x: 104, w: 960, y: 110, step: 84, gap: 64, r: 25, size: 22, now: byLevel(0), pink: byLevel(1), done: byLevel(2)}).svg);
  console.log('middle order:', order.join(' '), '| height', height(t));
}
{
  const a = build([10, 20, 30]), b = build([20, 10, 30]);
  save('rotate', 300, 'The same values, shorter', '10, 20, 30 in a chain, and then with 20 at the top.',
    draw(a, {x: 100, w: 380, y: 50, step: 90, gap: 90, now: [10]}).svg + arrow(530, 150, 660, 150) + text(595, 135, 'rotate', 22, WINE) + draw(b, {x: 700, w: 380, y: 80, step: 100, gap: 90, now: [10]}).svg);
}
