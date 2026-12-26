// Make Marp's HTML portable while leaving Markdown paths readable.
// Handles standard Markdown images stored inside this lecture folder.
import {readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const dir = realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const html = dir+sep+'slides.html';
const types = {'.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.avif':'image/avif'};
let count=0;
const data = readFileSync(html,'utf8').replace(/(<img\b[^>]*?\bsrc=")([^"]+)"/gi,(match,start,src)=>{
 if(/^(data:|https?:|\/\/)/i.test(src))return match;
 const file=realpathSync(dir+sep+decodeURIComponent(src).replaceAll('&amp;','&'));
 const type=types[extname(file).toLowerCase()];
 if(!file.startsWith(dir+sep)||!type)throw Error('Expected a local lecture image: '+src);
 count++;
 return start+'data:'+type+';base64,'+readFileSync(file).toString('base64')+'"';
});
writeFileSync(html,data);
console.log('Embedded '+count+' image references in slides.html');
// Keep the static SVG for printing and for ordinary Marp previews.
// The browser version gets a self-contained iframe in the same space.
const source = readFileSync(dir+sep+'explorer.html','utf8');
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
if (!data.includes('</body>')) throw Error('Unexpected Marp template');
writeFileSync(html,data.replace('</body>',()=>hook+'</body>'));
