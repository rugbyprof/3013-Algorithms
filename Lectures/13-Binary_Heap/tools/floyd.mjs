// Draws the Floyd build-heap example by running the algorithm.
//
//   npm run figures
//
// Change `start` to use other values (10 or fewer). The slide text has to match, so
// this also prints every step.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const images = fileURLToPath(new URL('../images/', import.meta.url));
const start = [9, 12, 6, 5, 10, 8, 3, 14, 11, 4];
const WINE = '#79032b', GOLD = '#ffc344', PINK = '#f0c9d4', HEAP = '#c5d8e6', LINE = '#7892a6', INK = '#16283a', GRAY = '#416078';

const text = (x, y, s, size, fill = INK) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${s}</text>`;
const n = start.length;

// Where node i goes in a tree that is 520 wide.
const place = i => { const level = Math.floor(Math.log2(i)), slots = 2 ** level; return [20 + 520 * (i - slots + .5) / slots, 66 + level * 72]; };

// h[1..n] is the heap. from: the parent being repaired now. gold: the value on its way down.
// kids: its children. swapped: the edge that was just used. White means not repaired yet.
function panel(dx, title, h, {from = n + 1, gold = 0, kids = [], swapped = 0} = {}) {
  const fill = i => i === gold ? GOLD : kids.includes(i) ? PINK : i >= from ? HEAP : '#fff';
  let s = `<g transform="translate(${dx} 0)">` + text(280, 26, title, 23, WINE);
  for (let i = 2; i <= n; i++) {
    const [x1, y1] = place(i >> 1), [x2, y2] = place(i), hot = i === swapped;
    s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${hot ? WINE : LINE}" stroke-width="${hot ? 7 : 3}"/>`;
  }
  for (let i = 1; i <= n; i++) {
    const [x, y] = place(i);
    s += `<circle cx="${x}" cy="${y}" r="25" fill="${fill(i)}" stroke="${LINE}" stroke-width="2"/>` + text(x, y + 9, h[i], 25);
    const cx = 30 + (i - 1) * 50;
    s += `<rect x="${cx}" y="332" width="50" height="44" fill="${fill(i)}" stroke="${LINE}" stroke-width="2"/>` + text(cx + 25, 362, h[i], 23) + text(cx + 25, 400, i, 18, GRAY);
  }
  return s + '</g>';
}
const save = (name, title, body) => writeFileSync(images + name + '.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="410" viewBox="0 0 1160 410" role="img" aria-labelledby="title"><title id="title">${title}</title><rect width="1160" height="410" fill="white"/><g font-family="Arial, Liberation Sans, sans-serif" text-anchor="middle" font-weight="700">${body}</g></svg>\n`);
const divider = `<path d="M580 18v386" stroke="#d3dce3" stroke-width="2"/>`;

const h = [0, ...start], last = n >> 1;
save('floyd-build', `Unsorted array ${start.join(', ')}, drawn as a tree. Indexes ${last + 1} to ${n} are leaves.`,
  panel(300, 'Not a heap yet', h, {from: last + 1}));

let frame = 0, swaps = 0;
for (let i = last; i >= 1; i--) {
  let at = i;
  while (2 * at <= n) {
    const kids = [2 * at, 2 * at + 1].filter(k => k <= n), child = kids.length > 1 && h[kids[1]] < h[kids[0]] ? kids[1] : kids[0];
    const before = [...h], value = h[at], swap = h[child] < value;
    const how = kids.map(k => h[k]).join(' and ');
    if (!swap && at !== i) { console.log(`       ${value} vs ${how}: stop`); break; }
    if (swap) { [h[at], h[child]] = [h[child], h[at]]; swaps++; }
    frame++;
    const after = swap ? `After: swapped with ${h[at]}` : 'After: no swap';
    save('floyd-' + frame, `i = ${i}. Compare ${value} with ${how}. ${swap ? `Swap it with ${h[at]}` : 'No swap'}. The array is now ${h.slice(1).join(', ')}.`,
      panel(0, `i = ${i}: compare ${value} with ${how}`, before, {from: at === i ? i + 1 : i, gold: at, kids}) + divider
      + panel(600, after, h, {from: i, gold: swap ? child : at, swapped: swap ? child : 0}));
    console.log(`floyd-${frame}: i=${i}, ${value} vs ${how}: ${swap ? 'swap with ' + h[at] : 'no swap'} -> ${h.slice(1).join(' ')}`);
    if (!swap) break;
    at = child;
  }
}
save('floyd-done', `The finished min-heap: ${h.slice(1).join(', ')}.`, panel(300, 'A min-heap', h, {from: 1}));
for (let i = 2; i <= n; i++) if (h[i] < h[i >> 1]) throw Error('Not a heap at ' + i);
console.log('swaps', swaps);
