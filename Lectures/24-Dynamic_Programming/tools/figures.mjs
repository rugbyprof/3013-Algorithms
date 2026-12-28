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

{ // the calls for fib(4)
  const draw = (name, title, desc, look) => {
    let s = '', n = 0;
    const seen = {};
    const visit = (k, x, y, spread, off) => {
      const again = k > 1 && seen[k], style = off ? 'off' : look(k, again);
      seen[k] = true;
      if (!off) n++;
      if (k > 1) for (const [m, dx] of [[k - 1, -spread], [k - 2, spread]]) {
        const gone = off || style === 'saved';
        s += arrow(`M${x} ${y + 50}L${x + dx} ${y + 88}`, GRAY, gone);
        visit(m, x + dx, y + 92, spread / 2, gone);
      }
      const fill = style === 'hot' || style === 'saved' ? GOLD : style === 'off' ? '#fff' : k > 1 ? PALE : '#fff';
      s += box(x - 56, y, 112, 50, fill, style === 'off') + text(x, y + 33, `fib(${k})`, 21, style === 'off' ? '#9aa8b5' : INK);
      if (style === 'saved') s += left(x + 66, y + 33, 'saved: 1', 20, WINE);
    };
    visit(4, 584, 4, 280, false);
    save(name, 336, title, desc, s);
    return n;
  };
  const all = 'fib(4) calls fib(3) and fib(2). fib(3) calls fib(2) and fib(1). Each fib(2) calls fib(1) and fib(0).';
  const a = draw('fib-0', 'Every call for fib(4)', all, () => '');
  draw('fib-1', 'fib(2) is worked out twice', all + ' fib(2) is there twice.', k => k === 2 ? 'hot' : '');
  const b = draw('fib-2', 'The second fib(2) is already saved', all + ' The second fib(2) finds a saved answer, so its two calls never happen.', (k, again) => again ? 'saved' : '');
  console.log('calls for fib(4):', a, 'and', b);
}
{ // a table for fib
  const f = [0, 1];
  for (let i = 2; i <= 8; i++) f.push(f[i - 1] + f[i - 2]);
  let s = left(40, 45, 'n', 22, GRAY) + left(40, 128, 'fib(n)', 22);
  f.forEach((v, i) => { const x = 160 + i * 106; s += text(x + 53, 45, i, 21, GRAY) + box(x, 84, 106, 66, i === 6 ? GOLD : i === 4 || i === 5 ? PINK : i < 6 ? PALE : '#fff') + (i <= 6 ? text(x + 53, 126, v, 25) : ''); });
  const c = i => 160 + i * 106 + 53;
  s += arrow(`M${c(4)} 154C${c(4)} 215 ${c(6) - 12} 215 ${c(6) - 12} 156`, WINE) + arrow(`M${c(5)} 154C${c(5)} 186 ${c(6) - 32} 186 ${c(6) - 32} 156`, WINE) + left(c(6) + 20, 200, '3 + 5 = 8', 23, WINE);
  save('fib-table', 220, 'Fill in the table from the left', 'fib(0) to fib(5) are 0, 1, 1, 2, 3, 5. fib(6) is 3 + 5 = 8.', s);
}
{ // the fewest coins
  const table = (coins, most) => {
    const best = [0], last = [null];
    for (let a = 1; a <= most; a++) {
      const tries = coins.filter(c => c <= a).map(c => [1 + best[a - c], c]), low = Math.min(...tries.map(t => t[0]));
      best.push(low); last.push(tries.filter(t => t[0] === low).at(-1)[1]);   // ties: the bigger coin
    }
    return {best, last};
  };
  const coins = [1, 5, 8], most = 10, {best, last} = table(coins, most), w = 90, x0 = 172, y = 188, c = a => x0 + a * w + w / 2;
  const draw = (name, title, upTo, now, {trace = []} = {}) => {
    let s = left(8, y - 18, 'amount', 21, GRAY) + left(8, y + 41, 'fewest coins', 21) + left(8, y + 103, 'last coin', 21);
    const from = now === null ? [] : coins.filter(k => k <= now).map(k => now - k);
    for (let a = 0; a <= most; a++) {
      const fill = a === now || trace.includes(a) ? GOLD : from.includes(a) ? PINK : a <= upTo ? PALE : '#fff';
      s += text(c(a), y - 18, a, 21, GRAY) + box(x0 + a * w, y, w, 62, fill) + box(x0 + a * w, y + 62, w, 62, trace.includes(a) && a ? GOLD : a <= upTo ? PALE : '#fff');
      if (a <= upTo) s += text(c(a), y + 41, best[a], 25) + text(c(a), y + 103, last[a] ?? '–', 23, a === now ? WINE : INK);
    }
    if (now !== null) from.forEach((a, i) => {
      const coin = now - a, lift = [38, 106, 154][i], tx = c(now) - 18 * (from.length - 1) / 2 + i * 18;
      s += arrow(`M${c(a)} ${y - 40}C${c(a)} ${y - 40 - lift} ${tx} ${y - 40 - lift} ${tx} ${y - 40}`, WINE);
      s += text((c(a) + tx) / 2, y - 47 - lift * .75, `${coin}¢`, 20, WINE);
    });
    if (now !== null) {
      const list = from.map(a => best[a]);
      s += text(584, y + 172, `1 + the smallest of ${list.length > 1 ? list.slice(0, -1).join(', ') + (list.length > 2 ? ',' : '') + ' and ' : ''}${list.at(-1)} = ${best[now]}`, 25, WINE);
    }
    trace.slice(0, -1).forEach((a, i) => { const b = trace[i + 1]; s += arrow(`M${c(a)} ${y + 130}C${c(a)} ${y + 195} ${c(b)} ${y + 195} ${c(b)} ${y + 130}`, WINE) + text((c(a) + c(b)) / 2, y + 205, `take a ${a - b}¢ coin`, 21, WINE); });
    save(name, y + 222, title, `Fewest coins for 0 to ${upTo} cents: ${best.slice(0, upTo + 1).join(', ')}. Last coins: ${last.slice(1, upTo + 1).join(', ')}.`, s);
  };
  draw('coins-0', 'Amounts under 5 can only use 1s', 4, 4);
  draw('coins-1', '5 cents', 5, 5);
  draw('coins-2', '8 cents', 8, 8);
  draw('coins-3', '9 cents', 9, 9);
  draw('coins-4', '10 cents', 10, 10);
  draw('coins-5', 'Which coins', 10, null, {trace: [10, 5, 0]});
  console.log('coins 1 5 8:', best.join(' '), '| last', last.slice(1).join(' '));
  const mine = table([1, 6, 10], 12);
  console.log('coins 1 6 10:', mine.best.join(' '), '| last', mine.last.slice(1).join(' '));
}
{ // the knapsack
  const items = [['watch', 1, 6], ['camera', 2, 10], ['laptop', 3, 12]], room = 5, best = [Array(room + 1).fill(0)];
  for (const [, p, d] of items) best.push(best.at(-1).map((v, w) => Math.max(v, p <= w ? d + best.at(-1)[w - p] : 0)));
  const w = 122, h = 70, x0 = 400, y0 = 46, cx = k => x0 + k * w + w / 2, cy = i => y0 + i * h + h / 2;
  const draw = (name, title, rows, {now = null, trace = [], partial = room} = {}) => {
    let s = left(10, 32, 'pounds of room', 20, GRAY);
    for (let k = 0; k <= room; k++) s += text(cx(k), 32, k, 21, GRAY);
    for (let i = 0; i <= items.length; i++) {
      s += left(10, cy(i) + 8, i ? `+ ${items[i - 1][0]} (${items[i - 1][1]} lb, $${items[i - 1][2]})` : 'nothing', 22, i <= rows ? INK : '#9aa8b5');
      for (let k = 0; k <= room; k++) {
        const known = i < rows || i === rows && k <= partial, [ni, nk] = now || [], p = now ? items[ni - 1][1] : 0;
        const source = now && i === ni - 1 && (k === nk || k === nk - p), hot = now && i === ni && k === nk || trace.some(([a, b]) => a === i && b === k);
        s += box(x0 + k * w, y0 + i * h, w, h, hot ? GOLD : source ? PINK : known ? PALE : '#fff') + (known ? text(cx(k), cy(i) + 9, best[i][k], 25) : '');
      }
    }
    if (now) {
      const [i, k] = now, [, p, d] = items[i - 1], up = best[i - 1][k], take = d + best[i - 1][k - p];
      s += arrow(`M${cx(k) + 26} ${cy(i - 1) + 16}V${cy(i) - 18}`, WINE) + arrow(`M${cx(k - p) + 20} ${cy(i - 1) + 14}L${cx(k) - 24} ${cy(i) - 8}`, WINE);
      s += left(10, y0 + 4 * h + 42, `Skip the ${items[i - 1][0]}: ${up}`, 24, up >= take ? WINE : INK) + left(400, y0 + 4 * h + 42, `Take it: ${d} + ${best[i - 1][k - p]} = ${take}`, 24, take > up ? WINE : INK);
    }
    trace.slice(0, -1).forEach(([a, b], t) => { const [c, d] = trace[t + 1]; s += b === d ? arrow(`M${cx(b)} ${cy(a) - 18}V${cy(c) + 20}`, WINE) : arrow(`M${cx(b) - 22} ${cy(a) - 12}L${cx(d) + 26} ${cy(c) + 12}`, WINE); });
    save(name, y0 + 4 * h + (now ? 62 : 8), title, 'Most dollars, by row: ' + best.slice(0, rows + 1).map((r, i) => (i ? '+ ' + items[i - 1][0] : 'nothing') + ' ' + r.slice(0, i === rows ? partial + 1 : undefined).join(' ')).join('. ') + '.', s);
  };
  draw('bag-0', 'Only the watch', 1);
  draw('bag-1', 'Add the camera, with 2 pounds of room', 2, {now: [2, 2], partial: 2});
  draw('bag-2', 'Add the camera, with 3 pounds of room', 2, {now: [2, 3], partial: 3});
  draw('bag-3', 'Add the laptop, with 3 pounds of room', 3, {now: [3, 3], partial: 3});
  draw('bag-4', 'Add the laptop, with 5 pounds of room', 3, {now: [3, 5]});
  draw('bag-5', 'Which items', 3, {trace: [[3, 5], [2, 2], [1, 0], [0, 0]]});
  console.log('bag:', best.map(r => r.join(' ')).join(' | '));
}
{ // the longest common subsequence
  const a = 'BREAD', b = 'BEARD', best = [Array(6).fill(0)];
  for (let i = 1; i <= 5; i++) { best.push([0]); for (let j = 1; j <= 5; j++) best[i].push(a[i - 1] === b[j - 1] ? 1 + best[i - 1][j - 1] : Math.max(best[i - 1][j], best[i][j - 1])); }
  const w = 84, h = 62, x0 = 100, y0 = 46, cx = j => x0 + (j - 1) * w + w / 2, cy = i => y0 + (i - 1) * h + h / 2;
  const draw = (name, title, upI, upJ, {now = null, trace = [], notes = []} = {}) => {
    let s = '';
    for (let j = 1; j <= 5; j++) s += text(cx(j), 34, b[j - 1], 24, now && now[1] === j || trace.some(t => t[1] === j && t[2]) ? WINE : INK);
    for (let i = 1; i <= 5; i++) {
      s += text(66, cy(i) + 8, a[i - 1], 24, now && now[0] === i || trace.some(t => t[0] === i && t[2]) ? WINE : INK);
      for (let j = 1; j <= 5; j++) {
        const known = i < upI || i === upI && j <= upJ, hot = now && now[0] === i && now[1] === j || trace.some(t => t[0] === i && t[1] === j && t[2]);
        const match = now && a[now[0] - 1] === b[now[1] - 1];
        const source = now && (match ? i === now[0] - 1 && j === now[1] - 1 : i === now[0] - 1 && j === now[1] || i === now[0] && j === now[1] - 1) || trace.some(t => t[0] === i && t[1] === j && !t[2]);
        s += box(x0 + (j - 1) * w, y0 + (i - 1) * h, w, h, hot ? GOLD : source ? PINK : known ? PALE : '#fff') + (known ? text(cx(j), cy(i) + 9, best[i][j], 25) : '');
      }
    }
    if (now) {
      const [i, j] = now;
      if (a[i - 1] === b[j - 1]) { if (i > 1 && j > 1) s += arrow(`M${cx(j - 1) + 14} ${cy(i - 1) + 12}L${cx(j) - 16} ${cy(i) - 12}`, WINE); }
      else s += (i > 1 ? arrow(`M${cx(j) + 20} ${cy(i - 1) + 10}V${cy(i) - 10}`, WINE) : '') + (j > 1 ? arrow(`M${cx(j - 1) + 16} ${cy(i) + 15}H${cx(j) - 14}`, WINE) : '');
    }
    trace.slice(0, -1).forEach(([i, j], t) => { const [c, d] = trace[t + 1]; s += d === j ? arrow(`M${cx(j)} ${cy(i) - 16}V${cy(c) + 18}`, WINE) : c === i ? arrow(`M${cx(j) - 16} ${cy(i)}H${cx(d) + 18}`, WINE) : arrow(`M${cx(j) - 16} ${cy(i) - 12}L${cx(d) + 16} ${cy(c) + 12}`, WINE); });
    notes.forEach((t, k) => { s += left(600, 110 + k * 52, t, 26, k ? INK : WINE); });
    save(name, y0 + 5 * h + 8, title, `Rows ${a}, columns ${b}. ` + best.slice(1, upI + 1).map((r, i) => a[i] + ': ' + r.slice(1, i + 1 === upI ? upJ + 1 : undefined).join(' ')).join('. ') + '.', s);
  };
  draw('lcs-0', 'The first row', 1, 5, {now: [1, 1], notes: ['B and B match.', '1 + the diagonal = 1 + 0 = 1', 'The rest of the row copies the 1.']});
  draw('lcs-1', 'E and E match', 3, 2, {now: [3, 2], notes: ['E and E match.', '1 + the diagonal = 1 + 1 = 2', 'So BRE and BE share 2 letters.']});
  draw('lcs-2', 'A and R do not match', 4, 4, {now: [4, 4], notes: ['A and R don’t match.', 'Above: 2. To the left: 3.', 'Copy the larger one: 3.']});
  draw('lcs-3', 'The last box', 5, 5, {now: [5, 5], notes: ['D and D match.', '1 + the diagonal = 1 + 3 = 4', 'That’s the answer: 4 letters.']});
  // the same walk as lcs.cpp: match, then up if it's at least as good, or else left
  const trace = []; let i = 5, j = 5, word = '';
  while (i && j) { const m = a[i - 1] === b[j - 1]; trace.push([i, j, m]); if (m) { word = a[i - 1] + word; i--; j--; } else if (best[i - 1][j] >= best[i][j - 1]) i--; else j--; }
  draw('lcs-4', 'Which letters', 5, 5, {trace, notes: ['Gold: a match. Keep the letter.', 'Pink: no match. Follow the copy.', 'From the end: D, A, E, B.', `Backward, that’s ${word}.`]});
  console.log('lcs:', best.slice(1).map(r => r.slice(1).join(' ')).join(' | '), word);
}
