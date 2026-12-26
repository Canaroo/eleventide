// Writes the offline file list and a content hash into sw.js.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root));
export const files = ['index.html', 'styles.css', 'manifest.json', ...['src', 'fonts', 'icons'].flatMap((d) => readdirSync(new URL(d, root)).filter((f) => !f.endsWith('.txt')).sort().map((f) => `${d}/${f}`))];
const h = createHash('sha256'); for (const f of files) h.update(f).update(read(f));
const sw = read('sw.js').toString();
export const stamped = sw.replace(/const VERSION = .*;/, `const VERSION = '${h.digest('hex').slice(0, 10)}';`).replace(/const FILES = \[[^\]]*\];/, `const FILES = ${JSON.stringify(['./', ...files])};`);
export const fresh = stamped === sw;
if (process.argv[1]?.endsWith('stamp.mjs')) { writeFileSync(new URL('sw.js', root), stamped); console.log(fresh ? 'sw.js already current' : 'sw.js stamped'); }
