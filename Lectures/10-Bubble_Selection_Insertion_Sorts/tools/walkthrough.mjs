// Draws the walkthrough figures: one SVG per pass, one row per comparison.
//
//   node tools/walkthrough.mjs
//
// The script runs each sort on INPUT and records what happens, so the figures
// always match the algorithms. If you change INPUT, the slide text, the README
// and the other figures need to change with it, and so may the number of passes.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const INPUT = [2, 5, 1, 4, 3];
const n = INPUT.length;
const images = fileURLToPath(new URL('../images/', import.meta.url));

const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6';
const WIDTH = 1168, CELL = 84, BOX = 48, LEFT = 170, TOP = 34, PITCH = 70;
const TEXT = LEFT + n * CELL + 60;
const center = i => LEFT + i * CELL + CELL / 2;

const looks = {
  plain:   {fill: PALE,  stroke: INK,  width: 1.5, text: INK},
  compare: {fill: GOLD,  stroke: WINE, width: 3,   text: INK},
  min:     {fill: WINE,  stroke: WINE, width: 3,   text: '#fff'},
  done:    {fill: INK,   stroke: INK,  width: 1.5, text: '#fff'},
};

// A row is {label, a, look(i), gap, tag: {index: text}, arrow: {from, to, both}, say, then}
function drawRow(row, r) {
  const y = TOP + r * PITCH;
  const mid = y + BOX / 2 + 8;
  let out = `<text x="0" y="${mid}" fill="${GRAY}" font-size="21">${row.label}</text>\n`;
  row.a.forEach((value, i) => {
    const x = LEFT + i * CELL;
    if (i === row.gap) {
      out += `<rect x="${x + 3}" y="${y}" width="${CELL - 6}" height="${BOX}" fill="#fff" stroke="${WINE}" stroke-width="2.5" stroke-dasharray="7 5"/>\n`;
      return;
    }
    const k = looks[row.look(i)];
    out += `<rect x="${x + 3}" y="${y}" width="${CELL - 6}" height="${BOX}" fill="${k.fill}" stroke="${k.stroke}" stroke-width="${k.width}"/>`;
    out += `<text x="${center(i)}" y="${mid + 1}" text-anchor="middle" font-size="27" font-weight="700" fill="${k.text}">${value}</text>\n`;
  });
  if (row.arrow) {
    const {from, to, both} = row.arrow;
    const y0 = y + BOX + 3;
    out += `<path d="M${center(from)} ${y0}C${center(from)} ${y0 + 17} ${center(to)} ${y0 + 17} ${center(to)} ${y0 + 1}" fill="none" stroke="${WINE}" stroke-width="3" marker-end="url(#a)"${both ? ' marker-start="url(#a)"' : ''}/>\n`;
  }
  out += `<text x="${TEXT}" y="${mid}" font-size="25" fill="${INK}"><tspan font-weight="700">${row.say}</tspan>`;
  out += row.then ? `<tspan dx="14" fill="${WINE}">${row.then}</tspan></text>\n` : '</text>\n';
  return out;
}

function save(name, title, rows) {
  const height = TOP + rows.length * PITCH;
  let body = '';
  for (let i = 0; i < n; i++) {
    body += `<text x="${center(i)}" y="20" text-anchor="middle" font-size="18" fill="${GRAY}">${i}</text>`;
  }
  body += `<text x="0" y="20" font-size="18" fill="${GRAY}">index</text>\n`;
  rows.forEach((row, r) => { body += drawRow(row, r); });
  const plain = s => s.replaceAll('&gt;', '>').replaceAll('&lt;', '<');
  const desc = rows.map(r => `${r.label}: [${r.a.map((v, i) => i === r.gap ? 'gap' : v).join(', ')}] ${plain(r.say)} ${plain(r.then || '')}`.trim())
    .join('; ').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  writeFileSync(images + name + '.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" role="img" aria-labelledby="t d">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<defs><marker id="a" markerWidth="9" markerHeight="8" refX="6" refY="3" orient="auto-start-reverse"><path d="M0 0L7 3L0 6Z" fill="${WINE}"/></marker></defs>
<rect width="${WIDTH}" height="${height}" fill="#fff"/>
<g font-family="Arial, Liberation Sans, sans-serif">
${body}</g></svg>
`);
}

const log = {};

// ---------------------------------------------------------------- Bubble Sort
{
  const a = [...INPUT];
  const total = log.bubble = {comparisons: 0, swaps: 0, states: []};
  for (let end = n, pass = 1; end > 1; --end, ++pass) {
    const rows = [];
    let swaps = 0;
    for (let j = 0; j + 1 < end; ++j) {
      const swap = a[j] > a[j + 1];
      rows.push({
        label: `j = ${j}`, a: [...a],
        look: i => i >= end ? 'done' : i === j || i === j + 1 ? 'compare' : 'plain',
        arrow: swap && {from: j, to: j + 1, both: true},
        say: `${a[j]} &gt; ${a[j + 1]}?`, then: swap ? 'Yes, swap' : 'No, leave them',
      });
      total.comparisons++;
      if (swap) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swaps++; }
    }
    total.swaps += swaps;
    total.states.push([...a]);
    const last = swaps === 0;
    rows.push({
      label: 'after', a: [...a], look: i => last || i >= end - 1 ? 'done' : 'plain',
      say: last ? 'No swaps, so stop' : `${a[end - 1]} is final`,
    });
    save(`bubble-walk-${pass}`, `Bubble Sort, pass ${pass}`, rows);
    if (last) break;
  }
  total.result = a;
}

// ------------------------------------------------------------- Selection Sort
{
  const a = [...INPUT];
  const total = log.selection = {comparisons: 0, swaps: 0, states: []};
  for (let i = 0; i + 1 < n; ++i) {
    const rows = [];
    let min = i;
    for (let j = i + 1; j < n; ++j) {
      const smaller = a[j] < a[min], m = min;
      rows.push({
        label: `j = ${j}`, a: [...a],
        look: k => k < i ? 'done' : k === m ? 'min' : k === j ? 'compare' : 'plain',
        say: `${a[j]} &lt; ${a[min]}?`,
        then: smaller ? `Yes, minIndex = ${j}` : `No, keep minIndex = ${m}`,
      });
      total.comparisons++;
      if (smaller) min = j;
    }
    const m = min, swap = m !== i;
    if (swap) {
      rows.push({
        label: 'swap', a: [...a], look: k => k < i ? 'done' : k === m ? 'min' : 'plain',
        arrow: {from: i, to: m, both: true},
        say: `Swap a[${i}] and a[${m}]`,
      });
      [a[i], a[m]] = [a[m], a[i]];
      total.swaps++;
    }
    total.states.push([...a]);
    const last = i + 2 === n;
    rows.push({
      label: 'after', a: [...a], look: k => last || k <= i ? 'done' : 'plain',
      say: (swap ? '' : 'No swap needed. ') + (last ? `${a[i]} and ${a[i + 1]} are final` : `${a[i]} is final`),
    });
    save(`selection-walk-${i + 1}`, `Selection Sort, pass ${i + 1}`, rows);
  }
  total.result = a;
}

// ------------------------------------------------------------- Insertion Sort
{
  const a = [...INPUT];
  const total = log.insertion = {comparisons: 0, shifts: 0, states: []};
  for (let i = 1; i < n; ++i) {
    const key = a[i];
    const rows = [{
      label: 'before', a: [...a], look: k => k < i ? 'done' : k === i ? 'compare' : 'plain',
      say: `key = ${key}`, then: 'Lift it out',
    }];
    let j = i;
    for (;;) {
      const gap = j;
      const row = {label: `j = ${j}`, a: [...a], gap,
        look: k => k === gap - 1 ? 'compare' : k <= i ? 'done' : 'plain'};
      rows.push(row);
      if (j === 0) { row.say = 'j is 0'; row.then = 'Nothing left to check, stop'; break; }
      total.comparisons++;
      row.say = `${a[j - 1]} &gt; ${key}?`;
      if (!(a[j - 1] > key)) { row.then = 'No, stop'; break; }
      row.then = `Yes, shift ${a[j - 1]} right`;
      row.arrow = {from: j - 1, to: j};
      a[j] = a[j - 1];
      total.shifts++;
      --j;
    }
    a[j] = key;
    total.states.push([...a]);
    rows.push({
      label: 'after', a: [...a], look: k => k <= i ? 'done' : 'plain',
      say: `a[${j}] = ${key}`,
    });
    save(`insertion-walk-${i}`, `Insertion Sort, inserting ${key}`, rows);
  }
  total.result = a;
}

for (const [name, t] of Object.entries(log)) {
  if (t.result.some((v, i) => i && t.result[i - 1] > v)) throw Error(name + ' did not sort');
  console.log(name, JSON.stringify(t));
}
