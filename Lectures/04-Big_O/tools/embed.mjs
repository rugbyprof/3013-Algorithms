// Put the images inside each deck's HTML, so one file can be shared by itself.
import {readdirSync,
        readFileSync,
        realpathSync,
        writeFileSync} from 'node:fs';
import {extname,
        resolve,
        sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const decks = root + sep + 'decks';
for (const name of readdirSync(decks).filter(f => f.endsWith('.html'))) {
    let count = 0;
    const html = readFileSync(decks + sep + name, 'utf8').replace(/(<img\b[^>]*?\bsrc=")([^"]+)"/gi, (match, start, src) => {
        if (/^(data:|https?:|\/\/)/i.test(src))
            return match;
        const file = realpathSync(resolve(decks, decodeURIComponent(src)));
        if (!file.startsWith(root + sep))
            throw Error('Expected an image from this lecture: ' + src);
        const type = {
            '.svg' : 'image/svg+xml',
            '.png' : 'image/png',
            '.jpg' : 'image/jpeg',
            '.jpeg' : 'image/jpeg',
            '.gif' : 'image/gif',
            '.webp' : 'image/webp',
        }[extname(file).toLowerCase()];
        if (!type)
            throw Error('Expected a supported image from this lecture: ' + src);
        count++;
        return `${start}data:${type};base64,${readFileSync(file).toString('base64')}"`;
    });
    writeFileSync(decks + sep + name, html);
    console.log(`${name}: embedded ${count} images`);
}

// Keep the static SVG for printing and for ordinary Marp previews.
// The browser version gets a self-contained iframe in the same space.
const source = readFileSync(root + sep + 'examples' + sep + 'explorer.html','utf8');
const hook = `<script>
(()=>{
 const host = document.querySelector('section.explorer img');
 if(!host)return;
 const frame=document.createElement('iframe');
 frame.title='Compare eight growth functions';
 frame.width=1160;frame.height=506;
 frame.style.cssText='width:1160px;height:506px;border:0;display:block;margin:0 auto;pointer-events:auto';
 frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('${Buffer.from(source).toString('base64')}'),c=>c.charCodeAt(0)));
 host.after(frame);
 const style=document.createElement('style');
 style.textContent='@media screen{section.explorer p:last-of-type,section.explorer img{display:none!important}} @media print{section.explorer iframe{display:none!important}}';
 document.head.appendChild(style);
 window.addEventListener('message',e=>{
  if(e.source!==frame.contentWindow)return;
  if(!['bo-next','bo-prev','bo-blur'].includes(e.data))return;
  frame.blur();window.focus();
  if(e.data!=='bo-blur') {
   const pg=Number(host.closest('section').id);
   location.hash=String(pg+(e.data==='bo-next'?1:-1));
  }
 });
})();
</script>`;
const deck = decks + sep + '1-big-o.html';
const page = readFileSync(deck, 'utf8');
if (!page.includes('</body>')) throw Error('Unexpected Marp template');
if (!page.includes("frame.title='Compare eight growth functions'"))
    writeFileSync(deck, page.replace('</body>', () => hook + '</body>'));
