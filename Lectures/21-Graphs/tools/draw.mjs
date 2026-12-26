// A tiny graph drawing library. figures.mjs uses it to draw every frame.
import {writeFileSync, mkdirSync, readdirSync, unlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const images = fileURLToPath(new URL('../images/', import.meta.url));
export const WINE = '#79032b', GOLD = '#ffc039', INK = '#182637', GRAY = '#455968', PALE = '#edf2f6', FADE = '#c3cdd5';
const WIDTH = 1168, HEIGHT = 400, R = 29;
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const text = (x, y, s, size = 24, fill = INK, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${esc(s)}</text>\n`;
export const list = s => !s ? [] : Array.isArray(s) ? s : s.split(' ').filter(Boolean);
export const must = (ok, why) => { if (!ok) throw Error('Check failed: ' + why); };

// An edge is written "A-B" (undirected) or "A>B" (directed).
// Add ":7" for a weight and "@40" to bend it.
export function parse(e) {
  const [, a, kind, b, w, bend] = e.match(/^(\w+)([->])(\w+)(?::(\d+))?(?:@(-?\d+))?$/);
  return {a, b, directed: kind === '>', w: w && +w, bend: +(bend ?? 0)};
}
const same = (e, s) => {
  const f = parse(s);
  return (e.a === f.a && e.b === f.b && (!f.bend || f.bend === e.bend)) || (!e.directed && e.a === f.b && e.b === f.a);
};
const has = (group, e) => list(group).some(s => same(e, s));

/* Draw one graph.
   nodes: {A: [x, y]}      edges: ['A-B', 'B>C']     labels: {A: 'Home'}
   hot / done / alt / dim: vertices in gold, wine, navy, or faded
   hotEdges / doneEdges / dimEdges / gone: the same for edges ("gone" is dashed)
   tags: {A: 'text under the vertex'}   token: vertex that gets a ring        */
export function graph({nodes, edges = [], labels = {}, tags = {}, token, ...s}) {
  const half = v => labels[v] ? Math.max(R, labels[v].length * 6.7 + 15) : R;
  const tall = v => labels[v] ? 24 : R;
  // distance from the center of v to its outline, in direction (dx, dy)
  const reach = (v, dx, dy) => labels[v]
    ? Math.min(half(v) / Math.max(1e-6, Math.abs(dx)), tall(v) / Math.max(1e-6, Math.abs(dy))) : R;
  let svg = '', top = '';
  for (const e of edges.map(parse)) {
    const [ax, ay] = nodes[e.a], [bx, by] = nodes[e.b];
    const hot = has(s.hotEdges, e), done = has(s.doneEdges, e), dim = has(s.dimEdges, e), gone = has(s.gone, e);
    const color = hot || done ? WINE : dim || gone ? FADE : GRAY;
    const line = (d, end = e.directed) => {
      if (hot) svg += `<path d="${d}" fill="none" stroke="${GOLD}" stroke-width="13" stroke-linecap="round"/>\n`;
      svg += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${hot || done ? 4 : 2.5}"${gone ? ' stroke-dasharray="7 8"' : ''}${end ? ` marker-end="url(#m${color.slice(1)})"` : ''}/>\n`;
    };
    if (e.a === e.b) { line(`M${ax - 18} ${ay - 24}C${ax - 62} ${ay - 98} ${ax + 62} ${ay - 98} ${ax + 18} ${ay - 24}`); continue; }
    const mx = (ax + bx) / 2, my = (ay + by) / 2, len = Math.hypot(bx - ax, by - ay);
    const cx = mx - (by - ay) / len * e.bend * 2, cy = my + (bx - ax) / len * e.bend * 2;
    const la = Math.hypot(cx - ax, cy - ay), lb = Math.hypot(cx - bx, cy - by);
    const ua = [(cx - ax) / la, (cy - ay) / la], ub = [(cx - bx) / lb, (cy - by) / lb];
    const ra = reach(e.a, ...ua), rb = reach(e.b, ...ub) + (e.directed ? token === e.b ? 18 : 7 : 0);
    line(`M${(ax + ua[0] * ra).toFixed(1)} ${(ay + ua[1] * ra).toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${(bx + ub[0] * rb).toFixed(1)} ${(by + ub[1] * rb).toFixed(1)}`);
    if (e.w !== undefined) {
      const x = (mx + cx) / 2, y = (my + cy) / 2;
      top += `<rect x="${x - 18}" y="${y - 16}" width="36" height="32" rx="6" fill="#fff"/>` + text(x, y + 8, e.w, 23, hot || done ? WINE : dim || gone ? '#8895a0' : INK);
    }
  }
  svg += top;
  for (const [v, [x, y]] of Object.entries(nodes)) {
    const is = g => list(s[g]).includes(v);
    const [fill, stroke, ink] = is('hot') ? [GOLD, WINE, INK] : is('done') ? [WINE, WINE, '#fff'] : is('alt') ? [INK, INK, '#fff']
      : is('dim') ? ['#fff', FADE, '#8895a0'] : [PALE, INK, INK];
    const w = half(v), h = tall(v), ring = token === v;
    const box = (g, f, c, sw) => labels[v]
      ? `<rect x="${x - w - g}" y="${y - h - g}" width="${2 * (w + g)}" height="${2 * (h + g)}" rx="${14 + g}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`
      : `<circle cx="${x}" cy="${y}" r="${R + g}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
    if (ring) svg += box(8, '#fff', GOLD, 5);
    svg += box(0, fill, stroke, is('hot') ? 4 : 2.5) + text(x, y + 8, labels[v] ?? v, labels[v] ? 21 : 25, ink);
    if (tags[v] !== undefined) svg += text(x, y + h + 25, tags[v], 20, WINE).replace('<text', '<text paint-order="stroke" stroke="#fff" stroke-width="7"');
  }
  return svg;
}

/* The notes on the right side of a frame. Each item is one of:
   ['label', 'value']   {label, chips: [...], hot: index}   {head: [...], rows: [[...]], hot: [row numbers]} */
export function panel(items, x = 760, y = 44) {
  let svg = '';
  const width = WIDTH - x - 6;
  for (const item of items) {
    if (item.head) {
      const cw = width / item.head.length;
      item.head.forEach((h, i) => svg += text(x + cw * (i + .5), y, h, 19, GRAY));
      item.rows.forEach((row, r) => {
        const top = y + 12 + r * 37, hot = list(item.hot).includes(r);
        svg += `<rect x="${x}" y="${top}" width="${width}" height="34" fill="${hot ? GOLD : r % 2 ? '#fff' : PALE}"/>`;
        row.forEach((c, i) => svg += text(x + cw * (i + .5), top + 25, c, 22));
      });
      y += 40 + item.rows.length * 37;
      continue;
    }
    const label = item.label ?? item[0];
    svg += text(x, y, label, 19, GRAY, 'start');
    if (item.chips) {
      let cx = x, cy = y + 12;
      item.chips.forEach((c, i) => {
        const w = Math.max(42, String(c).length * 11.5 + 18);
        if (cx + w > WIDTH - 4) { cx = x; cy += 46; }
        svg += `<rect x="${cx}" y="${cy}" width="${w}" height="40" rx="6" fill="${i === item.hot ? GOLD : PALE}" stroke="${INK}" stroke-width="1.5"/>` + text(cx + w / 2, cy + 28, c, 21);
        cx += w + 7;
      });
      if (!item.chips.length) svg += text(x, cy + 27, 'empty', 22, GRAY, 'start', 400);
      y = cy + 78;
    } else {
      const value = String(item[1]);
      svg += text(x, y + 33, value, Math.min(28, width / (value.length * .57)).toFixed(1), INK, 'start');
      y += 76;
    }
  }
  must(y <= HEIGHT + 50, `panel fits (${y})`);
  return svg;
}

export const animations = {};
const used = new Set();
// Save a list of frames as name-1.svg, name-2.svg, ... A frame is [svg, caption].
export function animate(name, title, frames) {
  mkdirSync(images, {recursive: true});
  animations[name] = frames.map(([body, caption], i) => {
    const file = frames.length > 1 ? `${name}-${i + 1}.svg` : `${name}.svg`;
    const plain = esc(caption.replaceAll('**', ''));
    const step = frames.length > 1 ? text(WIDTH - 4, 392, `${i + 1} / ${frames.length}`, 18, GRAY, 'end') : '';
    const markers = [WINE, GRAY, FADE].map(c => `<marker id="m${c.slice(1)}" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="16" refX="9" refY="8" orient="auto"><path d="M0 1L16 8L0 15Z" fill="${c}"/></marker>`).join('');
    writeFileSync(images + file,
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}${frames.length > 1 ? `, step ${i + 1} of ${frames.length}` : ''}</title><desc id="d">${plain}</desc>
<defs>${markers}</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="#fff"/>
<g font-family="Arial, Liberation Sans, sans-serif">
${body}${step}</g></svg>
`);
    used.add(file);
    return {file, title, caption};
  });
}
// Remove frames left over from an earlier version of an animation.
export function tidy() {
  for (const f of readdirSync(images)) if (/^[a-z]+(-[a-z]+)*(-\d+)?\.svg$/.test(f) && !used.has(f)) unlinkSync(images + f);
  console.log(`${Object.keys(animations).length} animations, ${used.size} figures`);
}
