// Turns handouts/hash-functions.md into a tagged PDF:  npm run handout
// Edit the .md, not the PDF. Needs Chrome, and either "npm ci" here or marp installed.
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, realpathSync, unlinkSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TITLE = 'Hash Functions', PAGE = join(HERE, 'handouts/hash-functions.md');
const need = createRequire(existsSync(join(HERE, 'node_modules/katex')) ? join(HERE, 'package.json')
  : realpathSync(execFileSync('which', ['marp'], {encoding: 'utf8'}).trim()));
const MarkdownIt = need('markdown-it'), katex = need('katex'), hljs = need('highlight.js'), puppeteer = need('puppeteer-core');
const {mathjax} = need('mathjax-full/js/mathjax.js'), {TeX} = need('mathjax-full/js/input/tex.js'), {SVG} = need('mathjax-full/js/output/svg.js');
const {liteAdaptor} = need('mathjax-full/js/adaptors/liteAdaptor.js'), {RegisterHTMLHandler} = need('mathjax-full/js/handlers/html.js');
const lite = liteAdaptor(); RegisterHTMLHandler(lite);
const mathDoc = mathjax.document('', {InputJax: new TeX(), OutputJax: new SVG({fontCache: 'none'})});

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// What a screen reader says for a formula.
const say = tex => tex.replace(/\\frac\{(.*)\}\{(.*?)\}/g, '($1) over $2').replace(/\\sqrt\{(.*?)\}/g, 'the square root of $1')
  .replace(/\\text\{(.*?)\}/g, '$1').replace(/\\lfloor \\cdot \\rfloor/g, 'the floor brackets')
  .replace(/\\lfloor/g, ' the floor of [').replace(/\\rfloor/g, ']').replace(/\\times/g, ' times ').replace(/\\approx/g, ' is about ')
  .replace(/\\phi/g, 'phi').replace(/\\dots/g, '...').replace(/\\?\s*\\?mod(?![a-z])\\?/g, ' mod ')
  .replace(/\^\{(.*?)\}|\^(\w)/g, (_, a, b) => ` to the power ${a ?? b} `).replace(/_\{(.*?)\}|_(\w)/g, (_, a, b) => ` sub ${a ?? b} `)
  .replace(/\\ /g, ' ').replace(/-/g, ' minus ').replace(/\s+/g, ' ').trim();

const md = new MarkdownIt({linkify: true, breaks: true,
  highlight: (code, lang) => lang ? hljs.highlight(code, {language: lang}).value : esc(code)});
md.linkify.set({fuzzyLink: false, fuzzyEmail: false});      // Repl.it is a name here, not a link
md.inline.ruler.before('escape', 'math', (state, silent) => {
  const m = /^\$([^$\n]+)\$/.exec(state.src.slice(state.pos));
  if (!m) return false;
  if (!silent) state.push('math', '', 0).content = m[1];
  state.pos += m[0].length;
  return true;
});
md.renderer.rules.math = (tokens, i) => {
  const tex = tokens[i].content.replace(/"([^"]*)"/g, '\\text{"$1"}');
  // Simple ones, such as (k), are ordinary text. The others are pictures, so they can have a description.
  if (!/[\\^_]/.test(tokens[i].content)) return katex.renderToString(tex, {output: 'html', strict: false, throwOnError: true}).replace(' aria-hidden="true"', '');
  const words = say(tex);
  if (/[\\{}_^]/.test(words)) throw Error(`say() doesn't know how to read ${tex}`);
  const svg = lite.innerHTML(mathDoc.convert(tex, {display: false})).replace(/ stroke="currentColor"/g, '');
  if (/data-mml-node="merror"/.test(svg)) throw Error(`can't draw ${tex}`);
  const em = name => (parseFloat(svg.match(new RegExp(name + '[=:]\\s*"?(-?[\\d.]+)ex'))[1]) * .465).toFixed(3) + 'em';
  return `<img class="math" alt="${esc(words)}" style="width:${em('width')};height:${em('height')};vertical-align:${/vertical-align/.test(svg) ? em('vertical-align') : 0}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`;
};

const css = `
@page { size: letter; margin: .8in .75in .75in; }
body { margin: 0; font: 10.5pt/1.5 Helvetica, Arial, sans-serif; color: #1f2328; -webkit-print-color-adjust: exact; }
h1, h2, h3, h4 { line-height: 1.25; break-after: avoid; }
h1 { font-size: 21pt; margin: 0 0 12pt; } h1:not(:first-child) { margin-top: 24pt; }
h2 { font-size: 15.5pt; margin: 18pt 0 7pt; } h3 { font-size: 12.5pt; margin: 14pt 0 5pt; } h4 { font-size: 10.5pt; margin: 12pt 0 4pt; }
p { margin: 0 0 8pt; orphans: 2; widows: 2; } p:has(+ pre), p:has(+ ul), p:has(+ ol) { break-after: avoid; }
ul, ol { margin: 0 0 8pt; padding-left: 22pt; } li { margin-bottom: 3pt; } li > ul, li > ol { margin-top: 3pt; }
a { color: #0a56a8; text-decoration: none; }
hr { border: 0; border-top: 1pt solid #b8bdc4; margin: 14pt 0; }
code { font: .9em Menlo, Consolas, monospace; background: #f0f1f3; padding: .5pt 2.5pt; border-radius: 2pt; }
pre { font: 8.8pt/1.42 Menlo, Consolas, monospace; background: #f8f8f8; border: .75pt solid #ccc; border-radius: 3pt; padding: 8pt 10pt; margin: 4pt 0 10pt; white-space: pre-wrap; break-inside: avoid; tab-size: 4; }
pre code { font: inherit; background: none; padding: 0; }
table { width: 100%; border-collapse: collapse; margin: 4pt 0 10pt; } tr { break-inside: avoid; }
th { border-bottom: 1.25pt solid #555; } td { border-bottom: .5pt solid #bbb; } th, td { text-align: left; padding: 4pt 7pt; }
.katex { font-size: 1.08em; }
.hljs-comment { color: #5f6368; } .hljs-keyword { color: #7a3e9d; } .hljs-title { color: #2a5a9c; } .hljs-string { color: #4b6300; }
.hljs-number, .hljs-built_in, .hljs-literal, .hljs-type, .hljs-params, .hljs-meta { color: #a34700; } .hljs-meta .hljs-string { color: #4b6300; }
`;
const katexCss = pathToFileURL(join(dirname(need.resolve('katex')), 'katex.min.css')).href;
const temp = join(HERE, 'handouts/.hash-functions.tmp.html'), bar = 'width:100%;margin:0 .75in;font:8pt Helvetica,Arial,sans-serif;color:#555;display:flex;justify-content:space-between';
writeFileSync(temp, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${TITLE}</title><link rel="stylesheet" href="${katexCss}"><style>${css}</style></head>
<body><h1>${TITLE}</h1>${md.render(readFileSync(PAGE, 'utf8'))}</body></html>`);
let browser;
try {
  browser = await puppeteer.launch({channel: 'chrome', headless: true});
  const tab = await browser.newPage();
  await tab.goto(pathToFileURL(temp).href, {waitUntil: 'load'});
  await tab.evaluate(() => document.fonts.ready.then(() => 0));
  const print = scale => tab.pdf({scale, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true, displayHeaderFooter: true,
    headerTemplate: `<div style="${bar}"><span>CMPS 3013 / Advanced Structures and Algorithms</span><span>${TITLE}</span></div>`,
    footerTemplate: `<div style="${bar};justify-content:flex-end"><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`});
  // Print it a little smaller when that saves a page, so the last few lines don't get a page alone.
  let best, fewest = Infinity;
  for (const scale of [1, .98, .96, .94, .92]) {
    const pdf = Buffer.from(await print(scale)), count = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
    if (count < fewest) [best, fewest] = [pdf, count];
  }
  writeFileSync(PAGE.replace(/md$/, 'pdf'), best);
  console.log(`handouts/hash-functions.pdf: ${fewest} pages`);
} finally {
  await browser?.close();
  unlinkSync(temp);
}
