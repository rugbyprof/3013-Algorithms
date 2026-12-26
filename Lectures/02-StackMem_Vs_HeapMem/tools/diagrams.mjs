// Draws the stack and heap figures.
//
//   node tools/diagrams.mjs
//
// Each scene lists the stack frames (main first) and the heap blocks.
// A variable whose value is '@name' is a pointer to the heap block with that id.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const images = fileURLToPath(new URL('../images/', import.meta.url));
const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6', LINE = '#bdccd5';

const text = (x, y, s, size = 20, fill = INK, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>\n`;
const box = (x, y, w, h, fill = PALE, stroke = INK, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2" ${extra}/>\n`;
const arrow = (d, color = WINE, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" marker-end="url(#${color === WINE ? 'w' : 'g'})" ${extra}/>\n`;
const DASH = 'stroke-dasharray="6 6"';

function save(name, w, h, title, desc, body, left = 0) {
  const head = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
  writeFileSync(images + name + '.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="Arial, 'Liberation Sans', sans-serif">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<defs>${head('w', WINE)}${head('g', GRAY)}</defs>
<rect x="${left}" width="${w}" height="${h}" fill="#fff"/>
${body}</svg>
`);
}

// ------------------------------------------------ Stack on the left, heap on the right
const W = 592, H = 390, FX = 8, FW = 236, ROW = 34, HX = 350;

function scene(name, title, desc, {frames, heap = null}) {
  let svg = text(FX + FW / 2, 24, 'Stack', 22, WINE), y = 38;
  const blocks = {}, pointers = [];
  if (heap) {
    svg += text(HX + 117, 24, 'Heap', 22, WINE);
    svg += `<path d="M296 8V382" stroke="${LINE}" stroke-width="2"/>\n`;
    for (const b of heap) {
      const cw = b.cw ?? 60, h = 48;
      b.cells.forEach((c, i) => {
        svg += box(HX + i * cw, b.y, cw, h, b.freed ? '#fff' : b.hot ? GOLD : PALE, b.freed ? GRAY : INK, b.freed ? DASH : '');
        svg += text(HX + i * cw + cw / 2, b.y + 32, c, 22, b.freed ? GRAY : INK);
      });
      if (b.label) svg += text(HX, b.y + h + 25, b.label, 18, b.freed || b.lost ? WINE : GRAY, 'start');
      blocks[b.id] = b.y + h / 2;
    }
  }
  for (const f of frames) {
    const h = 34 + f.vars.length * ROW + 6;
    svg += box(FX, y, FW, h, f.gone ? '#fff' : f.hot ? '#fff3d3' : PALE, f.gone ? GRAY : INK, f.gone ? DASH : '');
    svg += text(FX + 12, y + 24, f.name, 19, f.gone ? GRAY : WINE, 'start');
    f.vars.forEach(([n, v], i) => {
      const vy = y + 34 + i * ROW;
      svg += text(FX + 24, vy + 22, n, 20, f.gone ? GRAY : INK, 'start', 400);
      svg += box(FX + 138, vy, 84, ROW - 6, f.gone ? '#fff' : '#fff', f.gone ? GRAY : INK);
      const cy = vy + (ROW - 6) / 2;
      if (String(v).startsWith('@')) pointers.push([FX + 180, cy, v.slice(1), f]);
      else svg += text(FX + 180, vy + 21, v, 20, f.gone ? GRAY : INK);
      f.at = {...f.at, [n]: cy};
    });
    y += h + 8;
  }
  for (const [px, py, id] of pointers) {
    svg += `<circle cx="${px}" cy="${py}" r="6" fill="${WINE}"/>\n`;
    if (id.startsWith('var:')) {           // points at a variable in another frame
      const [fi, vn] = id.slice(4).split('.');
      svg += arrow(`M${px} ${py}H${FX + FW + 26}V${frames[fi].at[vn]}H${FX + 226}`, WINE, DASH);
    } else {
      const b = heap.find(k => k.id === id), ty = blocks[id];
      svg += arrow(`M${px} ${py}C${px + 100} ${py} ${HX - 90} ${ty} ${HX - 4} ${ty}`, WINE, b.freed ? DASH : '');
    }
  }
  if (y > H) throw Error(name + ' is too tall: ' + y);
  save(name, W, H, title, desc, svg, heap ? 0 : -170);   // center the stack if it's alone
}

// ---- Calls push frames, returns pop them
const main = (total, hot) => ({name: 'main', vars: [['a', 3], ['b', 4], ['total', total]], hot});
const sum = (first, hot) => ({name: 'sumSquares', vars: [['x', 3], ['y', 4]], hot});
const square = (n, hot = true) => ({name: 'square', vars: [['n', n]], hot});
scene('calls-1', 'Only main is on the stack', 'main holds a, 3; b, 4; and total, not set yet.', {frames: [main('?', true)]});
scene('calls-2', 'main calls sumSquares', 'A frame for sumSquares appears below main, holding copies of a and b.', {frames: [main('?'), sum(0, true)]});
scene('calls-3', 'sumSquares calls square', 'A third frame holds n, 3.', {frames: [main('?'), sum(), square(3)]});
scene('calls-4', 'square runs again', 'The second call to square uses the same spot, and n is now 4.', {frames: [main('?'), sum(), square(4)]});
scene('calls-5', 'Back in main', 'Both other frames are gone and total is 25.', {frames: [main(25, true)]});

// ---- One heap array, from new[] to delete[]
const m = (mine, hot) => ({name: 'main', vars: [['count', 3], ['mine', mine]], hot});
const mk = scores => ({name: 'makeScores', vars: [['n', 3], ['scores', scores]], hot: true});
const arr = (cells, more = {}) => [{id: 'A', y: 200, cells, ...more}];
scene('trace-1', 'main calls makeScores', 'Two frames on the stack. The heap is empty.', {frames: [m('?'), mk('?')], heap: []});
scene('trace-2', 'new makes an array on the heap', 'scores points to three ints on the heap.', {frames: [m('?'), mk('@A')], heap: arr(['?', '?', '?'], {hot: true, label: '12 bytes'})});
scene('trace-3', 'Writing through the pointer', 'The first item is now 90. The pointer did not change.', {frames: [m('?'), mk('@A')], heap: arr([90, '?', '?'], {hot: true, label: '12 bytes'})});
scene('trace-4', 'makeScores returns', 'Its frame is gone. The array is still on the heap, and mine points to it.', {frames: [m('@A', true)], heap: arr([90, '?', '?'], {label: 'still here'})});
scene('trace-5', 'After delete[]', 'The array has been given back, but mine still holds the old address.', {frames: [m('@A', true)], heap: arr(['', '', ''], {freed: true, label: 'given back'})});

// ---- Bugs
scene('leak', 'A memory leak', 'The function has returned, so its pointer is gone. Nothing points to the heap array.', {frames: [{name: 'main', vars: []}, {name: 'leak (returned)', vars: [['p', '']], gone: true}], heap: [{id: 'A', y: 120, cells: [1, '?', '...'], label: 'nobody can delete this', lost: true}]});
scene('dangling', 'A dangling pointer into the stack', 'p in main points to x, in a frame that no longer exists.', {frames: [{name: 'main', vars: [['p', '@var:1.x']]}, {name: 'makeLocal (returned)', vars: [['x', '42?']], gone: true}]});
scene('twice', 'Two pointers to one freed block', 'p and q both hold the address of memory that has been given back.', {frames: [{name: 'main', vars: [['p', '@A'], ['q', '@A']]}], heap: [{id: 'A', y: 90, cells: [''], freed: true, label: 'given back'}]});

// ---- vector
const vec = (size, cap) => ({name: 'v, in main', vars: [['data', '@A'], ['size', size], ['capacity', cap]]});
scene('vector-1', 'A full vector', 'The vector object has a pointer, a size, 4, and a capacity, 4. Its four items are on the heap.', {frames: [vec(4, 4)], heap: [{id: 'A', y: 66, cells: [5, 8, 2, 9], cw: 42, label: 'full'}]});
scene('vector-2', 'The vector after it grows', 'The items were copied to a new block with room for eight. The old block was given back.', {frames: [{...vec(5, 8), hot: true}], heap: [{id: 'old', y: 66, cells: ['', '', '', ''], cw: 29, freed: true, label: 'given back'}, {id: 'A', y: 190, cells: [5, 8, 2, 9, 7, '', '', ''], cw: 29, hot: true, label: 'new block, room for 8'}]});

// ---------------------------------------------------------------- Memory map
{
  const x = 150, w = 260;
  let s = '';
  const part = (y, h, fill, name, sub, color = INK) => {
    s += box(x, y, w, h, fill) + text(x + w / 2, y + 29, name, 22, color) + text(x + w / 2, y + 52, sub, 16, color, 'middle', 400);
  };
  s += box(x, 8, w, 374, '#fff');
  part(8, 66, GOLD, 'Stack', 'local variables, parameters');
  part(178, 66, WINE, 'Heap', 'anything made with new', '#fff');
  part(244, 66, PALE, 'Static', 'globals, static variables');
  part(310, 72, PALE, 'Code', 'your compiled program');
  s += arrow('M280 80V112', GRAY) + arrow('M280 172V140', GRAY);
  s += text(312, 132, 'free', 18, GRAY, 'start', 400);
  s += text(138, 32, 'high', 18, GRAY, 'end') + text(138, 53, 'addresses', 18, GRAY, 'end');
  s += text(138, 352, 'low', 18, GRAY, 'end') + text(138, 373, 'addresses', 18, GRAY, 'end');
  save('layout', W, H, 'A program in memory', 'From high addresses to low: the stack, growing down; free space; the heap, growing up; static variables; and code.', s);
}

// ------------------------------------------------------------- Fragmentation
{
  const cw = 92, x0 = 32, used = [1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0];
  let s = text(x0, 28, 'Heap', 22, WINE, 'start');
  used.forEach((u, i) => { s += box(x0 + i * cw, 44, cw, 62, u ? WINE : '#fff', u ? INK : GRAY) + text(x0 + i * cw + cw / 2, 82, u ? 'used' : 'free', 19, u ? '#fff' : GRAY); });
  s += text(x0, 162, 'Request', 22, WINE, 'start');
  for (let i = 0; i < 4; i++) s += box(x0 + 110 + i * cw, 130, cw, 52, GOLD);
  s += text(x0 + 110 + 4 * cw + 24, 163, 'needs four in a row', 21, INK, 'start');
  if (used.filter(u => !u).length !== 6) throw Error('the text says six free blocks');
  save('fragments', 1168, 196, 'A fragmented heap', 'Six of twelve blocks are free, but never more than two in a row. A request for four blocks does not fit.', s);
}

// ------------------------------------------------ Together or scattered
{
  let s = text(20, 28, 'Array: the items are side by side', 21, WINE, 'start');
  [5, 8, 2, 9].forEach((v, i) => { s += box(20 + i * 76, 44, 76, 54, GOLD) + text(58 + i * 76, 79, v, 23); });
  s += text(20, 150, 'Linked list: each node was a separate new', 21, WINE, 'start');
  const at = [[330, 5], [900, 8], [80, 2], [640, 9]];
  at.forEach(([x, v]) => { s += box(x, 200, 64, 50) + box(x + 64, 200, 44, 50, '#fff') + text(x + 32, 233, v, 23); });
  const hop = (a, b, y) => arrow(`M${a + 86} 225V${y}H${b + 30}V${y > 225 ? 254 : 196}`);
  s += hop(330, 900, 176) + hop(900, 80, 290) + hop(80, 640, 272);
  s += text(640 + 86, 232, '×', 24, GRAY);
  save('scatter', 1168, 304, 'Array items and linked nodes in memory', 'Array items sit side by side. The nodes 5, 8, 2, and 9 are far apart, so following the links jumps around memory.', s);
}

// ----------------------------------------------------- Two meanings of "heap"
{
  let s = text(292, 28, 'Heap memory', 22, WINE) + text(876, 28, 'The heap data structure', 22, WINE);
  s += `<path d="M584 8V262" stroke="${LINE}" stroke-width="2"/>\n`;
  [[60, 60, 110], [220, 90, 70], [340, 56, 150], [100, 150, 160], [320, 160, 90], [450, 140, 80]].forEach(([x, y, w], i) => { s += box(x, y, w, 46, i % 2 ? PALE : GOLD); });
  const n = {2: [876, 72], 3: [776, 142], 5: [976, 142], 8: [716, 212], 6: [836, 212]};
  for (const [a, b] of [[2, 3], [2, 5], [3, 8], [3, 6]]) s += `<path d="M${n[a]}L${n[b]}" stroke="${GRAY}" stroke-width="2.5"/>\n`;
  for (const [k, [x, y]] of Object.entries(n)) s += `<circle cx="${x}" cy="${y}" r="25" fill="${k === '2' ? GOLD : PALE}" stroke="${INK}" stroke-width="2"/>` + text(x, y + 8, k, 23);
  save('two-heaps', 1168, 262, 'Two different things called a heap', 'On the left, blocks of memory in no order. On the right, a min-heap tree with 2 at the root.', s);
}
