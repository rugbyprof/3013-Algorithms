// Draws every figure in this lecture.
//
//   npm run figures
//
// Gold is what's happening now. Dashed means empty or given back.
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

// ----------------------------------------------------------------- Arrays
const CELL = 92, CH = 62;
// null is an empty cell. hot lists the gold indexes. move is [from, to].
function array(items, {y = 70, x = (W - items.length * CELL) / 2, hot = [], move = null, addresses = null, freed = false, index = true} = {}) {
  let s = '';
  items.forEach((v, i) => {
    const mid = x + i * CELL + CELL / 2, empty = v === null || freed;
    s += box(x + i * CELL, y, CELL, CH, hot.includes(i) ? GOLD : empty ? '#fff' : PALE, empty && !hot.includes(i));
    if (v !== null) s += text(mid, y + 40, v, 25, freed ? GRAY : INK);
    if (index) s += text(mid, y + CH + 26, i, 19, GRAY, 'middle', 400);
    if (addresses) s += text(mid, y - 14, addresses[i], 19, hot.includes(i) ? WINE : GRAY);
  });
  if (move) {
    const [a, b] = move.map(i => x + i * CELL + CELL / 2);
    s += arrow(`M${a} ${y - 4}C${a} ${y - 48} ${b} ${y - 48} ${b} ${y - 5}`, WINE);
  }
  return s;
}

{ // insert 7 at index 1, shifting from the end
  const a = [5, 8, 2, 9, 4, null], alt = () => 'Array: ' + a.map(v => v ?? 'empty').join(', ') + '.';
  let n = 0;
  save(`insert-array-${n++}`, 164, 'Before the insert', alt(), array(a, {}));
  for (let j = 5; j > 1; j--) {
    a[j] = a[j - 1];
    save(`insert-array-${n++}`, 164, `Copy index ${j - 1} to index ${j}`, alt(), array(a, {hot: [j], move: [j - 1, j]}));
  }
  a[1] = 7;
  save(`insert-array-${n}`, 164, 'Write 7 at index 1', alt(), array(a, {hot: [1]}));
}
{ // remove index 1, shifting from the gap
  const a = [5, 8, 2, 9, 4], alt = () => 'Array: ' + a.map(v => v ?? 'empty').join(', ') + '.';
  let n = 0;
  save(`remove-array-${n++}`, 164, 'Remove the 8 at index 1', alt(), array(a, {hot: [1]}));
  for (let j = 1; j < 4; j++) {
    a[j] = a[j + 1];
    save(`remove-array-${n++}`, 164, `Copy index ${j + 1} to index ${j}`, alt(), array(a, {hot: [j], move: [j + 1, j]}));
  }
  a[4] = null;
  save(`remove-array-${n}`, 164, 'The size is now 4', alt(), array(a));
}
save('address', 164, 'Five doubles, side by side', 'Addresses 1000, 1008, 1016, 1024, and 1032. Index 3 is at 1024.',
  array([5, 8, 2, 9, 4], {hot: [3], addresses: [0, 1, 2, 3, 4].map(i => 1000 + 8 * i)}));
save('address-ask', 164, 'Five doubles, side by side', 'The first two addresses are 1000 and 1008. The rest are question marks.',
  array([5, 8, 2, 9, 4], {addresses: [1000, 1008, '?', '?', '?']}));

{ // growing
  const row = (label, items, opt) => text(212, opt.y + 39, label, 20, WINE, 'end') + array(items, {x: 230, index: false, ...opt});
  save('grow-1', 180, 'The array is full', 'Four items, no room for the 4 we want to add.', row('data', [5, 8, 2, 9], {y: 12}) + text(690, 51, 'full, and we want to add 4', 21, GRAY, 'start'));
  save('grow-2', 180, 'Copy into a bigger array', 'The four items are copied to a new array with eight slots.', row('data', [5, 8, 2, 9], {y: 12}) + row('bigger', [5, 8, 2, 9, null, null, null, null], {y: 106, hot: [0, 1, 2, 3]}) + [0, 1, 2, 3].map(i => arrow(`M${276 + i * CELL} 76V102`, WINE)).join(''));
  save('grow-3', 180, 'Add the new item', 'The old array is given back, data points to the new one, and 4 is added.', row('given back', [null, null, null, null], {y: 12}) + row('data', [5, 8, 2, 9, 4, null, null, null], {y: 106, hot: [4]}));
}

{ // 2D array
  const c = 70, x = 420, y = 36, flat = 78;
  let s = '';
  for (let r = 0; r < 3; r++) {
    s += text(x - 22, y + r * 54 + 35, r, 19, GRAY, 'end', 400);
    for (let k = 0; k < 4; k++) {
      const hot = r === 1 && k === 2, fill = hot ? GOLD : ['#fff', PALE, '#f6dbe3'][r];
      s += box(x + k * c, y + r * 54, c, 54, fill) + text(x + k * c + c / 2, y + r * 54 + 35, `${r},${k}`, 21);
      s += box(116 + (r * 4 + k) * flat, 250, flat, 54, fill) + text(116 + (r * 4 + k) * flat + flat / 2, 285, `${r},${k}`, 21);
      s += text(116 + (r * 4 + k) * flat + flat / 2, 328, r * 4 + k, 19, hot ? WINE : GRAY, 'middle', hot ? 700 : 400);
      if (!r) s += text(x + k * c + c / 2, 24, k, 19, GRAY, 'middle', 400);
    }
  }
  s += text(116, 236, 'In memory', 20, WINE, 'start') + text(x + 4 * c + 30, 120, 'How we picture it', 20, WINE, 'start');
  save('grid', 338, 'A 2D array is stored one row after another', 'Three rows of four. Row 1, column 2 is item 6 in memory.', s);
}

// ------------------------------------------------------------ Linked lists
const DW = 64, PW = 42, NH = 54;
// nodes: {id: {x, y, v, hot, gone}}   links: [from, to, {hot, dashed}]   labels: [name, id]
function list(nodes, links, labels = [], nulls = []) {
  let s = '';
  for (const n of Object.values(nodes)) {
    s += box(n.x, n.y, DW, NH, n.gone ? '#fff' : n.hot ? GOLD : PALE, n.gone) + box(n.x + DW, n.y, PW, NH, '#fff', n.gone);
    if (!n.gone) s += text(n.x + DW / 2, n.y + 35, n.v, 25);
  }
  for (const id of nulls) s += text(nodes[id].x + DW + PW / 2, nodes[id].y + 35, '×', 24, GRAY);
  for (const [from, to, {hot = false, dashed = false} = {}] of links) {
    const a = nodes[from], b = nodes[to], px = a.x + DW + PW / 2, py = a.y + NH / 2, color = hot ? WINE : GRAY;
    s += `<circle cx="${px}" cy="${py}" r="5" fill="${color}"/>\n`;
    const between = Object.values(nodes).some(n => n.y === a.y && n.x > a.x && n.x < b.x);
    let d;
    if (from === to) d = `M${px} ${py}V${a.y + NH + 28}H${a.x + 32}V${a.y + NH + 4}`;
    else if (a.y === b.y) d = between ? `M${px} ${py}V${a.y + NH + 34}H${b.x + 32}V${b.y + NH + 4}` : `M${px} ${py}H${b.x - 4}`;
    else if (b.y > a.y) d = `M${px} ${py}C${px} ${b.y + 27} ${px} ${b.y + 27} ${b.x - 4} ${b.y + 27}`;
    else d = `M${px} ${py}C${b.x + 32} ${py} ${b.x + 32} ${py} ${b.x + 32} ${b.y + NH + 4}`;
    s += arrow(d, color, dashed);
  }
  const used = {};
  for (const [name, id, below] of labels) {
    const n = nodes[id], k = used[id] = (used[id] ?? 0) + 1;
    if (below) s += text(n.x + 32, n.y + NH + 54, name, 20, WINE) + arrow(`M${n.x + 32} ${n.y + NH + 36}V${n.y + NH + 5}`, WINE);
    else s += text(n.x + 32 + (k - 1) * 66, n.y - 38, name, 20, WINE) + arrow(`M${n.x + 32 + (k - 1) * 20} ${n.y - 32}V${n.y - 5}`, WINE);
  }
  return s;
}
const row = (values, x, step, y = 62) => Object.fromEntries(values.map((v, i) => [v, {x: x + i * step, y, v}]));

{ // nodes at scattered addresses, drawn in address order
  const at = {5: 3040, 8: 2096, 2: 5520, 9: 1216, 4: 4400}, order = [5, 8, 2, 9, 4];
  let s = '';
  Object.entries(at).sort((a, b) => a[1] - b[1]).forEach(([v, addr], i) => {
    const x = 30 + i * 232, next = at[order[order.indexOf(+v) + 1]] ?? 'null';
    s += box(x, 56, 74, 60, v === '5' ? GOLD : PALE) + box(x + 74, 56, 96, 60, '#fff');
    s += text(x + 37, 95, v, 25) + text(x + 122, 94, next, 22, WINE) + text(x + 85, 144, 'at ' + addr, 20, GRAY);
  });
  s += text(30 + 2 * 232 + 37, 24, 'head', 20, WINE) + arrow(`M${30 + 2 * 232 + 37} 30V51`, WINE);
  save('scattered', 160, 'The same items in a linked list', 'Nodes at 1216, 2096, 3040, 4400, and 5520. Each holds the address of the next: 3040, 2096, 5520, 1216, 4400, null.', s);
}

[5, 8, 2, 9].forEach((v, i, all) => { // walk to position 3
  const n = row([5, 8, 2, 9, 4], 130, 200);
  n[v].hot = true;
  const links = [5, 8, 2, 9].map((f, k, a) => [f, a[k + 1] ?? 4, {hot: k === i - 1}]);
  save(`walk-${i}`, 128, `After ${i} hops`, `p points to the node holding ${v}.`, list(n, links, [['p', v]], [4]));
});

{ // kinds
  let s = '';
  const ys = [26, 136, 246], x = 330, step = 200;
  ['Singly', 'Doubly', 'Circular'].forEach((k, i) => { s += text(40, ys[i] + 35, k, 23, WINE, 'start'); });
  for (const y of [ys[0], ys[2]]) s += list(row([5, 8, 2, 9], x, step, y), [[5, 8], [8, 2], [2, 9]], [], y === ys[0] ? [9] : []);
  s += `<circle cx="${x + 3 * step + 85}" cy="${ys[2] + 27}" r="5" fill="${WINE}"/>` + arrow(`M${x + 3 * step + 85} ${ys[2] + 27}V${ys[2] + 84}H${x + 32}V${ys[2] + 58}`, WINE);
  [5, 8, 2, 9].forEach((v, i) => {
    const nx = x + i * step - 14, y = ys[1];
    s += box(nx, y, 34, NH, '#fff') + box(nx + 34, y, DW, NH) + box(nx + 34 + DW, y, 34, NH, '#fff') + text(nx + 66, y + 35, v, 25);
    if (i < 3) s += arrow(`M${nx + 115} ${y + 18}H${nx + step - 4}`) + arrow(`M${nx + step + 17} ${y + 38}H${nx + 136}`, WINE);
    if (!i) s += text(nx + 17, y + 35, '×', 24, GRAY);
    if (i === 3) s += text(nx + 115, y + 35, '×', 24, GRAY);
  });
  save('kinds', 340, 'Three kinds of linked list', 'Singly linked nodes point forward. Doubly linked nodes point both ways. In a circular list the last node points to the first.', s);
}

{ // bytes per item, measured by examples/layout.cpp
  let s = '', y = 34;
  for (const [title, data, sizes] of [['One double', 8, [8, 16, 24]], ['One 100-byte record', 100, [100, 112, 120]]]) {
    s += text(20, y - 8, title, 21, WINE, 'start');
    ['array', 'singly', 'doubly'].forEach((k, i) => {
      const u = 7.4, by = y + 6 + i * 40;
      s += text(120, by + 23, k, 20, INK, 'end', 400) + box(136, by, data * u, 32, PALE);
      if (sizes[i] > data) s += box(136 + data * u, by, (sizes[i] - data) * u, 32, GOLD);
      s += text(136 + sizes[i] * u + 14, by + 23, sizes[i] + ' bytes', 20, INK, 'start');
    });
    y += 168;
  }
  save('bytes', 330, 'Bytes for each item', 'A double takes 8 bytes in an array, 16 in a singly linked node, and 24 in a doubly linked node. A 100-byte record takes 100, 112, and 120.', s);
}

// Inserting 7 after 5
const four = () => ({5: {x: 170, y: 62, v: 5}, 8: {x: 510, y: 62, v: 8}, 2: {x: 710, y: 62, v: 2}, 9: {x: 910, y: 62, v: 9}});
const seven = {x: 340, y: 172, v: 7, hot: true};
const rest = [[8, 2], [2, 9]];
save('insert-list-0', 240, 'Before the insert', 'prev points to 5. The list is 5, 8, 2, 9.', list(four(), [[5, 8], ...rest], [['prev', 5]], [9]));
save('insert-list-1', 240, 'Make the node', 'A new node holds 7. It is not connected.', list({...four(), 7: seven}, [[5, 8], ...rest], [['prev', 5], ['n', 7]], [9, 7]));
save('insert-list-2', 240, 'Hook up the new node', '7 now points to 8. So does 5.', list({...four(), 7: seven}, [[5, 8], ...rest, [7, 8, {hot: true}]], [['prev', 5], ['n', 7]], [9]));
save('insert-list-3', 240, 'Change the old link', '5 points to 7, and 7 points to 8.', list({...four(), 7: seven}, [[5, 7, {hot: true}], ...rest, [7, 8]], [['prev', 5], ['n', 7]], [9]));
save('insert-list-bad', 276, 'The links changed in the wrong order', '5 points to 7, and 7 points to itself. Nothing points to 8.', list({...four(), 7: seven}, [[5, 7, {hot: true}], ...rest, [7, 7, {hot: true}]], [['prev', 5]], [9]) + text(700, 160, 'nobody can reach these', 20, WINE, 'start'));

{ // removing the node after 5
  const n = () => row([5, 8, 2, 9], 220, 210);
  save('remove-list-0', 176, 'Remember the node', 'prev points to 5 and old points to 8.', list({...n(), 8: {...n()[8], hot: true}}, [[5, 8], [8, 2], [2, 9]], [['prev', 5], ['old', 8]], [9]));
  save('remove-list-1', 176, 'Go around it', '5 now points to 2. 8 still points to 2.', list({...n(), 8: {...n()[8], hot: true}}, [[5, 2, {hot: true}], [8, 2], [2, 9]], [['prev', 5], ['old', 8]], [9]));
  save('remove-list-2', 176, 'Delete it', 'The node is given back. The list is 5, 2, 9.', list({...n(), 8: {...n()[8], gone: true}}, [[5, 2], [2, 9]], [['prev', 5]], [9]));
}
{ // adding at the front
  const n = {7: {x: 220, y: 62, v: 7, hot: true}, ...row([5, 8, 2], 420, 210)};
  save('front-0', 130, 'The new node points to the first node', '7 points to 5. head still points to 5.', list(n, [[7, 5, {hot: true}], [5, 8], [8, 2]], [['n', 7], ['head', 5]], [2]));
  save('front-1', 130, 'head moves', 'head now points to 7.', list(n, [[7, 5], [5, 8], [8, 2]], [['head', 7]], [2]));
}
{ // adding at the back with a tail pointer
  const n = {...row([5, 8, 2], 220, 210), 7: {x: 850, y: 62, v: 7, hot: true}};
  save('tail-0', 130, 'The last node points to the new one', '2 points to 7. tail still points to 2.', list(n, [[5, 8], [8, 2], [2, 7, {hot: true}]], [['head', 5], ['tail', 2], ['n', 7]], [7]));
  save('tail-1', 130, 'tail moves', 'tail now points to 7.', list(n, [[5, 8], [8, 2], [2, 7]], [['head', 5], ['tail', 7]], [7]));
}

{ // copies made by each of ten pushes, starting from capacity 1
  const count = grow => {
    let cap = 1, size = 0;
    return Array.from({length: 10}, () => {
      let copies = 0;
      if (size === cap) { copies = size; cap = grow(cap); }
      size++;
      return copies;
    });
  };
  const panel = (x, title, c) => {
    const total = c.reduce((a, b) => a + b);
    let s = text(x, 28, title, 22, WINE, 'start') + text(x, 56, `${total} copies in all`, 20, GRAY, 'start', 400);
    c.forEach((k, i) => {
      const bx = x + i * 50, u = 21;
      for (let j = 0; j < k; j++) s += `<rect x="${bx}" y="${292 - (j + 2) * u}" width="40" height="${u - 3}" fill="${WINE}"/>`;
      s += `<rect x="${bx}" y="${292 - u}" width="40" height="${u - 3}" fill="${GOLD}"/>` + text(bx + 20, 316, i + 1, 18, GRAY, 'middle', 400);
    });
    return {s, total};
  };
  const one = panel(50, 'Grow by one', count(c => c + 1)), two = panel(630, 'Double', count(c => c * 2));
  console.log('copies for ten pushes:', one.total, 'and', two.total);
  save('copies', 326, 'Work done by each of ten pushes', `Growing by one makes ${one.total} copies. Doubling makes ${two.total}, in four bursts.`, one.s + two.s);
}
