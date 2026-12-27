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

const DONE = '#c5d2de', PINK = '#f2dbe2';

// ---------------------------------------------------------------- Drawing a graph
// pos: {A: [x, y]}. edges: ['A-B:7'] or, with an arrow, ['A>B:7'].
const parse = e => { const [, a, kind, b, w] = e.match(/^(\w+)([->])(\w+)(?::(-?\d+))?$/); return {a, b, w: w === undefined ? null : +w, arrow: kind === '>', key: `${a}-${b}`}; };
const has = (list, e) => list.includes(`${e.a}-${e.b}`) || list.includes(`${e.b}-${e.a}`);

// now: gold. done: gray. ready: pink. tree: thick dark red edges. hot: gold edges. off: dashed edges.
function net(pos, edges, {now = [], done = [], ready = [], tree = [], hot = [], off = [], tags = {}, below = [], r = 28, wide = null, at = {}, dim = false} = {}) {
  let s = '', labels = '';
  for (const e of edges.map(parse)) {
    const [x1, y1] = pos[e.a], [x2, y2] = pos[e.b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const inTree = has(tree, e), isHot = has(hot, e), isOff = has(off, e), color = inTree ? WINE : isHot ? '#d99500' : dim ? '#c4ced8' : GRAY, width = inTree || isHot ? 7 : 3;
    const ra = wide ? Math.min(wide / Math.abs(ux), (r + 3) / Math.abs(uy)) : r, tip = ra + (e.arrow ? 13 : 0);
    const ex = x2 - ux * tip, ey = y2 - uy * tip;
    s += `<path d="M${x1 + ux * ra} ${y1 + uy * ra}L${ex} ${ey}" stroke="${color}" stroke-width="${width}"${isOff ? ' stroke-dasharray="4 8"' : ''} fill="none"/>\n`;
    if (e.arrow) s += `<path d="M${x2 - ux * ra} ${y2 - uy * ra}l${-ux * 15 - uy * 8} ${-uy * 15 + ux * 8}l${uy * 16} ${-ux * 16}z" fill="${color}"/>\n`;
    if (e.w !== null) {
      const t = at[e.key] ?? .5, lx = x1 + (x2 - x1) * t, ly = y1 + (y2 - y1) * t, half = String(e.w).length * 7 + 6;
      labels += `<rect x="${lx - half}" y="${ly - 14}" width="${2 * half}" height="28" rx="6" fill="${isHot ? GOLD : '#fff'}"/>\n` + text(lx, ly + 7, String(e.w).replace('-', '−'), 21, inTree ? WINE : isOff ? '#9aa8b5' : INK);
    }
  }
  s += labels;
  for (const [v, [x, y]] of Object.entries(pos)) {
    const fill = now.includes(v) ? GOLD : done.includes(v) ? DONE : ready.includes(v) ? PINK : '#fff';
    s += (wide ? `<rect x="${x - wide}" y="${y - r}" width="${2 * wide}" height="${2 * r}" rx="${r}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>\n` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>\n`)
      + text(x, y + 8, v, wide ? 20 : 24);
    if (tags[v] !== undefined) s += text(x, below.includes(v) ? y + r + 23 : y - r - 9, tags[v], 20, WINE);
  }
  return s;
}
// A row of boxes with a title above it.
const chips = (x, y, title, items, {hot = [], w = 50, empty = 'empty'} = {}) => left(x, y, title, 19, GRAY)
  + (items.length ? items.map((v, i) => box(x + i * w, y + 12, w, 44, hot.includes(i) ? GOLD : PALE) + text(x + (i + .5) * w, y + 41, v, 20)).join('') : left(x, y + 42, empty, 20, GRAY));

// ---------------------------------------------------------------- 1. Going through a graph
const P = {A: [70, 90], B: [280, 60], C: [500, 90], D: [140, 290], E: [370, 230], F: [570, 300]};   // the graph from the last lecture
const E1 = ['A-B', 'A-D', 'B-C', 'B-E', 'C-E', 'D-E', 'E-F'];
const neighbors = (edges, v) => edges.map(parse).flatMap(e => e.a === v ? [{to: e.b, w: e.w}] : e.b === v && !e.arrow ? [{to: e.a, w: e.w}] : []).sort((a, b) => (a.to < b.to ? -1 : 1));
{
  const dist = {A: 0}, tree = [], order = [], q = ['A'];
  const frame = (i, now, title, desc) => save('bfs-' + i, 360, title, desc,
    net(P, E1, {now: now ? [now] : [], done: order.filter(v => v !== now), ready: q, tree, tags: dist, below: ['D']})
    + chips(700, 70, 'Queue (front is at the left)', [...q]) + chips(700, 170, 'Visited, in order', [...order], {hot: now ? [order.length - 1] : []})
    + left(700, 290, 'Red number: how many edges from A', 19, WINE) + left(700, 324, 'Pink: seen, and waiting in the queue', 19, GRAY));
  frame(0, null, 'Before we start', 'A is in the queue, at distance 0.');
  for (let i = 1; q.length; i++) {
    const v = q.shift(), fresh = [];
    order.push(v);
    for (const {to} of neighbors(E1, v)) if (!(to in dist)) { dist[to] = dist[v] + 1; tree.push(`${v}-${to}`); q.push(to); fresh.push(to); }
    frame(i, v, 'Visit ' + v, fresh.length ? `${fresh.join(' and ')} went into the queue, at distance ${dist[v] + 1}.` : 'Nothing new to add.');
  }
}
{
  const bfs = {A: 1, B: 2, D: 3, C: 4, E: 5, F: 6}, order = [], tree = [];
  (function go(v) { order.push(v); for (const {to} of neighbors(E1, v)) if (!order.includes(to)) { tree.push(`${v}-${to}`); go(to); } })('A');
  const small = Object.fromEntries(Object.entries(P).map(([v, [x, y]]) => [v, [x * .87 - 8, y * .95 + 45]])), right = Object.fromEntries(Object.entries(small).map(([v, [x, y]]) => [v, [x + 600, y]]));
  save('bfs-dfs', 390, 'The same graph, two ways', 'Breadth-first visits A, B, D, C, E, F. Depth-first visits ' + order.join(', ') + '.',
    left(20, 28, 'Breadth-first: A B D C E F', 23, WINE) + net(small, E1, {tree: ['A-B', 'A-D', 'B-C', 'B-E', 'E-F'], tags: bfs, below: ['D'], dim: true})
    + left(620, 28, 'Depth-first: ' + order.join(' '), 23, WINE) + net(right, E1, {tree, tags: Object.fromEntries(order.map((v, i) => [v, i + 1])), below: ['D'], dim: true}));
}
{
  const D = {pants: [90, 70], shirt: [90, 190], socks: [90, 310], belt: [330, 70], tie: [330, 190], shoes: [330, 310], jacket: [560, 130]};
  const A = ['pants>belt', 'pants>shoes', 'shirt>tie', 'socks>shoes', 'belt>jacket', 'tie>jacket'];
  const waiting = Object.fromEntries(Object.keys(D).map(v => [v, 0])), order = [];
  A.map(parse).forEach(e => waiting[e.b]++);
  const ready = Object.keys(D).filter(v => !waiting[v]);
  const frame = (i, now, title, desc) => save('topo-' + i, 360, title, desc,
    net(D, A, {now: now ? [now] : [], done: order.filter(v => v !== now), ready, r: 25, wide: 56, tags: Object.fromEntries(Object.keys(D).filter(v => !order.includes(v)).map(v => [v, waiting[v]])), off: A.map(parse).filter(e => order.includes(e.a)).map(e => e.key)})
    + chips(690, 70, 'Ready', [...ready], {w: 84}) + chips(690, 180, 'Done, in order', order.slice(0, 5), {w: 84, hot: now && order.length <= 5 ? [order.length - 1] : []})
    + order.slice(5).map((v, j) => box(690 + j * 84, 240, 84, 44, now && order.length === 6 + j ? GOLD : PALE) + text(732 + j * 84, 269, v, 20)).join('')
    + left(690, 330, 'Red number: arrows that still point here', 19, WINE));
  frame(0, null, 'Before we start', 'Pants, shirt, and socks have no arrows pointing at them.');
  for (let i = 1; ready.length; i++) {
    const v = ready.shift(), fresh = [];
    order.push(v);
    for (const e of A.map(parse)) if (e.a === v && --waiting[e.b] === 0) { ready.push(e.b); fresh.push(e.b); }
    frame(i, v, 'Take ' + v, fresh.length ? `${fresh.join(' and ')} is ready now.` : 'Nothing else is ready yet.');
  }
}

// ---------------------------------------------------------------- 2. Minimum spanning trees
const N = {A: [60, 70], B: [250, 50], C: [450, 70], D: [130, 200], E: [360, 190], F: [240, 320], G: [480, 325]};      // from the PowerPoint
const E2 = ['A-B:7', 'A-D:5', 'B-C:8', 'B-D:9', 'B-E:7', 'C-E:5', 'D-E:15', 'D-F:6', 'E-F:8', 'E-G:9', 'F-G:11'];
const sum = list => E2.map(parse).filter(e => has(list, e)).reduce((n, e) => n + e.w, 0);
{
  const trees = [['A-D', 'D-E', 'B-D', 'F-G', 'B-C', 'E-F'], ['A-D', 'C-E', 'D-F', 'A-B', 'B-E', 'E-G']];
  const small = dx => Object.fromEntries(Object.entries(N).map(([v, [x, y]]) => [v, [x + dx, y + 40]]));
  save('spanning', 400, 'Two spanning trees of one graph', `The one at the left has a total of ${sum(trees[0])}, and the one at the right has ${sum(trees[1])}.`,
    left(40, 32, 'Total ' + sum(trees[0]), 24, WINE) + net(small(20), E2, {tree: trees[0], dim: true}) + left(640, 32, 'Total ' + sum(trees[1]) + ', the smallest', 24, WINE) + net(small(620), E2, {tree: trees[1], dim: true}));
}
{
  const group = Object.fromEntries(Object.keys(N).map(v => [v, v])), sorted = E2.map(parse).sort((a, b) => a.w - b.w), tree = [], off = [];
  const list = i => sorted.map((e, j) => {
    const x = 600 + (j % 6) * 94, y = 60 + Math.floor(j / 6) * 60, t = has(tree, e), o = has(off, e);
    return box(x, y, 90, 48, j === i ? GOLD : o ? '#fff' : t ? PINK : PALE, o) + text(x + 45, y + 32, `${e.a}${e.b} ${e.w}`, 20, o && j !== i ? GRAY : t ? WINE : INK);
  }).join('');
  const frame = (i, e, title, desc) => save('kruskal-' + i, 370, title, desc, net(N, E2, {tree, off, hot: []})
    + left(600, 44, 'Edges, from lightest to heaviest', 19, GRAY) + list(e)
    + left(600, 220, 'Groups', 19, GRAY) + left(600, 252, Object.values(Object.entries(group).reduce((m, [v, g]) => ({...m, [g]: (m[g] || '') + v}), {})).join(', '), 24)
    + left(600, 320, 'Total so far: ' + sum(tree), 22, WINE));
  frame(0, -1, 'Before we start', 'Every vertex is a group of its own.');
  sorted.every((e, i) => {
    const a = group[e.a], b = group[e.b];
    if (a !== b) { for (const v in group) if (group[v] === b) group[v] = a; tree.push(e.key); } else off.push(e.key);
    frame(i + 1, i, `${e.a}${e.b}, weight ${e.w}`, a !== b ? 'It joins two groups, so take it.' : 'Both ends are in the same group already, so skip it.');
    return tree.length < 6;
  });
}
{
  const inTree = ['D'], tree = [], q = [];
  const add = v => { for (const e of E2.map(parse)) { const u = e.a === v ? e.b : e.b === v ? e.a : null; if (u && !inTree.includes(u)) q.push({...e, to: u}); } };
  add('D');
  const frame = (i, now, title, desc) => {
    const cross = q.filter(e => !inTree.includes(e.to)).sort((a, b) => a.w - b.w);
    save('prim-' + i, 370, title, desc, net(N, E2, {now: [now], done: inTree, tree, hot: cross.map(e => e.key)})
      + left(600, 44, 'Edges that leave the tree, lightest first', 19, GRAY)
      + (cross.length ? cross.map((e, j) => box(600 + j * 94, 60, 90, 48, j === 0 ? GOLD : PALE) + text(645 + j * 94, 92, `${e.a}${e.b} ${e.w}`, 20)).join('') : left(600, 92, 'none', 20, GRAY))
      + left(600, 170, 'In the tree', 19, GRAY) + left(600, 202, inTree.join('  '), 24) + left(600, 270, 'Total so far: ' + sum(tree), 22, WINE));
  };
  frame(0, 'D', 'Start at D', 'Four edges leave D. AD is the lightest.');
  for (let i = 1; inTree.length < 7; i++) {
    const e = q.filter(x => !inTree.includes(x.to)).sort((a, b) => a.w - b.w)[0];
    inTree.push(e.to); tree.push(e.key); add(e.to);
    frame(i, e.to, `Add ${e.a}${e.b}`, `${e.to} is in the tree now.`);
  }
}
{
  // Each group is a tree of parents.
  const up = (pos, links, hot = []) => links.map(([c, p]) => { const [x1, y1] = pos[c], [x2, y2] = pos[p], d = Math.hypot(x2 - x1, y2 - y1); return arrow(`M${x1 + (x2 - x1) * 28 / d} ${y1 + (y2 - y1) * 28 / d}L${x2 - (x2 - x1) * 30 / d} ${y2 - (y2 - y1) * 30 / d}`, hot.includes(c) ? WINE : GRAY); }).join('') + net(pos, [], {now: Object.keys(pos).filter(v => !links.some(l => l[0] === v))});
  save('union', 330, 'Joining two groups', 'A is the parent of D, and D is the parent of F. C is the parent of E. After joining them, C points to A.',
    left(40, 34, 'Two groups', 21, WINE) + up({A: [170, 80], D: [100, 180], B: [240, 180], F: [100, 280]}, [['D', 'A'], ['B', 'A'], ['F', 'D']]) + up({C: [400, 80], E: [400, 180]}, [['E', 'C']])
    + arrow('M500 170H620', WINE) + text(560, 150, 'join', 20, WINE)
    + left(690, 34, 'One group, and its name is A', 21, WINE) + up({A: [860, 80], D: [740, 180], B: [860, 180], C: [980, 180], F: [740, 280], E: [980, 280]}, [['D', 'A'], ['B', 'A'], ['F', 'D'], ['C', 'A'], ['E', 'C']], ['C']));
}

// ---------------------------------------------------------------- 3. Shortest paths
const R = {s: [50, 190], 2: [190, 50], 6: [220, 185], 7: [170, 330], 3: [560, 55], 5: [390, 250], 4: [505, 190], t: [630, 350]};      // from the PowerPoint
const E3 = ['s>2:9', 's>6:14', 's>7:15', '2>3:24', '6>3:18', '6>5:30', '6>7:5', '7>5:20', '7>t:44', '3>5:2', '3>t:19', '5>4:11', '5>t:16', '4>3:6', '4>t:6'];
const spots = {'6-3': .4, '6-5': .5, '3-5': .42, '3-t': .5, '5-t': .45, '4-t': .45, '7-5': .5};
{
  const verts = ['s', '2', '3', '4', '5', '6', '7', 't'], dist = {s: 0}, prev = {}, done = [];
  const table = (changed, now) => ['vertex', 'distance', 'previous'].map((h, j) => text(790 + j * 130, 32, h, 18, GRAY)).join('') + verts.map((v, i) => {
    const y = 44 + i * 39, fill = v === now ? GOLD : done.includes(v) ? DONE : '#fff';
    return box(730, y, 120, 39, fill) + text(790, y + 27, v, 21) + [dist[v] ?? '∞', prev[v] ?? '–'].map((x, j) => box(860 + j * 130 - (j ? 10 : 0), y, j ? 120 : 120, 39, changed.includes(v) ? PINK : '#fff') + text(920 + j * 130 - (j ? 10 : 0), y + 27, x, 21, changed.includes(v) ? WINE : INK)).join('');
  }).join('');
  const frame = (i, now, changed, title, desc, path = []) => save('dij-' + i, 380, title, desc,
    net(R, E3, {now: now ? [now] : path.length ? path : [], done, r: 25, at: spots, tree: path.length ? path.slice(1).map((v, j) => `${path[j]}-${v}`) : Object.entries(prev).map(([v, p]) => `${p}-${v}`)}) + table(changed, now));
  frame(0, null, ['s'], 'Before we start', 's is at distance 0. Everything else is infinitely far away.');
  for (let i = 1; done.length < 8; i++) {
    const v = verts.filter(u => u in dist && !done.includes(u)).sort((a, b) => dist[a] - dist[b])[0], changed = [];
    done.push(v);
    for (const {to, w} of neighbors(E3, v)) if (!(to in dist) || dist[v] + w < dist[to]) { dist[to] = dist[v] + w; prev[to] = v; changed.push(to); }
    frame(i, v, changed, `Take ${v}, at ${dist[v]}`, changed.length ? 'Changed: ' + changed.map(u => `${u} is ${dist[u]}, from ${v}`).join('. ') + '.' : 'Nothing changes.');
  }
  const path = ['t'];
  while (prev[path[0]]) path.unshift(prev[path[0]]);
  frame(9, null, [], 'The shortest path', `From s to t: ${path.join(', ')}. The distance is ${dist.t}.`, path);
}
save('negative', 300, 'A negative weight', 'A to B is 5, A to C is 2, B to C is negative 4, and C to D is 10.',
  net({A: [310, 150], B: [560, 60], C: [560, 240], D: [830, 240]}, ['A>B:5', 'A>C:2', 'B>C:-4', 'C>D:10']));
{
  // Dijkstra and A* on a grid with a wall. Each step costs 1.
  const W = 27, H = 15, wall = (c, r) => c === 15 && r > 2 && r < 12, start = [6, 7], end = [21, 7], id = (c, r) => r * W + c;
  const run = guess => {
    const dist = {[id(...start)]: 0}, prev = {}, done = new Set(), q = [[guess(...start), 0, ...start]];
    while (q.length) {
      q.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
      const [, d, c, r] = q.shift();
      if (done.has(id(c, r))) continue;
      done.add(id(c, r));
      if (c === end[0] && r === end[1]) break;
      for (const [x, y] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) if (x >= 0 && x < W && y >= 0 && y < H && !wall(x, y) && !(dist[id(x, y)] <= d + 1)) {
        dist[id(x, y)] = d + 1; prev[id(x, y)] = id(c, r); q.push([d + 1 + guess(x, y), d + 1, x, y]);
      }
    }
    const path = new Set();
    for (let v = id(...end); v !== undefined; v = prev[v]) path.add(v);
    return {done, path, dist: dist[id(...end)]};
  };
  const grid = (x0, o) => { let s = ''; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const v = id(c, r);
    s += `<rect x="${x0 + c * 20}" y="${50 + r * 20}" width="20" height="20" fill="${wall(c, r) ? INK : o.path.has(v) ? GOLD : o.done.has(v) ? DONE : '#fff'}" stroke="#d5dce6"/>\n`; }
    return s + text(x0 + start[0] * 20 + 10, 50 + start[1] * 20 + 17, 'S', 18) + text(x0 + end[0] * 20 + 10, 50 + end[1] * 20 + 17, 'T', 18); };
  const a = run(() => 0), b = run((c, r) => Math.abs(c - end[0]) + Math.abs(r - end[1]));
  console.log('grid', a.done.size, b.done.size, a.dist, b.dist);
  save('astar', 370, 'Dijkstra and A* on a grid', `Both find a path of ${a.dist} steps around the wall. Dijkstra visits ${a.done.size} squares, and A* visits ${b.done.size}.`,
    left(20, 32, `Dijkstra: ${a.done.size} squares visited`, 22, WINE) + grid(20, a) + left(610, 32, `A*: ${b.done.size} squares visited`, 22, WINE) + grid(610, b));
}
