// Draws every figure in this lecture.
//
//   npm run figures
//
// Gold is what's happening now. Dashed means memory that isn't ours.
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



const DW = 104, PW = 36, NH = 54, STEP = 200;
const dot = (x, y, c) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>\n`;
const node = (x, y, v, {hot = false, dim = false} = {}) =>
  box(x, y, DW, NH, hot ? GOLD : dim ? '#d5dce6' : PALE) + box(x + DW, y, PW, NH, '#fff') + text(x + DW / 2, y + 34, v, v.length > 8 ? 17 : 20);
const next = (x, y, to, c = GRAY) => dot(x + DW + PW / 2, y + NH / 2, c) + arrow(`M${x + DW + PW / 2} ${y + NH / 2}H${to - 4}`, c);
const end = (x, y) => text(x + DW + PW / 2, y + 34, '×', 24, GRAY);
const label = (x, y, s) => text(x, y - 38, s, 20, WINE) + arrow(`M${x} ${y - 32}V${y - 5}`, WINE);
// A row of nodes. opts: x, y, hot and dim (names), skip (leave out the link after this name)
function row(names, {x = (W - (names.length - 1) * STEP - DW - PW) / 2, y = 62, hot = [], dim = [], skip = null} = {}) {
  let s = '';
  const at = {};
  names.forEach((v, i) => {
    at[v] = x + i * STEP;
    s += node(at[v], y, v, {hot: hot.includes(v), dim: dim.includes(v)});
    if (i === names.length - 1) s += end(at[v], y);
    else if (v !== skip) s += next(at[v], y, at[v] + STEP);
  });
  return {s, at};
}

{ // insert Gerald
  const names = ['Abby', 'Chuck', 'Echo', 'Raphael'];
  names.forEach((v, i) => {
    const {s, at} = row(names, {hot: [v]});
    save(`insert-${i}`, 240, `Looking at ${v}`, `p points to ${v}. ${i ? 'prev points to ' + names[i - 1] : 'prev is null'}. Gerald is waiting.`,
      s + label(at[v] + 52, 62, 'p') + (i ? label(at[names[i - 1]] + 52, 62, 'prev') : '') + node(at.Echo + 100, 172, 'Gerald', {hot: true}) + end(at.Echo + 100, 172));
  });
  const {s, at} = row(names, {skip: 'Echo'}), gx = at.Echo + 100, px = at.Echo + DW + PW / 2;
  save('insert-4', 240, 'Gerald is in the list', 'Echo points to Gerald, and Gerald points to Raphael.',
    s + label(at.Echo + 52, 62, 'prev') + label(at.Raphael + 52, 62, 'p') + node(gx, 172, 'Gerald', {hot: true})
    + dot(px, 89, WINE) + arrow(`M${px} 89V168`, WINE)
    + dot(gx + DW + PW / 2, 199, WINE) + arrow(`M${gx + DW + PW / 2} 199H${at.Raphael + 82}V120`, WINE));
}
{ // a pointer to the pointer we might change
  const names = ['Abby', 'Chuck', 'Echo', 'Raphael'], x = 260;
  const base = (skip = null) => {
    const {s, at} = row(names, {x, skip});
    return {at, s: s + text(116, 97, 'head', 20, WINE, 'end') + box(128, 62, PW, NH, '#fff') + (skip === 'head' ? '' : dot(146, 89, GRAY) + arrow(`M146 89H${x - 4}`))};
  };
  const spots = [['head', 146], ['the link after Abby', x + DW + 18], ['the link after Chuck', x + STEP + DW + 18]];
  spots.forEach(([what, px], i) => {
    save(`link-${i}`, 240, `link points to ${what}`, `Abby, Chuck, Echo, Raphael. link points to ${what}, which points to ${names[i]}.`, base().s + label(px, 62, 'link'));
  });
  const {s, at} = base('Chuck'), px = spots[2][1], dx = at.Chuck + 100;
  save('link-3', 240, 'Donnie is in the list', 'The link after Chuck now points to Donnie, and Donnie points to Echo.',
    s + label(px, 62, 'link') + node(dx, 172, 'Donnie', {hot: true}) + dot(px, 89, WINE) + arrow(`M${px} 89V168`, WINE)
    + dot(dx + DW + 18, 199, WINE) + arrow(`M${dx + DW + 18} 199H${at.Echo + 82}V120`, WINE));
}
{ // equal names
  const {s} = row(['Abby', 'Chuck 32', 'Chuck 40', 'Echo'], {y: 14, hot: ['Chuck 40']});
  save('equal', 84, 'A second Chuck', 'Abby, Chuck 32, Chuck 40, Echo. The new Chuck goes after the old one.', s);
}
{ // look for Frank
  const names = ['Abby', 'Chuck', 'Echo', 'Gerald', 'Raphael'];
  for (let i = 0; i < 4; i++) {
    const {s, at} = row(names, {hot: [names[i]], dim: names.slice(0, i)});
    save(`find-${i}`, 128, `Looking at ${names[i]}`, `p points to ${names[i]}. We are looking for Frank.`, s + label(at[names[i]] + 52, 62, 'p'));
  }
}
{ // who is on both lists: the same steps as examples/common.cpp
  const A = ['Abby', 'Chuck', 'Echo', 'Gerald'], B = ['Chuck', 'Donnie', 'Gerald', 'Raphael'], both = [];
  let i = 0, j = 0, k = 0;
  const show = found => {
    const a = row(A, {x: 250, y: 50, hot: [A[i]], dim: A.slice(0, i)}), b = row(B, {x: 250, y: 172, hot: [B[j]], dim: B.slice(0, j)});
    save(`common-${k++}`, 282, 'Two lists, two pointers', `a is at ${A[i] ?? 'the end'}. b is at ${B[j] ?? 'the end'}. On both so far: ${both.join(', ') || 'nobody'}.`,
      text(210, 84, 'Monday', 21, WINE, 'end') + text(210, 206, 'Friday', 21, WINE, 'end') + a.s + b.s
      + (A[i] ? label(a.at[A[i]] + 52, 50, 'a') : '') + (B[j] ? label(b.at[B[j]] + 52, 172, 'b') : '')
      + text(250, 268, 'On both lists: ' + (both.join(', ') || '...'), 21, INK, 'start'));
  };
  show();
  while (i < A.length && j < B.length) {
    if (A[i] < B[j]) i++; else if (B[j] < A[i]) j++; else { both.push(A[i]); i++; j++; }
    show();
  }
  console.log('common pictures:', k, both);
}
{ // express lane
  const names = ['Abby', 'Chuck', 'Daphne', 'Donnie', 'Echo', 'Gerald', 'Marky', 'Raphael'], step = 144, w = 98;
  let s = '';
  const at = i => 32 + i * step;
  names.forEach((v, i) => {
    s += box(at(i), 130, w, 50, i === 5 ? GOLD : PALE) + text(at(i) + w / 2, 162, v, 20);
    if (i) s += arrow(`M${at(i - 1) + w} 155H${at(i) - 4}`, i === 5 ? WINE : GRAY);
  });
  [0, 2, 4, 6].forEach((i, k, all) => {
    s += box(at(i), 34, w, 50, PALE) + text(at(i) + w / 2, 66, names[i], 20) + arrow(`M${at(i) + w / 2} 84V126`, i === 4 ? WINE : GRAY);
    if (k) s += arrow(`M${at(all[k - 1]) + w} 59H${at(i) - 4}`, i <= 4 ? WINE : GRAY);
  });
  save('express', 192, 'An ordered list with an express lane', 'The top row holds every other name. To reach Gerald: Abby, Daphne, Echo on top, then down and across.', s);
}
{ // the bugs in main.cpp
  const {s, at} = row(['Abby 67', 'Abby 21', 'Chuck 32', 'Echo 19'], {x: 210, y: 46, hot: ['Abby 21'], skip: 'Abby 21'});
  const px = at['Abby 21'] + DW + 18;
  save('loop', 172, 'The list is now a circle', 'Abby 67 points to Abby 21, which points back to Abby 67. Nothing points to Chuck.',
    s + dot(px, 73, WINE) + arrow(`M${px} 73V132H${at['Abby 67'] + 52}V104`, WINE) + text(at['Chuck 32'], 158, 'nobody can reach these', 20, WINE, 'start') + text(110, 80, 'Head', 20, WINE, 'end') + arrow(`M120 73H206`, WINE));
  let t = '';
  ['Abby 67', 'Chuck 32', 'Donnie 17', 'Echo 19'].forEach((v, i) => {
    t += box(284 + i * 150, 14, 150, 60, i < 2 ? PALE : '#fff', i > 1) + text(359 + i * 150, 51, v, 21, i < 2 ? INK : WINE) + text(359 + i * 150, 98, i, 19, GRAY, 'middle', 400);
  });
  save('overflow', 140, 'Writing past the end of the array', 'The array has two slots, 0 and 1. Items 2 and 3 are written into memory after it.', t + text(284, 130, 'new Person[2]', 20, GRAY, 'start') + text(584, 130, 'not ours', 20, WINE, 'start'));
}
