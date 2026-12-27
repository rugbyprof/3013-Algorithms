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

const split = (name, title, desc, body, h = 390) => save(name, h, title, desc, body, 592);

// ---------------------------------------------------------------- Tables, built the way the C++ programs do it
const chain = (m, keys) => { const t = Array.from({length: m}, () => []); keys.forEach(k => t[k % m].push(k)); return t; };
const PROBES = {
  linear: (k, i, m) => (k + i) % m,
  quadratic: (k, i, m) => (k % m + i * i) % m,
  double: (k, i, m) => (k % m + i * (7 - k % 7)) % m,       // for 11 slots, 7 is the prime below 11
};
// Returns the table, and for each key the slots that were tried.
function probe(m, keys, kind = 'linear') {
  const t = Array(m).fill(null), tried = {};
  for (const k of keys) {
    tried[k] = [];
    for (let i = 0; ; i++) {
      const at = PROBES[kind](k, i, m);
      tried[k].push(at);
      if (t[at] === null) { t[at] = k; break; }
    }
  }
  return {t, tried};
}

// An up-and-down table with a list beside each slot.
function drawChain(t, x, y, {h = 38, hot = [], row = -1, ring = []} = {}) {
  let s = '';
  t.forEach((list, i) => {
    const top = y + i * h, mid = top + h / 2;
    s += text(x - 16, mid + 7, i, 18, GRAY, 'end', 400) + box(x, top, 50, h, i === row ? '#f2dbe2' : '#fff');
    let from = x + 25;
    if (list.length) s += `<circle cx="${from}" cy="${mid}" r="5" fill="${INK}"/>\n`;
    list.forEach((k, j) => {
      const nx = x + 92 + j * 112;
      s += arrow(`M${from} ${mid}H${nx - 2}`, ring.includes(k) ? WINE : GRAY)
        + box(nx, top + 4, 70, h - 8, hot.includes(k) ? GOLD : PALE) + text(nx + 35, mid + 7, k, 20);
      from = nx + 70;
    });
  });
  return s;
}
// A table on its side, with the slot numbers below. tried: draw hops between these slots.
function drawRow(t, x, y, {w = 104, h = 62, hot = [], tried = [], pink = [], marks = {}, size = 25} = {}) {
  let s = '';
  t.forEach((k, i) => {
    s += box(x + i * w, y, w, h, hot.includes(i) ? GOLD : pink.includes(i) ? '#f2dbe2' : k === null ? '#fff' : PALE)
      + (marks[i] ? text(x + (i + .5) * w, y + h / 2 + 7, marks[i], 18, WINE) : k === null ? '' : text(x + (i + .5) * w, y + h / 2 + 9, k, size))
      + text(x + (i + .5) * w, y + h + 25, i, 18, GRAY, 'middle', 400);
  });
  for (let i = 1; i < tried.length; i++) {
    const a = x + (tried[i - 1] + .5) * w, b = x + (tried[i] + .5) * w, up = Math.min(58, 26 + Math.abs(b - a) / 12);
    s += arrow(`M${a} ${y - 5}C${a} ${y - up} ${b} ${y - up} ${b} ${y - 6}`, WINE);
  }
  return s;
}
const FIVE = [12, 10, 13, 19, 28];

// ---------------------------------------------------------------- 1. Hash tables
save('idea', 300, 'From a key to a slot', 'The key 13 goes into the hash function, 13 mod 5, which gives 3. So 13 is stored in slot 3 of an array.',
  box(60, 110, 110, 62, GOLD) + text(115, 150, 13, 26) + text(115, 205, 'key', 20, GRAY)
  + arrow('M178 141H288', WINE) + `<rect x="296" y="96" width="210" height="90" rx="45" fill="${PALE}" stroke="${INK}" stroke-width="2"/>\n` + text(401, 150, '13 mod 5', 25) + text(401, 220, 'hash function', 20, GRAY)
  + arrow('M514 141C570 141 560 40 640 40H961V104', WINE) + text(800, 27, 'slot 3', 22, WINE)
  + drawRow([null, null, null, 13, null], 640, 110, {w: 92, hot: [3]}));
save('collide', 330, 'A collision', '11, 13, and 19 are in slots 1, 3, and 4. 18 mod 5 is 3 as well, and slot 3 is taken.',
  drawRow([null, 11, null, 13, 19], 330, 170, {w: 104, pink: [3]})
  + box(642, 30, 104, 56, GOLD) + text(694, 67, 18, 25) + arrow('M694 92V163', WINE) + left(764, 66, '18 mod 5 = 3', 23, WINE) + left(764, 98, 'but 13 is there', 21, GRAY));
FIVE.forEach((k, i) => split('chain-' + (i + 1), 'Inserting ' + k, `${k} mod 9 is ${k % 9}, so ${k} goes in the list at slot ${k % 9}.`,
  drawChain(chain(9, FIVE.slice(0, i + 1)), 90, 22, {hot: [k], row: k % 9})));
split('chain-find', 'Looking for 28', 'The search goes through 10 and 19 before it gets to 28.', drawChain(chain(9, FIVE), 90, 22, {hot: [28], row: 1, ring: [10, 19, 28]}));
save('grow', 470, 'Growing from 5 slots to 11', 'With 5 slots, 31 makes six keys. With 11 slots, almost every key is in a different place, and no slot has more than one.',
  drawChain(chain(5, [11, 13, 19, 18, 25, 31]), 90, 130, {hot: [31], h: 42}) + arrow('M500 235H640', WINE) + text(570, 212, 'hash them again', 19, WINE)
  + drawChain(chain(11, [11, 13, 25, 18, 19, 31]), 760, 20, {h: 39}));
{
  const pts = [], X = n => 90 + n * 16, Y = p => 330 - p * 290;
  let none = 1;
  for (let n = 1; n <= 60; n++) { pts.push([X(n), Y(1 - none)]); none *= (365 - n) / 365; }
  let s = '';
  for (const p of [0, .5, 1]) s += `<path d="M90 ${Y(p)}H1066" stroke="#d5dce6" stroke-width="2"/>\n` + text(76, Y(p) + 7, p * 100 + '%', 19, GRAY, 'end');
  for (const n of [0, 10, 20, 30, 40, 50, 60]) s += text(X(n), 360, n, 19, GRAY);
  s += `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${WINE}" stroke-width="5"/>\n`
    + `<circle cx="${X(23)}" cy="${pts[22][1]}" r="9" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>\n` + left(X(23) + 22, pts[22][1] + 24, '23 people: 51%', 23)
    + text(578, 388, 'number of people', 19, GRAY);
  save('birthday', 400, 'The chance that two people share a birthday', 'The chance passes one half at 23 people, and is above 99 percent at 60.', s);
}

// ---------------------------------------------------------------- 2. Open addressing
FIVE.forEach((k, i) => {
  const {t, tried} = probe(9, FIVE.slice(0, i + 1));
  save('lin-' + (i + 1), 220, 'Inserting ' + k, `${k} mod 9 is ${k % 9}. Slots tried: ${tried[k].join(', ')}.`, drawRow(t, 116, 90, {hot: [tried[k].at(-1)], tried: tried[k]}));
});
{
  const {t} = probe(9, FIVE);
  save('lin-miss', 220, 'Looking for 37', '37 mod 9 is 1. The search checks slots 1 to 5, then finds slot 6 empty.', drawRow(t, 116, 90, {tried: [1, 2, 3, 4, 5, 6], hot: [6], marks: {6: 'empty'}}));
  const u = [...t]; u[2] = null;
  save('rem', 440, 'Removing 19', 'Above, slot 2 is just emptied, so a search for 28 stops there. Below, slot 2 is marked as removed, so the search goes on to slot 5.',
    left(116, 34, 'Slot 2 emptied: the search for 28 stops too soon', 21, WINE) + drawRow(u, 116, 92, {tried: [1, 2], pink: [2], marks: {2: 'empty'}})
    + left(116, 262, 'Slot 2 marked "removed": the search goes on', 21, WINE) + drawRow(u, 116, 320, {tried: [1, 2, 3, 4, 5], hot: [5], marks: {2: 'removed'}}));
  save('cluster', 250, 'A cluster', 'Slots 1 to 5 are full. A new key that starts at any slot from 1 to 6 ends up in slot 6.',
    drawRow(t, 116, 80, {pink: [1, 2, 3, 4, 5], hot: [6], marks: {6: 'next'}}) + `<path d="M224 60V44H840V60" fill="none" stroke="${WINE}" stroke-width="3"/>\n` + text(532, 32, 'start anywhere here, and you end up in slot 6', 21, WINE));
}
{
  const keys = [15, 26, 37, 48], names = {linear: 'Linear: +1, +2, +3', quadratic: 'Quadratic: +1, +4, +9', double: 'Double: its own step'};
  let s = '';
  Object.keys(PROBES).forEach((kind, i) => {
    const {t, tried} = probe(11, keys, kind);
    s += left(20, 92 + i * 140, names[kind], 20) + drawRow(t, 270, 58 + i * 140, {w: 78, h: 52, hot: [tried[48].at(-1)], tried: tried[48], size: 22});
  });
  save('three', 420, 'Three ways to look for a slot', 'The keys 15, 26, 37, and 48 all start at slot 4. The hops for 48: linear 4, 5, 6, 7. Quadratic 4, 5, 8, 2. Double 4, 5.', s);
}
{
  // The measured dots are from examples/compare.cpp, for keys that aren't in the table.
  const X = a => 110 + a * 940, Y = c => 350 - c * 6.4, dots = {linear: [[.25, 1.4], [.5, 2.5], [.75, 8.76], [.9, 48.08]], double: [[.25, 1.37], [.5, 2.21], [.75, 4.69], [.9, 11.06], [.95, 21.25]]};
  const curve = f => { const p = []; for (let a = 0; a <= .96; a += .005) { if (f(a) > 51) break; p.push(`${X(a).toFixed(1)} ${Y(f(a)).toFixed(1)}`); } return 'M' + p.join('L'); };
  let s = '';
  for (const c of [0, 10, 20, 30, 40, 50]) s += `<path d="M110 ${Y(c)}H1050" stroke="#d5dce6" stroke-width="2"/>\n` + text(96, Y(c) + 7, c, 19, GRAY, 'end');
  for (const a of [0, .25, .5, .75, 1]) s += text(X(a), 380, a * 100 + '%', 19, GRAY);
  s += `<path d="${curve(a => (1 + 1 / (1 - a) ** 2) / 2)}" fill="none" stroke="${WINE}" stroke-width="5"/>\n<path d="${curve(a => 1 / (1 - a))}" fill="none" stroke="${INK}" stroke-width="5"/>\n`;
  for (const [a, c] of dots.linear) s += `<circle cx="${X(a)}" cy="${Y(c)}" r="7" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>\n`;
  for (const [a, c] of dots.double) s += `<circle cx="${X(a)}" cy="${Y(c)}" r="7" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>\n`;
  s += text(X(.79), Y(32), 'linear probing', 21, WINE, 'end') + text(X(.98), Y(5.5), 'double', 21, INK, 'start') + text(X(.98), Y(2), 'hashing', 21, INK, 'start') + left(110, 24, 'Slots checked when the key is not there', 20, GRAY) + text(580, 408, 'how full the table is', 19, GRAY);
  save('load', 420, 'Slots checked as a table fills up', 'For a key that is not there, linear probing checks 2.5 slots at 50 percent full, 9 at 75, and 48 at 90. Double hashing checks 2, 5, and 11.', s);
}

// ---------------------------------------------------------------- 3. Hash functions
{
  const keys = Array.from({length: 10}, (_, i) => 8 * (i + 1));
  const stacks = (m, y) => {
    const w = 60, t = chain(m, keys);
    return left(20, y + 8, m + ' slots', 23) + t.map((list, i) => {
      const x = 130 + i * w;
      return `<path d="M${x + 4} ${y + 20}H${x + w - 4}" stroke="${INK}" stroke-width="3"/>\n` + text(x + w / 2, y + 45, i, 17, GRAY, 'middle', 400)
        + list.map((k, j) => box(x + 5, y - 12 - j * 30, w - 10, 28, list.length > 1 ? GOLD : PALE) + text(x + w / 2, y + 8 - j * 30, k, 18)).join('');
    }).join('');
  };
  save('patterns', 340, 'Multiples of 8 in two tables', 'The keys 8 to 80, counting by 8. With 16 slots they all land in slots 0 and 8. With 17 slots, each one has its own slot.', stacks(16, 140) + stacks(17, 270));
}
{
  let s = left(40, 40, 'key', 20, GRAY) + left(180, 40, 'in binary', 20, GRAY) + left(790, 40, 'last 4 bits', 20, GRAY) + left(980, 40, 'slot', 20, GRAY);
  [24, 40, 56, 72].forEach((k, i) => {
    const y = 62 + i * 62, bits = k.toString(2).padStart(8, '0');
    s += left(40, y + 33, k, 25) + [...bits].map((b, j) => box(180 + j * 56, y, 56, 46, j > 3 ? GOLD : '#fff') + text(208 + j * 56, y + 32, b, 23, j > 3 ? INK : GRAY)).join('')
      + arrow(`M650 ${y + 23}H770`, WINE) + left(810, y + 32, bits.slice(4), 25) + left(990, y + 32, k % 16, 25, WINE);
  });
  save('bits', 320, 'With 16 slots, only the last 4 bits count', '24, 40, 56, and 72 are different numbers, but their last four bits are all 1000. So they all go in slot 8.', s);
}
{
  const bytes = s => [...s].map(c => c.charCodeAt(0));
  const poly = s => bytes(s).reduce((h, c) => (Math.imul(h, 31) + c) >>> 0, 0);
  const once = s => { let h = 0; for (const c of bytes(s)) { h = (h + c) >>> 0; h = (h + (h << 10)) >>> 0; h = (h ^ (h >>> 6)) >>> 0; } h = (h + (h << 3)) >>> 0; h = (h ^ (h >>> 11)) >>> 0; return (h + (h << 15)) >>> 0; };
  const row = (h, other, x, y) => [...h.toString(2).padStart(32, '0')].map((b, i) => {
    const on = b !== other.toString(2).padStart(32, '0')[i];
    return `<rect x="${x + i * 29}" y="${y}" width="29" height="38" fill="${on ? GOLD : '#fff'}" stroke="#b8c4d0" stroke-width="1.5"/>\n` + text(x + i * 29 + 14.5, y + 26, b, 18, on ? INK : GRAY);
  }).join('');
  const two = (f, name, y) => {
    const a = f('CAT'), b = f('CAR'), n = [...(a ^ b >>> 0 >>> 0 ? ((a ^ b) >>> 0).toString(2) : '')].filter(c => c === '1').length;
    return left(40, y, `${name}: ${n} bit${n === 1 ? '' : 's'} changed`, 22, WINE) + left(40, y + 46, 'CAT', 22) + row(a, b, 130, y + 20) + left(40, y + 94, 'CAR', 22) + row(b, a, 130, y + 68);
  };
  save('avalanche', 330, 'Changing one letter', 'CAT and CAR with two hash functions. With the polynomial only the last bits differ. With one-at-a-time, about half of the 32 bits do.',
    two(poly, 'Polynomial', 34) + two(once, 'One-at-a-time', 200));
  console.log(poly('CAT').toString(16), poly('CAR').toString(16), once('CAT').toString(16), once('CAR').toString(16));
}
