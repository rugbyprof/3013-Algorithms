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

// A row of stack frames, oldest at the left. The newest is gold.
const frames = (list, {w = 262, gap = 30, y = 44, hot = list.length - 1, slots = list.length} = {}) => {
  const x0 = (1168 - slots * w - (slots - 1) * gap) / 2;
  return list.map(([call, work, back], i) => {
    const x = x0 + i * (w + gap);
    return box(x, y, w, 88, i === hot ? GOLD : PALE) + text(x + w / 2, y + 34, call, 22) + text(x + w / 2, y + 68, work, 19, i === hot ? INK : GRAY, 'middle', 400)
      + (i ? arrow(`M${x - gap} ${y + 28}H${x - 3}`, back === undefined ? WINE : GRAY) : '')
      + (back === undefined ? '' : text(x + w / 2, y + 126, 'returns ' + back, 21, WINE) + (i ? arrow(`M${x} ${y + 62}H${x - gap + 3}`, WINE) : ''));
  }).join('');
};

{ // factorial(3): the same calls as examples/basics.cpp
  const call = n => `factorial(${n})`, waits = n => n ? `3210`[3 - n] + ` × factorial(${n - 1})` : 'base case';
  let k = 0;
  const show = (list, title) => save(`calls-${k++}`, 190, title, list.map(f => f[0] + ': ' + f[1] + (f[2] === undefined ? '' : ', returns ' + f[2])).join('. ') + '.', left(15, 26, 'oldest frame', 18, GRAY) + frames(list, {slots: 4}));
  for (let n = 3; n >= 0; n--) show([3, 2, 1, 0].filter(m => m >= n).map(m => [call(m), waits(m)]), `${call(n)} starts`);
  let got = 1;
  for (let n = 0; n <= 3; n++) {
    const before = got;
    got = n ? n * got : 1;
    show([3, 2, 1, 0].filter(m => m >= n).map(m => m === n ? [call(m), n ? `${n} × ${before}` : 'base case', got] : [call(m), waits(m)]), `${call(n)} returns ${got}`);
  }
}
{ // before the call, and after it
  let s = '';
  [1, 2, 3].forEach((v, i) => {
    const x = 300 + i * 230;
    s += box(x, 82, 110, 56) + text(x + 55, 118, v, 24) + text(x + 55, 36, `print ${v}`, 21, WINE) + text(x + 55, 200, `print ${v}`, 21, WINE);
    s += arrow(`M${x + 55} 48V78`, WINE) + arrow(`M${x + 55} 180V142`, WINE);
    if (i < 2) s += arrow(`M${x + 110} 98H${x + 226}`) + arrow(`M${x + 230} 122H${x + 114}`);
  });
  s += left(60, 36, 'Going in', 22) + left(60, 200, 'Coming back', 22) + left(930, 36, 'prints 1 2 3', 22) + left(930, 200, 'prints 3 2 1', 22);
  save('order', 216, 'Before the call or after it', 'Printing on the way in gives 1 2 3. Printing on the way back gives 3 2 1.', s);
}
{ // fast powers
  const e = [10, 5, 2, 1, 0], opt = {w: 200, gap: 34, slots: 5};
  const work = n => n === 0 ? 'base case' : n % 2 ? 'half × half × 2' : 'half × half';
  save('power-0', 190, 'Cut the exponent in half', '2 to the 10 asks for 2 to the 5, then 2, then 1, then 0.', frames(e.map(n => [`2^${n}`, work(n)]), opt));
  let v = 1;
  const val = {0: 1};
  [1, 2, 5, 10].forEach(n => { v = v * v * (n % 2 ? 2 : 1); val[n] = v; });
  save('power-1', 190, 'Build the answer on the way back', 'The answers come back: ' + [...e].reverse().map(n => val[n]).join(', ') + '.',
    frames(e.map((n, i) => [`2^${n}`, n ? `${val[e[i + 1]]} × ${val[e[i + 1]]}${n % 2 ? ' × 2' : ''}` : 'base case', val[n]]), {...opt, hot: 0}));
  console.log('2^10 =', val[10]);
}
{ // paths across a grid
  const ways = (d, r) => d === 0 || r === 0 ? 1 : ways(d - 1, r) + ways(d, r - 1), C = 116, ox = 122, oy = 21;
  const grid = (name, title, desc, f, hot, extra = '') => {
    let s = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      s += box(ox + c * C, oy + r * C, C, C, hot(r, c) ? GOLD : '#fff') + text(ox + c * C + C / 2, oy + r * C + C / 2 + 10, f(r, c), 30);
    save(name, 390, title, desc, s + extra, 592);
  };
  const m = i => i * C + C / 2;
  grid('grid-0', 'One way across', 'From S, one path goes right, down, right, down to E.', (r, c) => r + c === 0 ? 'S' : r + c === 4 ? 'E' : '', (r, c) => ['00', '01', '11', '12', '22'].includes('' + r + c),
    arrow(`M${ox + m(0) + 22} ${oy + m(0)}H${ox + m(1)}V${oy + m(1)}H${ox + m(2)}V${oy + m(2) - 24}`, WINE));
  grid('grid-1', 'How many ways from each square', 'Ways to reach the end from each square: 6 3 1, 3 2 1, 1 1 1.', (r, c) => ways(2 - r, 2 - c), (r, c) => r === 1 && c === 1);

  const tree = (name, title, desc, hot) => {
    let s = '', n = 0;
    const draw = (d, r, x, y, spread) => {
      n++;
      if (d && r) for (const [a, b, dx] of [[d - 1, r, -spread], [d, r - 1, spread]]) {
        s += arrow(`M${x} ${y + 44}L${x + dx} ${y + 78}`);
        draw(a, b, x + dx, y + 82, spread / 2);
      }
      s += box(x - 58, y, 116, 44, hot && d === 1 && r === 1 ? GOLD : d && r ? PALE : '#fff') + text(x, y + 29, d && r ? `paths(${d},${r})` : '1', 18);
    };
    draw(2, 2, 584, 4, 290);
    save(name, 306, title, desc, s);
    return n;
  };
  console.log('calls for 2 by 2:', tree('tree-0', 'Every call for paths(2,2)', 'paths(2,2) calls paths(1,2) and paths(2,1). Each of those calls paths(1,1).', false));
  tree('tree-1', 'The same question, asked twice', 'paths(1,1) appears twice in the tree.', true);
}
{ // folders
  const tree = {name: 'course', kids: [{name: 'notes', size: 4}, {name: 'images', kids: [{name: 'a', size: 10}, {name: 'b', size: 20}]}, {name: 'code', kids: [{name: 'main', size: 3}, {name: 'old', kids: [{name: 'v1', size: 5}]}]}]};
  const total = t => t.kids ? t.kids.reduce((a, k) => a + total(k), 0) : t.size;
  [[], ['images'], ['images', 'old', 'code'], ['images', 'old', 'code', 'course']].forEach((known, k) => {
    let s = '', row = 0;
    const draw = (t, depth) => {
      const y = 6 + row++ * 42, x = 30 + depth * 60, done = !t.kids || known.includes(t.name), fresh = t.kids && known.includes(t.name) && (k < 2 || !['images'].includes(t.name)) && (k < 3 || t.name === 'course');
      s += box(x, y, 150, 36, fresh ? GOLD : t.kids ? PALE : '#fff') + text(x + 75, y + 25, t.name + (t.kids ? '/' : ''), 19);
      s += text(500, y + 25, done ? total(t) : '?', 21, t.kids ? WINE : INK);
      (t.kids || []).forEach(c => draw(c, depth + 1));
    };
    draw(tree, 0);
    save(`folders-${k}`, 390, known.length ? `Sizes known: ${known.join(', ')}` : 'Only the files have sizes', `course holds notes 4, images (a 10, b 20), and code (main 3, old (v1 5)). ${known.map(n => n).join(', ') || 'No folder'} known.`, s, 592);
  });
  console.log('folder total:', total(tree));
}
{ // Towers of Hanoi
  const pegs = {A: [3, 2, 1], B: [], C: []}, px = {A: 234, B: 584, C: 934};
  let k = 0;
  const show = (title, moved) => {
    let s = `<path d="M60 178H1108" stroke="${INK}" stroke-width="5"/>\n`;
    for (const p in pegs) {
      s += `<path d="M${px[p]} 178V44" stroke="${GRAY}" stroke-width="8"/>\n` + text(px[p], 208, p, 22, WINE);
      pegs[p].forEach((d, i) => { const w = 70 + d * 60; s += box(px[p] - w / 2, 138 - i * 38, w, 36, d === moved ? GOLD : PALE) + text(px[p], 163 - i * 38, d, 20); });
    }
    save(`hanoi-${k++}`, 218, title, Object.entries(pegs).map(([p, d]) => `Peg ${p}: ${d.join(' ') || 'empty'}`).join('. ') + '.', s);
  };
  show('Three disks on peg A', 0);
  const move = (n, from, to, spare) => {
    if (!n) return;
    move(n - 1, from, spare, to);
    pegs[to].push(pegs[from].pop());
    show(`Disk ${n} from ${from} to ${to}`, n);
    move(n - 1, spare, to, from);
  };
  move(3, 'A', 'C', 'B');
  console.log('hanoi moves:', k - 1);
}
{ // paint bucket: the same picture as examples/shapes.cpp
  const pic = ['..#......', '..#.###..', '###.#.#..', '....#.#..', '.####.###', '.....#...'], C = 62, ox = 17, oy = 9, order = {}, path = [];
  let n = 0, k = 0, deepest = 0;
  const draw = title => {
    let s = '';
    pic.forEach((row, r) => [...row].forEach((ch, c) => {
      const key = r + ',' + c;
      s += `<rect x="${ox + c * C}" y="${oy + r * C}" width="${C}" height="${C}" fill="${ch === '#' ? INK : path.includes(key) ? GOLD : order[key] ? '#d5dce6' : '#fff'}" stroke="${GRAY}" stroke-width="1.5"/>\n`;
      if (order[key]) s += text(ox + c * C + C / 2, oy + r * C + C / 2 + 8, order[key], 22);
    }));
    save(`fill-${k++}`, 390, title, 'Numbers show the order the squares were painted. Gold squares have calls that have not returned.', s, 592);
  };
  const fill = (r, c) => {
    const key = r + ',' + c;
    if (!pic[r]?.[c] || pic[r][c] === '#' || order[key]) return;
    order[key] = ++n;
    path.push(key);
    deepest = Math.max(deepest, path.length);
    if (n === 4 || n === 13) draw(`After ${n} squares`);
    fill(r, c + 1); fill(r + 1, c); fill(r, c - 1); fill(r - 1, c);
    path.pop();
  };
  fill(0, 3);
  draw('Finished');
  console.log('painted', n, 'deepest', deepest);
}
