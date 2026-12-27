// Make Marp's HTML portable while leaving Markdown paths readable.
// Handles standard Markdown images stored inside this lecture folder.
import {readFileSync,
        realpathSync,
        writeFileSync} from 'node:fs';
import {extname,
        sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const dir = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const html = dir + sep + 'slides.html';
const types = {
    '.svg' : 'image/svg+xml',
    '.png' : 'image/png',
    '.jpg' : 'image/jpeg',
    '.jpeg' : 'image/jpeg',
    '.webp' : 'image/webp',
    '.gif' : 'image/gif',
    '.avif' : 'image/avif'
};
let count = 0;
const data = readFileSync(html, 'utf8').replace(/(<img\b[^>]*?\bsrc=")([^"]+)"/gi, (match, start, src) => {
    if (/^(data:|https?:|\/\/)/i.test(src))
        return match;
    const file = realpathSync(dir + sep + decodeURIComponent(src).replaceAll('&amp;', '&'));
    const type = types[extname(file).toLowerCase()];
    if (!file.startsWith(dir + sep) || !type)
        throw Error('Expected a local lecture image: ' + src);
    count++;
    return start + 'data:' + type + ';base64,' + readFileSync(file).toString('base64') + '"';
});
writeFileSync(html, data);
console.log('Embedded ' + count + ' image references in slides.html');
