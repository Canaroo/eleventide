// Writes the version number (from package.json) into src/version.js, then the offline file list and a content hash into sw.js.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root));
const line = `// Written by tools/stamp.mjs from package.json. Change it there.\nexport const VERSION = '${JSON.parse(read('package.json')).version}';\n`, mine = process.argv[1]?.endsWith('stamp.mjs'), at = new URL('src/version.js', root);
if (mine) writeFileSync(at, line);
export const current = read('src/version.js').toString() === line;
export const files = ['index.html', 'styles.css', 'manifest.json', ...['src', 'fonts', 'icons'].flatMap((d) => readdirSync(new URL(d, root)).filter((f) => !f.endsWith('.txt')).sort().map((f) => `${d}/${f}`))];
const h = createHash('sha256'); for (const f of files) h.update(f).update(read(f));
const sw = read('sw.js').toString();
export const stamped = sw.replace(/const VERSION = .*;/, `const VERSION = '${h.digest('hex').slice(0, 10)}';`).replace(/const FILES = \[[^\]]*\];/, `const FILES = ${JSON.stringify(['./', ...files])};`);
export const fresh = stamped === sw;
if (mine) { writeFileSync(new URL('sw.js', root), stamped); console.log(fresh ? 'sw.js already current' : 'sw.js stamped'); }
