// Draws the PNG app icons with the game's own pencil. Needs Playwright and a server: npm start, then npm run icons [url]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/x.js')('playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.goto((process.argv[2] || 'http://localhost:8080/') + 'manifest.json');
for (const [name, size, pad] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['maskable-512', 512, 0.78], ['apple-180', 180, 0.95]]) {
  const url = await p.evaluate(async ([size, pad]) => {
    const g = await import('/src/gfx.js'); await import('/src/art.js');
    const S = 40; g.view.k = 512 / S * 1.7; g.clearArt();
    const cv = g.canvas(size, size), c = cv.getContext('2d'); c.scale(size / S, size / S);
    const pc = new g.Pencil(c, 5); c.fillStyle = '#3a3164'; c.fillRect(0, 0, S, S);
    pc.scribble(0, 0, S, S, '#5b4a9a', { gap: 1.5, w: 1.1, alpha: 0.5 }); pc.scribble(0, S * 0.55, S, S * 0.45, '#e8986e', { gap: 2, w: 1.2, alpha: 0.45, angle: -0.6 });
    for (let i = 0; i < 12; i++) pc.dot(pc.r() * S, pc.r() * S * 0.4, 0.35, '#fff3c8');
    pc.oval(32, 7.5, 3.6, 3.6, '#ffeeb0', { shade: 0.1 });
    const z = 1.72 * pad; g.put(c, 'crouton', S / 2 - 1, S * (pad < 0.9 ? 0.82 : 0.95), { arg: 'sit', sx: z, sy: z });
    return cv.toDataURL('image/png');
  }, [size, pad]);
  await writeFile(new URL(`../icons/${name}.png`, import.meta.url), Buffer.from(url.split(',')[1], 'base64'));
}
await b.close(); console.log('icons written');
