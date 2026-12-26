// Draws every figure in this lecture.
//
//   npm run figures
//
// Gold is what's happening now. Dashed means given back.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const images = fileURLToPath(new URL('../images/', import.meta.url));
const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6';
const W = 1168;

const text = (x, y, s, size = 22, fill = INK, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>\n`;
const box = (x, y, w, h, fill = PALE, dashed = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${dashed ? GRAY : INK}" stroke-width="2"${dashed ? ' stroke-dasharray="6 6"' : ''}/>\n`;
const arrow = (d, color = GRAY, dashed = false) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" marker-end="url(#${color === WINE ? 'w' : 'g'})"${dashed ? ' stroke-dasharray="6 6"' : ''}/>\n`;

function save(name, h, title, desc, body) {
  const head = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
  writeFileSync(images + name + '.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-labelledby="t d" font-family="Arial, 'Liberation Sans', sans-serif">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<defs>${head('w', WINE)}${head('g', GRAY)}</defs>
<rect width="${W}" height="${h}" fill="#fff"/>
${body}</svg>
`);
}


const DW = 64, PW = 42, NH = 54;

// ----------------------------------------------------------- Singly linked
// nodes: {id: {x, y, v, hot, gone}}   links: [from, to, {hot, deep}]
// labels: [name, id]                  nulls: ids whose pointer is null
function list(nodes, links, labels = [], nulls = []) {
  let s = '';
  for (const n of Object.values(nodes)) {
    s += box(n.x, n.y, DW, NH, n.gone ? '#fff' : n.hot ? GOLD : PALE, n.gone) + box(n.x + DW, n.y, PW, NH, '#fff', n.gone);
    if (!n.gone) s += text(n.x + DW / 2, n.y + 35, n.v, 25);
  }
  for (const id of nulls) s += text(nodes[id].x + DW + PW / 2, nodes[id].y + 35, '×', 24, GRAY);
  for (const [from, to, {hot = false, deep = 34} = {}] of links) {
    const a = nodes[from], b = nodes[to], px = a.x + DW + PW / 2, py = a.y + NH / 2, color = hot ? WINE : GRAY;
    s += `<circle cx="${px}" cy="${py}" r="5" fill="${color}"/>\n`;
    const between = Object.values(nodes).some(n => n.y === a.y && n.x > a.x && n.x < b.x);
    s += arrow(a.y === b.y && b.x > a.x && !between ? `M${px} ${py}H${b.x - 4}`
      : `M${px} ${py}V${a.y + NH + deep}H${b.x + 32}V${b.y + NH + 4}`, color);
  }
  const used = {};
  for (const [name, id] of labels) {
    const n = nodes[id], k = used[id] ?? 0;
    used[id] = k + 1;
    s += text(n.x + 12 + k * 84, n.y - 38, name, 20, WINE) + arrow(`M${n.x + 20 + k * 40} ${n.y - 32}V${n.y - 5}`, WINE);
  }
  return s;
}
const row = (values, x, step, y = 62) => Object.fromEntries(values.map((v, i) => [v, {x: x + i * step, y, v}]));
const chain = values => values.slice(1).map((v, i) => [values[i], v]);
const mark = (nodes, ids, key = 'hot') => Object.fromEntries(Object.entries(nodes).map(([id, n]) => [id, ids.includes(+id) ? {...n, [key]: true} : n]));

{ // find 5 and remove it
  const v = [3, 8, 5, 6], n = row(v, 220, 210), c = chain(v);
  save('remove-0', 130, 'p starts at the first node', 'p points to 3. prev is null.', list(mark(n, [3]), c, [['p', 3]], [6]));
  save('remove-1', 130, 'One step', 'prev points to 3 and p points to 8.', list(mark(n, [8]), c, [['prev', 3], ['p', 8]], [6]));
  save('remove-2', 130, 'Found it', 'prev points to 8 and p points to 5.', list(mark(n, [5]), c, [['prev', 8], ['p', 5]], [6]));
  save('remove-3', 166, 'Go around it', '8 now points to 6. The 5 is out of the list.', list(mark(n, [5]), [[3, 8], [8, 6, {hot: true}], [5, 6]], [['prev', 8], ['p', 5]], [6]));
}
{ // reverse 3 8 5 6
  const v = [3, 8, 5, 6], n = row(v, 220, 210);
  for (let k = 0; k <= 4; k++) {
    const links = [], nulls = [];
    v.forEach((x, i) => {
      if (i < k) i ? links.push([x, v[i - 1], {hot: i === k - 1, deep: 28 + (i % 2) * 14}]) : nulls.push(x);
      else i < 3 ? links.push([x, v[i + 1]]) : nulls.push(x);
    });
    const labels = [];
    if (k) labels.push([k === 4 ? 'head' : 'prev', v[k - 1]]);
    if (k < 4) labels.push(['p', v[k]]);
    save(`reverse-${k}`, 174, k ? `After ${k} turned links` : 'Before we start',
      v.map((x, i) => i < k ? `${x} points to ${i ? v[i - 1] : 'null'}` : `${x} points to ${v[i + 1] ?? 'null'}`).join(', ') + '.',
      list(k < 4 ? mark(n, [v[k]]) : n, links, labels, nulls));
  }
}
{ // copying
  const v = [3, 8, 5], n = row(v, 320, 210), n2 = row(v, 320, 210, 212), c = chain(v);
  const names = (y, a) => text(170, y + 35, a, 21, WINE, 'end') + arrow(`M182 ${y + 27}H316`, WINE);
  save('copy-shallow', 220, 'A shallow copy', 'a and b both point to the same three nodes.', names(62, 'a.head') + text(170, 185, 'b.head', 21, WINE, 'end') + arrow('M182 178H352V120', WINE) + list(n, c, [], [5]));
  const gone = mark(n, v, 'gone');
  save('copy-gone', 220, 'After b is destroyed', 'The nodes have been deleted, and a still points to them.', names(62, 'a.head') + list(gone, []) + text(320, 170, 'a has no idea these are gone', 20, WINE, 'start'));
  save('copy-deep', 280, 'A deep copy', 'a and b each have their own three nodes.', names(62, 'a.head') + names(212, 'b.head') + list(n, c, [], [5]) + list(mark(n2, v), c, [], [5]));
}

// ----------------------------------------------------------- Doubly linked
const E = 32;                                  // width of a prev or next box
const FULL = w => w + 2 * E;
function dnode(x, y, v, {w = DW, hot = false, dummy = false, gone = false} = {}) {
  const fill = gone ? '#fff' : hot ? GOLD : dummy ? '#d5dce6' : PALE;
  return box(x, y, E, NH, '#fff', gone) + box(x + E, y, w, NH, fill, gone) + box(x + E + w, y, E, NH, '#fff', gone)
    + (gone ? '' : text(x + E + w / 2, y + 34, v, v.length > 2 ? 21 : 25));
}
const dot = (x, y, c) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>\n`;
// The two links between neighbors in a row: next on top, prev below.
const pair = (ax, bx, y, w = DW, c = GRAY) => dot(ax + E + w + 16, y + 17, c) + arrow(`M${ax + E + w + 16} ${y + 17}H${bx - 4}`, c)
  + dot(bx + 16, y + 38, c) + arrow(`M${bx + 16} ${y + 38}H${ax + FULL(w) + 4}`, c);
const cross = (x, y) => text(x, y + 34, '×', 22, GRAY);
const label = (x, y, s) => text(x, y - 38, s, 20, WINE) + arrow(`M${x} ${y - 32}V${y - 5}`, WINE);
const mid = (x, w = DW) => x + E + w / 2;

{ // a plain doubly linked list
  const xs = [200, 420, 640, 860], v = [3, 8, 5, 6], y = 20;
  let s = '';
  v.forEach((k, i) => { s += dnode(xs[i], y, k); if (i) s += pair(xs[i - 1], xs[i], y); });
  s += cross(xs[0] + 16, y) + cross(xs[3] + E + DW + 16, y);
  save('doubly', 96, 'A doubly linked list', '3, 8, 5, 6. Each node points to the next one and the one before it.', s);
}
{ // insert 5 after 8
  const y = 62, y2 = 190, a = 130, w = 340, r = 720, n = 530;
  const three = () => dnode(a, y, 3) + dnode(w, y, 8) + dnode(r, y, 6) + pair(a, w, y) + cross(a + 16, y) + cross(r + E + DW + 16, y) + label(mid(w), y, 'w');
  const five = dnode(n, y2, 5, {hot: true}) + label(mid(n), y2, 'n');
  const old1 = dot(w + 112, y + 17, GRAY) + arrow(`M${w + 112} ${y + 17}H${r - 4}`);
  const old2 = dot(r + 16, y + 38, GRAY) + arrow(`M${r + 16} ${y + 38}H${w + 132}`);
  const nPrev = c => dot(n + 16, y2 + 38, c) + arrow(`M${n + 16} ${y2 + 38}H${mid(w)}V${y + NH + 4}`, c);
  const nNext = c => dot(n + 112, y2 + 38, c) + arrow(`M${n + 112} ${y2 + 38}H${mid(r)}V${y + NH + 4}`, c);
  const rPrev = c => dot(r + 16, y + 38, c) + arrow(`M${r + 16} ${y + 38}V${y2 + 14}H${n + 132}`, c);
  const wNext = c => dot(w + 112, y + 17, c) + arrow(`M${w + 112} ${y + 17}V${y2 + 14}H${n - 4}`, c);
  const h = 256;
  save('insert-0', h, 'Make the new node', 'The list is 3, 8, 6. w points to 8. The new node holds 5.', three() + five + old1 + old2 + cross(n + 16, y2) + cross(n + 112, y2));
  save('insert-1', h, 'Hook up the new node', '5 points back to 8 and forward to 6.', three() + five + old1 + old2 + nPrev(WINE) + nNext(WINE));
  save('insert-2', h, 'Change the neighbor on the right', '6 now points back to 5.', three() + five + old1 + nPrev(GRAY) + nNext(GRAY) + rPrev(WINE));
  save('insert-3', h, 'Change the neighbor on the left', '8 now points forward to 5.', three() + five + nPrev(GRAY) + nNext(GRAY) + rPrev(GRAY) + wNext(WINE));
}
{ // remove 8 knowing only w
  const y = 62, xs = [260, 520, 780];
  const ends = cross(xs[0] + 16, y) + cross(xs[2] + 112, y);
  const base = o => dnode(xs[0], y, 3) + dnode(xs[1], y, 8, o) + dnode(xs[2], y, 6) + ends;
  const skipNext = c => dot(xs[0] + 112, y + 17, c) + arrow(`M${xs[0] + 112} ${y + 17}V${y - 26}H${mid(xs[2])}V${y - 5}`, c);
  const skipPrev = c => dot(xs[2] + 16, y + 38, c) + arrow(`M${xs[2] + 16} ${y + 38}V${y + NH + 28}H${mid(xs[0])}V${y + NH + 5}`, c);
  save('unlink-0', 156, 'Before', 'w points to 8, between 3 and 6.', base({hot: true}) + pair(xs[0], xs[1], y) + pair(xs[1], xs[2], y) + label(mid(xs[1]), y, 'w'));
  save('unlink-1', 156, 'Both neighbors go around it', '3 points forward to 6, and 6 points back to 3.', base({hot: true}) + skipNext(WINE) + skipPrev(WINE));
}
{ // the dummy
  const y = 56, xs = [110, 370, 590, 810], v = ['dummy', '3', '8', '6'], dw = 90;
  let s = dnode(xs[0], y, v[0], {w: dw, dummy: true});
  for (let i = 1; i < 4; i++) s += dnode(xs[i], y, v[i]);
  s += dot(xs[0] + E + dw + 16, y + 17, GRAY) + arrow(`M${xs[0] + E + dw + 16} ${y + 17}H${xs[1] - 4}`) + dot(xs[1] + 16, y + 38, GRAY) + arrow(`M${xs[1] + 16} ${y + 38}H${xs[0] + FULL(dw) + 4}`);
  s += pair(xs[1], xs[2], y) + pair(xs[2], xs[3], y);
  s += dot(xs[3] + 112, y + 27, WINE) + arrow(`M${xs[3] + 112} ${y + 27}V${y + NH + 34}H${mid(xs[0], dw)}V${y + NH + 5}`, WINE);
  s += dot(xs[0] + 16, y + 27, WINE) + arrow(`M${xs[0] + 16} ${y + 27}V${y - 34}H${mid(xs[3])}V${y - 5}`, WINE);
  save('dummy', 160, 'A list with a dummy node', 'The dummy, 3, 8, and 6 form a circle. The dummy points forward to 3 and back to 6.', s);
  const x = 490;
  s = dnode(x, y, 'dummy', {w: dw, dummy: true});
  s += dot(x + E + dw + 16, y + 27, WINE) + arrow(`M${x + E + dw + 16} ${y + 27}V${y + NH + 34}H${mid(x, dw)}V${y + NH + 5}`, WINE);
  s += dot(x + 16, y + 27, WINE) + arrow(`M${x + 16} ${y + 27}V${y - 34}H${mid(x, dw)}V${y - 5}`, WINE);
  save('dummy-empty', 160, 'An empty list', 'Both of the dummy pointers point to the dummy.', s);
}
{ // recently used
  const y = 62, w = 90, xs = [90, 350, 610, 870];
  const draw = (names, hot, gone = null) => {
    let s = '';
    names.forEach((k, i) => {
      s += dnode(xs[i], y, k, {w, hot: k === hot, gone: k === gone});
      if (i) s += pair(xs[i - 1], xs[i], y, w);
    });
    return s + text(xs[0], y + NH + 32, 'most recent', 19, GRAY, 'start', 400) + text(xs[3] + FULL(w), y + NH + 32, 'oldest', 19, GRAY, 'end', 400);
  };
  save('recent-0', 156, 'Four recent apps', 'mail, maps, news, chat.', draw(['mail', 'maps', 'news', 'chat'], null));
  save('recent-1', 156, 'Open news', 'news is being taken out from between maps and chat.', draw(['mail', 'maps', 'news', 'chat'], 'news') + label(mid(xs[2], w), y, 'open'));
  save('recent-2', 156, 'news is now first', 'news, mail, maps, chat.', draw(['news', 'mail', 'maps', 'chat'], 'news'));
  save('recent-3', 156, 'Open chess', 'chess, news, mail, maps. chat has been dropped.', draw(['chess', 'news', 'mail', 'maps'], 'chess'));
}

// --------------------------------------------------------------- Circular
function ring(jobs, current) {                  // jobs: [name, work] clockwise from the top left
  const at = {A: [330, 40], B: [730, 40], C: [530, 190]}, names = jobs.map(j => j[0]);
  let s = '';
  const edge = {AB: 'M476 67H724', BC: 'M776 100C776 170 740 217 680 217', CA: 'M524 217C440 217 400 170 400 100', AC: 'M400 100C400 170 440 217 524 217', BA: 'M724 67H476'};
  for (const [k, work] of jobs) {
    const [x, y] = at[k], hot = k === current;
    s += box(x, y, 60, 54, hot ? GOLD : PALE) + text(x + 30, y + 36, k, 26) + box(x + 60, y, 82, 54, '#fff') + text(x + 101, y + 34, `${work} left`, 19, GRAY);
  }
  if (names.length === 2 && !names.includes('B')) return s + arrow('M380 100C380 190 420 232 524 232') + arrow('M600 184C600 100 560 62 480 62');
  if (names.length === 1) return s + arrow('M400 100V140H360V100');
  names.forEach((k, i) => { s += arrow(edge[k + names[(i + 1) % names.length]]); });
  return s;
}
{ // the same run as examples/circular.cpp
  let jobs = [['A', 3], ['B', 1], ['C', 2]], i = 0, step = 0;
  const show = () => save(`turns-${step++}`, 256, `Next turn: ${jobs[i][0]}`, jobs.map(j => `${j[0]} has ${j[1]} left`).join(', ') + '.', ring(jobs, jobs[i][0]));
  show();
  while (jobs.length) {
    jobs = jobs.map((j, k) => k === i ? [j[0], j[1] - 1] : j);
    if (jobs[i][1] === 0) { jobs.splice(i, 1); if (jobs.length) i %= jobs.length; } else i = (i + 1) % jobs.length;
    if (jobs.length) show();
  }
  console.log('round robin pictures:', step);
}
{
  const n = row([5, 8, 2, 9], 220, 210, 20);
  save('circle', 128, 'A circular list', '5, 8, 2, 9, and back to 5.', list(n, [[5, 8], [8, 2], [2, 9], [9, 5, {hot: true}]]));
}
{ // slow and fast around a circle: 1 2 3 4 5, then back to 3
  const next = {1: 2, 2: 3, 3: 4, 4: 5, 5: 3}, n = row([1, 2, 3, 4, 5], 110, 206);
  let slow = 1, fast = 1;
  for (let k = 0; k <= 3; k++) {
    save(`chase-${k}`, 168, `After ${k} steps`, `slow is at ${slow} and fast is at ${fast}. 5 points back to 3.`,
      list(mark(n, [slow, fast]), [...chain([1, 2, 3, 4, 5]), [5, 3, {hot: k === 0}]], [['slow', slow], ['fast', fast]]));
    slow = next[slow]; fast = next[next[fast]];
  }
}
{ // merging two sorted lists
  const step = 128, X = 300;
  const line = (values, y, name, hot) => {
    let s = text(270, y + 34, name, 20, WINE, 'end');
    values.forEach((v, i) => {
      s += box(X + i * step, y, 58, 48, v === hot ? GOLD : PALE) + text(X + i * step + 29, y + 33, v, 24) + box(X + i * step + 58, y, 30, 48, '#fff');
      s += i < values.length - 1 ? dot(X + i * step + 73, y + 24, GRAY) + arrow(`M${X + i * step + 73} ${y + 24}H${X + (i + 1) * step - 4}`) : text(X + i * step + 73, y + 32, '×', 20, GRAY);
    });
    return s;
  };
  const a = [2, 5, 9], b = [3, 4, 8], done = [];
  const show = (k, hot) => save(`merge-${k}`, 204, `${done.length} nodes merged`, `First list: ${a.join(', ') || 'empty'}. Second list: ${b.join(', ') || 'empty'}. Merged: ${done.join(', ') || 'empty'}.`,
    line(a, 4, 'a', null) + line(b, 74, 'b', null) + line(done, 148, 'merged', hot));
  show(0);
  for (let k = 1; a.length && b.length; k++) { const v = (b[0] < a[0] ? b : a).shift(); done.push(v); show(k, v); }
  done.push(...a.splice(0), ...b.splice(0));
  show('done', done.at(-1));
}
