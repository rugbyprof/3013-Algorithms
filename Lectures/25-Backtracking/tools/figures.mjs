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

const left = (x, y, s, size = 21, fill = INK, weight = 700) => text(x, y, s, size, fill, 'start', weight);
const DONE = '#c5d2de', PINK = '#f2dbe2';

// A small queen, drawn so that it looks the same on every computer.
const queen = (cx, cy, k = 1, fill = INK) => {
  const p = [[-22, -10], [-13, 8], [-11, -17], [-4, 6], [0, -21], [4, 6], [11, -17], [13, 8], [22, -10], [16, 20], [-16, 20]];
  return `<path d="M${p.map(([x, y]) => `${cx + x * k} ${cy + y * k}`).join('L')}z" fill="${fill}"/>\n` + [[-22, -13], [-11, -20], [0, -24], [11, -20], [22, -13]].map(([x, y]) => `<circle cx="${cx + x * k}" cy="${cy + y * k}" r="${3.6 * k}" fill="${fill}"/>\n`).join('');
};
const line = (x1, y1, x2, y2, color = GRAY, dashed = false, width = 3) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${width}"${dashed ? ' stroke-dasharray="6 6"' : ''} fill="none"/>\n`;

{ // every subset of A, B, C
  const L = 'ABC', y = d => 6 + d * 92, x = (d, k) => 150 + (k + .5) * (1000 / 2 ** d);   // node k at depth d
  const name = (d, k) => [...L.slice(0, d)].filter((_, i) => !(k >> (d - 1 - i) & 1)).join('') || '{ }';
  const draw = (file, title, seen, path, back = []) => {
    let s = '';
    for (let d = 0; d < 3; d++) s += left(6, y(d) + 74, `${L[d]}: in or out?`, 20, GRAY);
    const has = (list, d, k) => list.some(p => p[0] === d && p[1] === k);
    for (let d = 1; d <= 3; d++) for (let k = 0; k < 2 ** d; k++) {
      const on = !seen || has(seen, d, k), hot = has(path, d, k), undo = has(back, d, k);
      s += line(x(d - 1, k >> 1), y(d - 1) + 44, x(d, k), y(d), hot ? WINE : on ? GRAY : '#d5dce6', undo, hot ? 6 : 3);
    }
    for (let d = 0; d <= 3; d++) for (let k = 0; k < 2 ** d; k++) {
      const on = !seen || has(seen, d, k), hot = path.length && path.at(-1)[0] === d && path.at(-1)[1] === k;
      s += box(x(d, k) - 42, y(d), 84, 44, hot ? GOLD : on ? (d === 3 ? '#fff' : PALE) : '#fff', !on) + (on ? text(x(d, k), y(d) + 30, name(d, k), 21) : '');
    }
    save(file, 334, title, 'Each level decides one letter. The eight sets at the bottom are ' + [...Array(8).keys()].map(k => name(3, k)).join(', ') + '.', s);
  };
  draw('subsets-0', 'Every subset of A, B, and C', null, []);
  const a = [[0, 0], [1, 0], [2, 0], [3, 0]];
  draw('subsets-1', 'Choose A, B, and C', a, a);
  draw('subsets-2', 'Undo C', [...a, [3, 1]], [[0, 0], [1, 0], [2, 0], [3, 1]]);
  draw('subsets-3', 'Undo B, then choose C', [...a, [3, 1], [2, 1], [3, 2]], [[0, 0], [1, 0], [2, 1], [3, 2]]);
}
{ // which numbers add up to 8?
  const nums = [6, 5, 3, 2], Y = d => 6 + d * 88;
  let calls = 0, all = 0, s = '';
  const count = (i, l) => (all++, l === 0 ? true : i === 4 ? false : count(i + 1, l - nums[i]) || count(i + 1, l));
  count(0, 8);
  const X = {'': 420, t: 240, s: 0, tt: 90, ts: 390, tst: 240, tss: 540, tsst: 430};
  const lost = {tt: 6, tst: 2};
  const go = (i, l, key) => {
    calls++;
    const x = X[key], y = Y(i), bad = l < 0, won = l === 0;
    let done = won, kids = '';
    if (!won && !bad && i < 4) for (const c of ['t', 's']) {
      const k = key + c;
      kids += line(x, y + 46, X[k], Y(i + 1), won ? WINE : GRAY) + text((x + X[k]) / 2 + (c === 't' ? -34 : 38), (y + 46 + Y(i + 1)) / 2 + 4, c === 't' ? `take ${nums[i]}` : 'skip', 18, WINE, c === 't' ? 'end' : 'start', 700);
      if (go(i + 1, c === 't' ? l - nums[i] : l, k)) { done = true; break; }
    }
    if (bad) kids += line(x, y + 46, x, y + 62, GRAY, true) + text(x, y + 82, `${lost[key]} calls we skip`, 18, GRAY);
    s += kids + box(x - 52, y, 104, 46, won ? GOLD : bad ? PINK : PALE) + text(x, y + 31, `${String(l).replace('-', '−')} left`, 20);
    return done;
  };
  go(0, 8, '');
  if (all - calls !== 8) throw Error('The skipped calls are wrong');
  s += left(720, 60, 'Which numbers add up to 8?', 24, WINE) + left(720, 100, '6, 5, 3, 2', 26);
  s += left(720, 170, 'Pink: below 0. Go back.', 22) + left(720, 210, 'Gold: 0 left. Done!', 22) + left(720, 280, '6 + 2 = 8', 28, WINE) + left(720, 330, `${calls} calls in place of ${all}`, 24);
  save('sum', 410, 'Stop early', 'Take 6, and 2 are left. Taking 5 or 3 goes below 0, so those stop. Taking 2 leaves 0.', s);
  console.log('sum to 8:', calls, 'and', all);
}
const hits = (picks, r, c) => picks.some((pc, pr) => pr < r && (pc === c || Math.abs(pc - c) === r - pr));
{ // what a queen attacks
  const C = 74, ox = 40, oy = 6, q = [2, 1];
  let s = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const me = r === q[0] && c === q[1], hit = r === q[0] || c === q[1] || Math.abs(r - q[0]) === Math.abs(c - q[1]);
    s += box(ox + c * C, oy + r * C, C, C, me ? GOLD : hit ? PINK : '#fff');
  }
  const m = i => i * C + C / 2;
  for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    let r = q[0], c = q[1];
    while (r + dr >= 0 && r + dr < 5 && c + dc >= 0 && c + dc < 5) r += dr, c += dc;
    if (r !== q[0] || c !== q[1]) s += arrow(`M${ox + m(q[1]) + dc * 30} ${oy + m(q[0]) + dr * 30}L${ox + m(c)} ${oy + m(r)}`, WINE);
  }
  save('attack', 384, 'What a queen attacks', 'A queen attacks everything in its row, its column, and both diagonals.', s + queen(ox + m(q[1]), oy + m(q[0]) + 2, 1.1), 450);
}
{ // four queens, and the tree of what we tried
  const steps = [], n = 4;
  const solve = picks => {
    if (picks.length === n) return true;
    for (let c = 0; c < n; c++) if (!hits(picks, picks.length, c)) { steps.push([...picks, c]); if (solve([...picks, c])) return true; }
    return false;
  };
  solve([]);
  const C = 88, ox = 60, oy = 34, m = i => i * C + C / 2, y = d => 14 + d * 86;
  const X = {'': 830, 0: 700, 1: 990, '02': 610, '03': 790, '031': 790, '13': 990, '130': 990, '1302': 990};
  steps.forEach((picks, k) => {
    if (k === 5 || k === 6) return;   // only one choice each, so the slides skip them
    let s = '';
    const next = picks.length, stuck = next < n && [...Array(n).keys()].every(c => hits(picks, next, c));
    for (let c = 0; c < n; c++) s += text(ox + m(c), 24, c, 19, GRAY);
    for (let r = 0; r < n; r++) {
      s += text(34, oy + m(r) + 7, r, 19, GRAY);
      for (let c = 0; c < n; c++) {
        const me = picks[r] === c, bad = r >= next && hits(picks, r, c);
        s += box(ox + c * C, oy + r * C, C, C, me ? (r === next - 1 ? GOLD : DONE) : bad ? PINK : '#fff');
        if (me) s += queen(ox + m(c), oy + m(r) + 3, 1.15);
        else if (bad && r === next) s += text(ox + m(c), oy + m(r) + 11, '×', 34, WINE);
      }
    }
    // the tree
    for (let d = 0; d < 4; d++) s += left(470, y(d + 1) + 28, `row ${d}`, 20, GRAY);
    const now = picks.join('');
    s += box(X[''] - 46, y(0), 92, 42, PALE) + text(X[''], y(0) + 28, 'start', 19);
    steps.slice(0, k + 1).forEach((p, j) => {
      const key = p.join(''), d = p.length, on = now.startsWith(key), dead = !on || key === now && stuck;
      s = line(X[key.slice(0, -1)], y(d - 1) + 42, X[key], y(d), on ? WINE : '#aab7c3', false, on ? 6 : 3) + s;
      s += box(X[key] - 46, y(d), 92, 42, key === now ? GOLD : on ? DONE : '#fff', !on) + text(X[key], y(d) + 28, `col ${p.at(-1)}`, 19, on ? INK : GRAY);
      if (dead && !Object.keys(X).some(o => o.length === key.length + 1 && o.startsWith(key))) s += text(X[key], y(d) + 74, 'stuck', 19, WINE);
    });
    save(`queens-${k}`, 406, next === n ? 'Four queens, and none attack' : stuck ? `Stuck: nothing fits in row ${next}` : `A queen in row ${next - 1}, column ${picks.at(-1)}`, `Queens are in columns ${picks.join(', ')}.` + (stuck ? ` Every square in row ${next} is attacked.` : ''), s);
    console.log(k, picks.join(' '), stuck ? 'stuck' : '');
  });
}
