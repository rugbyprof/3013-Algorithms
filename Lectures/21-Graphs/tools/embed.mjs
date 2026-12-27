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
