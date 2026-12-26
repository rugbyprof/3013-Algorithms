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

// A stack on its side. The top is at the right, where the box is open.
const stack = (x, y, w, slots, items, name, {hot = [items.length - 1], cell = 62} = {}) =>
  left(x, y - 12, name, 20, GRAY)
  + `<path d="M${x + w} ${y}H${x}V${y + 60}H${x + w}" fill="none" stroke="${INK}" stroke-width="3"/>\n`
  + items.map((v, i) => box(x + 6 + i * (cell + 4), y + 7, cell, 46, hot.includes(i) ? GOLD : PALE) + text(x + 6 + i * (cell + 4) + cell / 2, y + 38, v, String(v).length > 7 ? 17 : 22)).join('')
  + (items.length ? text(x + 6 + (items.length - 1) * (cell + 4) + cell / 2, y + 84, 'top', 18, WINE) : left(x + 16, y + 38, 'empty', 19, GRAY));

{ // the two ideas
  let s = left(80, 34, 'Stack: one end', 24, WINE);
  s += `<path d="M430 70H100V130H430" fill="none" stroke="${INK}" stroke-width="3"/>\n` + ['A', 'B', 'C'].map((v, i) => box(106 + i * 72, 77, 68, 46, i === 2 ? GOLD : PALE) + text(140 + i * 72, 108, v)).join('');
  s += arrow('M500 88H330', WINE) + arrow('M330 114H500', WINE) + left(508, 94, 'push', 20) + left(508, 121, 'pop', 20);
  s += left(640, 34, 'Queue: two ends', 24, WINE);
  s += `<path d="M740 70H1010M740 130H1010" fill="none" stroke="${INK}" stroke-width="3"/>\n` + ['A', 'B', 'C'].map((v, i) => box(766 + i * 72, 77, 68, 46, i === 0 ? GOLD : PALE) + text(800 + i * 72, 108, v)).join('');
  s += arrow('M758 100H700', WINE) + text(692, 107, 'dequeue', 20, INK, 'end') + arrow('M1070 100H990', WINE) + left(1076, 107, 'enqueue', 20);
  save('ends', 150, 'A stack and a queue', 'A stack adds and removes C at the same end. A queue adds after C and removes A from the other end.', s);
}
{ // brackets
  const run = (t, name) => {
    const open = [], pair = {')': '(', ']': '['}, w = 56, x0 = (1168 - t.length * w) / 2;
    let k = 0;
    [...t].forEach((c, i) => {
      if (!'()[]'.includes(c)) return;
      let good = true, what;
      if ('(['.includes(c)) { open.push(c); what = `push ${c}`; }
      else if (open.at(-1) === pair[c]) { open.pop(); what = `${c} closes ${pair[c]}, so pop it`; }
      else { good = false; what = `${c} can't close ${open.at(-1)}`; }
      if (good && name === 'wrong') return;       // only the failure gets a picture
      save(name === 'wrong' ? name : `${name}-${k++}`, 212, what, `Reading ${t}, at character ${i + 1}. The stack, bottom to top: ${open.join(' ') || 'empty'}.`,
        cells(x0, 4, w, 54, [...t], {hot: [i], dim: [...Array(i).keys()]}) + stack(330, 112, 260, 4, open, 'Still open', {hot: good && '(['.includes(c) ? [open.length - 1] : good ? [] : [open.length - 1]})
        + left(640, 150, what, 25, WINE));
      if (!good) throw 0;
    });
  };
  run('(a[i]+b)', 'match');
  try { run('(a[i)]', 'wrong'); } catch (e) { if (e !== 0) throw e; }
}
{ // undo and redo
  let now = '', undo = [], redo = [], k = 0;
  const q = s => s.trim() || '(blank)';
  const show = what => save(`undo-${k++}`, 224, what, `The page says: ${q(now)}. Undo stack: ${undo.map(q).join(', ') || 'empty'}. Redo stack: ${redo.map(q).join(', ') || 'empty'}.`,
    left(40, 40, 'On the page:', 21, GRAY) + box(176, 8, 420, 48, GOLD) + left(194, 40, q(now), 23) + left(630, 40, what, 23, WINE)
    + stack(40, 118, 520, 4, undo.map(q), 'Undo', {cell: 120, hot: []}) + stack(620, 118, 520, 4, redo.map(q), 'Redo', {cell: 120, hot: []}));
  const type = w => { undo.push(now); now += w + ' '; redo = []; };
  type('to'); type('be'); type('or'); show('Type three words');
  redo.push(now); now = undo.pop(); show('Undo');
  redo.push(now); now = undo.pop(); show('Undo again');
  type('sleep'); show('Type "sleep"');
}
{ // evaluate postfix, and convert to it
  const prec = {'*': 2, '/': 2, '+': 1, '-': 1}, f = {'+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b};
  const infix = '20 - ( 3 + 4 ) * 2'.split(' '), out = [], ops = [];
  const w = 74;
  let k = 0;
  const show = (i, what) => save(`convert-${k++}`, 292, what, `Operators waiting: ${ops.join(' ') || 'none'}. Output so far: ${out.join(' ')}.`,
    left(40, 40, 'Read', 21, GRAY) + cells(150, 6, w, 52, infix, {hot: i < infix.length ? [i] : [], dim: [...Array(i).keys()]})
    + stack(150, 112, 330, 4, ops, 'Operators waiting', {hot: []}) + left(530, 150, what, 23, WINE)
    + left(40, 262, 'Write', 21, GRAY) + cells(150, 228, w, 52, [...out, ...Array(7 - out.length).fill(null)]));
  infix.forEach((t, i) => {
    if (t === '(') ops.push(t);
    else if (t === ')') { while (ops.at(-1) !== '(') out.push(ops.pop()); ops.pop(); }
    else if (prec[t]) { while (ops.length && (prec[ops.at(-1)] || 0) >= prec[t]) out.push(ops.pop()); ops.push(t); }
    else out.push(t);
    if (i === 1) show(i, 'The minus waits');
    if (i === 4) show(i, '( starts a fresh problem');
    if (i === 6) show(i, ') sends out everything back to (');
    if (i === 7) show(i, '* goes first, so - keeps waiting');
  });
  while (ops.length) out.push(ops.pop());
  show(infix.length, 'Out of input: empty the stack');
  console.log('postfix:', out.join(' '));

  const st = [];
  k = 0;
  out.forEach((t, i) => {
    let what = `push ${t}`;
    if (prec[t]) { const b = st.pop(), a = st.pop(); st.push(f[t](a, b)); what = `${a} ${t} ${b} = ${st.at(-1)}`; } else st.push(+t);
    if (i >= 2) save(`calc-${k++}`, 206, what, `Reading ${t}. The stack, bottom to top: ${st.join(' ')}.`,
      cells(325, 4, w, 52, out, {hot: [i], dim: [...Array(i).keys()]}) + stack(325, 108, 280, 4, st, 'Values') + left(660, 146, what, 27, WINE));
  });
  console.log('value:', st, 'pictures:', k);
}
{ // a linked queue
  const x = [150, 400, 650], w = 110;
  let s = '';
  ['A', 'B', 'C'].forEach((v, i) => {
    s += box(x[i], 62, w, 54, i === 0 ? GOLD : PALE) + box(x[i] + w, 62, 36, 54, '#fff') + text(x[i] + w / 2, 97, v);
    if (i < 2) s += `<circle cx="${x[i] + w + 18}" cy="89" r="5" fill="${GRAY}"/>` + arrow(`M${x[i] + w + 18} 89H${x[i + 1] - 4}`);
    else s += text(x[i] + w + 18, 97, '×', 24, GRAY);
  });
  s += label(x[0] + w / 2, 62, 'head') + label(x[2] + w / 2, 62, 'tail') + text(x[0] + w / 2, 150, 'remove here', 20, INK) + text(x[2] + w / 2, 150, 'add here', 20, INK);
  save('linked', 164, 'A queue in a linked list', 'A, B, C. Remove A at the head. Add after C at the tail.', s);
}
{ // queues in an array
  const w = 110, x = (1168 - 5 * w) / 2;
  const draw = (name, slots, front, count, title, hot = []) => {
    const back = (front + count) % 5;
    save(name, 184, title, `Slots: ${slots.map(v => v ?? 'empty').join(', ')}. front is ${front}. count is ${count}.`,
      cells(x, 62, w, 58, slots, {hot, index: true}) + label(x + front * w + w / 2, 62, 'front') + left(x + 5 * w + 40, 98, `count = ${count}`, 22, WINE)
      + (count < 5 ? text(x + back * w + w / 2, 176, 'next add', 18, WINE) : ''));
  };
  const drift = (name, slots, front, title) => save(name, 160, title, `Slots: ${slots.map(v => v ?? 'empty').join(', ')}. front is ${front} and rear is 4.`,
    cells(x, 62, w, 58, slots, {index: true}) + label(x + front * w + w / 2, 62, front === 4 ? 'front, rear' : 'front') + (front < 4 ? label(x + 4 * w + w / 2, 62, 'rear') : '') + arrow(`M${x + 5 * w + 100} 91H${x + 5 * w + 6}`, WINE) + left(x + 5 * w + 108, 98, '6? No room.', 21, WINE));
  drift('drift', [null, null, null, null, 5], 4, 'Full, with four empty slots');
  draw('ring-0', [1, 2, 3, 4, null], 0, 4, 'Four items');
  draw('ring-1', [null, null, 3, 4, null], 2, 2, 'Remove two');
  draw('ring-2', [null, null, 3, 4, 5], 2, 3, 'Add 5', [4]);
  draw('ring-3', [6, null, 3, 4, 5], 2, 4, 'Add 6', [0]);
  draw('ring-4', [6, 7, 3, 4, 5], 2, 5, 'Add 7', [1]);
  // growing
  const g = 78, sx = 389;
  let s = left(150, 90, 'Full, 5 slots', 21, GRAY) + cells(sx, 58, g, 54, [6, 7, 3, 4, 5]) + label(sx + 2.5 * g, 58, 'front');
  s += left(40, 196, 'Copied as is', 21, GRAY) + cells(230, 160, g, 54, [6, 7, 3, 4, 5, null, null, null, null, null]) + left(1030, 195, 'broken', 22, WINE);
  s += left(40, 296, 'In queue order', 21, GRAY) + cells(230, 260, g, 54, [3, 4, 5, 6, 7, null, null, null, null, null], {hot: [0, 1, 2, 3, 4]}) + left(1030, 295, 'front = 0', 22, WINE);
  save('grow', 322, 'Growing a full ring', 'Copying the slots as they are leaves a gap between 5 and 6. Copying in queue order gives 3, 4, 5, 6, 7 with front at 0.', s);
}
{ // the array as a circle
  const cx = 296, cy = 195, R = 175, r = 84, p = (a, q) => [cx + q * Math.cos(a), cy + q * Math.sin(a)], slots = [6, null, 3, 4, 5];
  let s = '';
  slots.forEach((v, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / 5, b = a + 2 * Math.PI / 5, m = (a + b) / 2;
    const [x1, y1] = p(a, R), [x2, y2] = p(b, R), [x3, y3] = p(b, r), [x4, y4] = p(a, r);
    s += `<path d="M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 0 0 ${x4} ${y4}Z" fill="${v === null ? '#fff' : v === 6 ? GOLD : PALE}" stroke="${INK}" stroke-width="2"/>\n`;
    const [tx, ty] = p(m, 130), [ix, iy] = p(m, 62);
    if (v !== null) s += text(tx, ty + 9, v, 28);
    s += text(ix, iy + 6, i, 18, GRAY, 'middle', 400);
  });
  const m = -Math.PI / 2 + 2.5 * 2 * Math.PI / 5;
  s += text(480, 372, 'front', 21, WINE, 'start') + arrow(`M474 364Q400 372 ${p(m, R)[0] + 30} ${p(m, R)[1] - 2}`, WINE);
  save('circle', 390, 'The same array, drawn as a circle', 'Slot 4 is next to slot 0. Slots: 6, empty, 3, 4, 5. front is slot 2.', s, 592);
}
{ // the maze: the same search as examples/maze.cpp
  const maze = ['S....#...', '.###...#.', '...#.#.#.', '.#...#...', '.#.#...#.', '...#.#..E'], C = 62, ox = 17, oy = 9;
  const search = (name, kind, stops) => {
    const todo = [[0, 0]], from = {'0,0': null}, order = {};
    let n = 0, k = 0;
    const draw = (title, path = []) => {
      let s = '';
      maze.forEach((row, r) => [...row].forEach((ch, c) => {
        const key = r + ',' + c, wait = todo.some(([a, b]) => a === r && b === c);
        const fill = ch === '#' ? INK : path.includes(key) ? GOLD : !path.length && wait ? GOLD : order[key] ? '#d5dce6' : '#fff';
        s += `<rect x="${ox + c * C}" y="${oy + r * C}" width="${C}" height="${C}" fill="${fill}" stroke="${GRAY}" stroke-width="1.5"/>\n`;
        if (order[key]) s += text(ox + c * C + C / 2, oy + r * C + C / 2 + 8, order[key], 22);
        else if ('SE'.includes(ch)) s += text(ox + c * C + C / 2, oy + r * C + C / 2 + 9, ch, 25, WINE);
      }));
      save(`${name}-${k++}`, 390, title, 'Numbers show the order the squares were visited. Black squares are walls.', s, 592);
    };
    while (todo.length) {
      const [r, c] = kind === 'queue' ? todo.shift() : todo.pop(), key = r + ',' + c;
      order[key] = ++n;
      if (maze[r][c] === 'E') {
        const path = [];
        for (let p = key; p; p = from[p]) path.push(p);
        draw(`Found the exit with a ${kind}`, path);
        console.log(name, 'visited', n, 'steps', path.length - 1);
        return;
      }
      for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = r + dr, b = c + dc, to = a + ',' + b;
        if (!maze[a]?.[b] || maze[a][b] === '#' || to in from) continue;
        from[to] = key;
        todo.push([a, b]);
      }
      if (stops.includes(n)) draw(`After ${n} squares with a ${kind}`);
    }
  };
  search('maze-queue', 'queue', [6, 20]);
  search('maze-stack', 'stack', [6, 20]);
}
{ // the largest item in each window of 3
  const a = [4, 2, 7, 3, 5, 1, 6], K = 3, d = [], out = [], w = 86, x = 283;
  a.forEach((v, i) => {
    const gone = [];
    while (d.length && a[d.at(-1)] <= v) gone.push(a[d.pop()]);
    d.push(i);
    let old = null;
    if (d[0] === i - K) old = a[d.shift()];
    if (i >= K - 1) out.push(a[d[0]]);
    if (i < 1) return;
    const what = gone.length ? `${v} knocks out ${gone.join(' and ')}` : old !== null ? `${old} left the window` : `${v} joins at the back`;
    const lo = Math.max(0, i - K + 1);
    save(`window-${i - 1}`, 252, what, `Window: ${a.slice(lo, i + 1).join(' ')}. Deque, front to back: ${d.map(j => a[j]).join(' ')}. Largest so far: ${out.join(' ') || 'none yet'}.`,
      cells(x, 12, w, 54, a, {hot: [i], dim: a.map((_, j) => j).filter(j => j < lo)}) + `<rect x="${x + lo * w - 5}" y="5" width="${(i - lo + 1) * w + 10}" height="68" rx="8" fill="none" stroke="${WINE}" stroke-width="4"/>\n`
      + left(x, 124, 'Deque', 20, GRAY) + d.map((j, n) => box(x + 90 + n * 70, 94, 64, 46, n === 0 ? GOLD : PALE) + text(x + 122 + n * 70, 125, a[j], 22)).join('') + left(x + 330, 125, what, 24, WINE)
      + left(x, 208, 'Largest', 20, GRAY) + cells(x + 90, 178, 64, 46, [...out, ...Array(5 - out.length).fill(null)]));
  });
  console.log('window:', out.join(' '));
}
