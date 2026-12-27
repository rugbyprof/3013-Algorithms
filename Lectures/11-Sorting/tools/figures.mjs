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

const range = (a, b) => Array.from({length: Math.max(0, b - a)}, (_, i) => a + i);
const DATA = [4, 2, 1, 6, 8, 5, 3, 7];                      // the example from Merge_Sort.pptx

{ // merge sort: split all the way down, then merge back up
  const C = 54, H = 36, GAP = 22, rows = [];
  let level = [DATA];
  while (level.some(g => g.length)) {
    rows.push(level);
    if (level[0].length === 1) break;
    level = level.flatMap(g => [g.slice(0, g.length / 2), g.slice(g.length / 2)]);
  }
  const up = [];
  while (level.length > 1) {
    level = range(0, level.length / 2).map(i => [...level[2 * i], ...level[2 * i + 1]].sort((a, b) => a - b));
    up.push(level);
  }
  const draw = (name, shown, title) => {
    const all = [...rows, ...up.slice(0, shown)];
    let s = '';
    all.forEach((groups, r) => {
      const w = 8 * C + (groups.length - 1) * GAP;
      let x = (1168 - w) / 2;
      groups.forEach(g => { s += cells(x, 4 + r * 45, C, H, g, {hot: r === all.length - 1 ? range(0, g.length) : []}); x += g.length * C + GAP; });
    });
    s += left(40, 30, 'Split', 20, GRAY) + (shown ? left(40, 30 + 4 * 45, 'Merge', 20, WINE) : '');
    save(name, 322, title, all.map(r => r.map(g => g.join(' ')).join(' | ')).join('. ') + '.', s);
  };
  draw('merge-tree-0', 0, 'Split until every piece has one item');
  draw('merge-tree-1', 1, 'Merge into pairs');
  draw('merge-tree-2', 2, 'Merge into fours');
  draw('merge-tree-3', 3, 'Merge into one sorted array');
}
{ // the last merge, one comparison at a time
  const L = [1, 2, 4, 6], R = [3, 5, 7, 8], out = [], C = 72;
  let i = 0, j = 0, k = 0;
  const show = (what, hotOut) => save(`merge-${k++}`, 236, what, `Left: ${L.slice(i).join(' ') || 'finished'}. Right: ${R.slice(j).join(' ') || 'finished'}. Result: ${out.join(' ') || 'empty'}.`,
    left(150, 98, 'Left', 21, GRAY) + cells(210, 64, C, 52, L, {hot: i < 4 ? [i] : [], dim: range(0, i)}) + (i < 4 ? label(210 + i * C + C / 2, 64, 'i') : '')
    + left(570, 98, 'Right', 21, GRAY) + cells(640, 64, C, 52, R, {hot: j < 4 ? [j] : [], dim: range(0, j)}) + (j < 4 ? label(640 + j * C + C / 2, 64, 'j') : '')
    + left(120, 204, 'Result', 21, GRAY) + cells(210, 170, C, 52, [...out, ...Array(8 - out.length).fill(null)], {hot: hotOut}) + left(830, 204, what, 22, WINE));
  show('compare 1 and 3', []);
  let comparisons = 0;
  while (i < 4 && j < 4) {
    comparisons++;
    out.push(R[j] < L[i] ? R[j++] : L[i++]);
    show(i < 4 && j < 4 ? `compare ${L[i]} and ${R[j]}` : 'left is finished', [out.length - 1]);
  }
  const from = out.length;
  while (j < 4) out.push(R[j++]);
  show('copy the rest', range(from, 8));
  console.log('merge:', out.join(' '), 'comparisons', comparisons);
}
{ // n work on each of log n levels
  let s = '';
  ['n', 'n/2', 'n/4', '1'].forEach((name, r) => {
    const y = 8 + r * 62 + (r === 3 ? 34 : 0), pieces = [1, 2, 4, 16][r], w = 700 / pieces;
    for (let p = 0; p < pieces; p++) s += box(120 + p * w, y, w - 4, 44, PALE) + (r < 3 ? text(120 + p * w + w / 2, y + 30, name, 20) : '');
    s += left(850, y + 30, r < 3 ? 'n items in all' : 'n pieces of 1', 20, GRAY);
  });
  s += text(470, 210, '. . .', 24, GRAY) + arrow('M80 20V262', WINE) + arrow('M80 262V12', WINE) + text(40, 145, 'log n', 20, WINE);
  save('levels', 282, 'Every level handles n items', 'One piece of n, two of n/2, four of n/4, down to n pieces of 1. There are about log n levels.', s);
}
{ // the partition from Quick_Sort.ppt: the pivot trades places
  const a = [5, 2, 8, 1, 9, 3, 7, 4], C = 92, x = 216;
  let lo = 0, hi = 7, at = 0, k = 0, compares = 0;
  const show = (what, done) => save(`partition-${k++}`, 178, what, `${a.join(' ')}. The pivot, 5, is at index ${at}. ${done ? 'Everything to its left is smaller, and everything to its right is larger.' : `Still to check: indexes ${lo} to ${hi}.`}`,
    a.map((v, i) => box(x + i * C, 62, C, 58, i === at ? GOLD : done || i < lo || i > hi ? '#d5dce6' : PALE) + text(x + i * C + C / 2, 100, v, 25) + text(x + i * C + C / 2, 144, i, 18, GRAY, 'middle', 400)).join('')
    + (done ? label(x + at * C + C / 2, 62, 'pivot') : label(x + lo * C + C / 2, 62, 'lo') + label(x + hi * C + C / 2, 62, 'hi')) + left(x, 172, what, 21, WINE));
  show('The pivot is 5, at lo. Look from hi for something smaller.');
  while (lo < hi) {
    while (lo < hi && (compares++, a[lo] < a[hi])) hi--;
    if (lo < hi) { const v = a[hi]; [a[lo], a[hi]] = [a[hi], a[lo]]; lo++; at = hi; show(`${v} is smaller than 5, so they trade. Now look from lo for something larger.`); }
    while (lo < hi && (compares++, a[lo] < a[hi])) lo++;
    if (lo < hi) { const v = a[lo]; [a[lo], a[hi]] = [a[hi], a[lo]]; hi--; at = lo; if (lo < hi) show(`${v} is larger than 5, so they trade. Now look from hi for something smaller.`); }
  }
  at = lo;
  show('lo and hi meet, and 5 is where it belongs.', true);
  console.log('partition:', a.join(' '), 'pivot at', at, 'comparisons', compares, 'pictures', k);

  // the whole sort, level by level, with the first item as the pivot
  const part = b => { b = [...b]; let l = 0, h = b.length - 1; while (l < h) { while (l < h && b[l] < b[h]) h--; if (l < h) { [b[l], b[h]] = [b[h], b[l]]; l++; } while (l < h && b[l] < b[h]) l++; if (l < h) { [b[l], b[h]] = [b[h], b[l]]; h--; } } return [b, l]; };
  const levels = (name, input, title, w, note) => {
    let s = '', groups = [[0, input]], r = 0;
    const x0 = (1168 - input.length * w) / 2, done = [];
    while (groups.length) {
      const nextGroups = [], y = 6 + r * 46;
      done.forEach(([i, v]) => { s += text(x0 + i * w + w / 2, y + 27, v, 20, GRAY); });
      groups.forEach(([i, g]) => {
        const [b, p] = part(g);
        s += cells(x0 + i * w + 2, y, (w * g.length - 4) / g.length, 38, b, {hot: [p]});
        done.push([i + p, b[p]]);
        if (p) nextGroups.push([i, b.slice(0, p)]);
        if (p < b.length - 1) nextGroups.push([i + p + 1, b.slice(p + 1)]);
      });
      groups = nextGroups;
      r++;
    }
    save(name, 12 + r * 46, title, note, s);
    console.log(name, 'levels', r);
  };
  levels('quick-tree', [5, 2, 8, 1, 9, 3, 7, 4], 'Quicksort, level by level', 92, 'Each row shows the pieces after they are partitioned. The gold pivots are finished.');
  levels('quick-bad', [1, 2, 3, 4, 5, 6, 7], 'Quicksort on sorted input', 92, 'Every pivot is the smallest item left, so each row is only one item shorter.');
}
{ // the decision tree for three items
  let s = '';
  const q = (x, y, t) => box(x - 62, y, 124, 42, PALE) + text(x, y + 28, t, 20), leaf = (x, y, t) => box(x - 58, y, 116, 40, GOLD) + text(x, y + 27, t, 19);
  const line = (x1, y1, x2, y2, t) => arrow(`M${x1} ${y1}L${x2} ${y2 - 3}`) + text((x1 + x2) / 2 + (x2 < x1 ? -24 : 24), (y1 + y2) / 2 + 2, t, 17, WINE);
  s += line(584, 46, 330, 92, 'yes') + line(584, 46, 838, 92, 'no');
  s += line(330, 134, 170, 180, 'yes') + line(330, 134, 450, 180, 'no') + line(450, 222, 370, 268, 'yes') + line(450, 222, 530, 268, 'no');
  s += line(838, 134, 700, 180, 'yes') + line(838, 134, 976, 180, 'no') + line(976, 222, 896, 268, 'yes') + line(976, 222, 1056, 268, 'no');
  s += q(584, 4, 'a &lt; b ?') + q(330, 92, 'b &lt; c ?') + q(838, 92, 'a &lt; c ?') + q(450, 180, 'a &lt; c ?') + q(976, 180, 'b &lt; c ?');
  s += leaf(170, 180, 'a b c') + leaf(370, 268, 'a c b') + leaf(530, 268, 'c a b') + leaf(700, 180, 'b a c') + leaf(896, 268, 'b c a') + leaf(1056, 268, 'c b a');
  save('decision', 314, 'Every way to sort three items', 'Asking whether a is less than b, then one or two more questions like it, leads to six different orders. The longest path has three questions.', s);
}
{ // counting sort: the same steps as countingSort in examples/sorts.hpp
  const a = [4, 1, 3, 4, 0, 3, 1, 3], K = 5, C = 72, x = 250, out = Array(8).fill(null);
  let k = 0;
  const show = (what, row, vals, hotIn, hotRow, hotOut) => save(`count-${k++}`, 278, what, `Input: ${a.join(' ')}. ${row}: ${vals.join(' ')}. Output: ${out.map(v => v ?? 'empty').join(' ')}.`,
    left(60, 42, 'Input', 21, GRAY) + cells(x, 8, C, 50, a, {hot: hotIn < 0 ? [] : [hotIn], dim: hotIn < 0 ? [] : range(0, hotIn)})
    + left(60, 132, row, 21, GRAY) + cells(x, 98, C, 50, vals, {hot: hotRow, index: true})
    + left(60, 242, 'Output', 21, GRAY) + cells(x, 208, C, 50, out, {hot: hotOut}) + left(660, 132, what, 22, WINE));
  const count = Array(K).fill(0);
  a.forEach(v => count[v]++);
  show('How many of each value?', 'How many', count, -1, range(0, K), []);
  const next = count.map((_, v) => count.slice(0, v).reduce((p, q) => p + q, 0));
  show('How many are smaller?', 'Goes next at', next, -1, range(0, K), []);
  a.forEach((v, i) => {
    const slot = next[v];
    out[slot] = v;
    next[v]++;
    if (i < 4 || i === 7) show(`${v} goes in slot ${slot}`, 'Goes next at', next, i, [v], [slot]);
  });
  console.log('counting:', out.join(' '));
}
{ // radix sort
  let a = [437, 52, 318, 254, 417, 58, 312, 234];
  const C = 104, x = 220, pad = v => String(v).padStart(3, '0'), rows = [a], names = ['Start', 'Ones', 'Tens', 'Hundreds'];
  for (const d of [2, 1, 0]) rows.push(a = [...a].sort((p, q) => pad(p)[d] - pad(q)[d]));
  range(0, 4).forEach(shown => {
    let s = '';
    rows.slice(0, shown + 1).forEach((r, n) => {
      s += left(60, 38 + n * 68, names[n], 21, n === shown ? WINE : GRAY);
      r.forEach((v, i) => {
        s += box(x + i * C, 6 + n * 68, C, 50, '#fff');
        [...pad(v)].forEach((ch, d) => { const hot = n && d === 3 - n; s += (hot ? `<rect x="${x + i * C + 22 + d * 20}" y="${13 + n * 68}" width="20" height="36" fill="${n === shown ? GOLD : '#d5dce6'}"/>\n` : '') + text(x + i * C + 32 + d * 20, 40 + n * 68, ch, 24, INK); });
      });
    });
    save(`radix-${shown}`, 270, shown ? `Sorted by the ${names[shown].toLowerCase()} digit` : 'Eight numbers', rows.slice(0, shown + 1).map((r, n) => names[n] + ': ' + r.map(pad).join(' ')).join('. ') + '.', s);
  });
  console.log('radix:', a.join(' '));
}
{ // bucket sort
  const a = [.42, .81, .13, .47, .95, .18, .64, .33], n = 8;
  let s = '';
  range(0, n).forEach(b => {
    const x = 84 + b * 126, inside = a.filter(v => Math.floor(v * n) === b).sort();
    s += box(x, 6, 114, 40, PALE) + text(x + 57, 33, `${(b / n).toFixed(2)}+`, 18, GRAY) + inside.map((v, i) => box(x + 12, 56 + i * 48, 90, 42, GOLD) + text(x + 57, 84 + i * 48, v.toFixed(2), 21)).join('');
  });
  save('buckets', 162, 'Eight numbers in eight buckets', 'Each number between 0 and 1 goes in the bucket for its range. Most buckets hold one or two.', s);
}
