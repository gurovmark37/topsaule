// Shoots the gradient and the chrome logo: node scripts/look-frames.mjs outDir silk|chrome width height frames [only one frame]
// needs `npx vite --port 4190`
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, name, w, h, n, one] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 600)));
await p.goto('http://127.0.0.1:4190/flight/looks.html'); await p.waitForFunction(() => window.look, null, { timeout: 20000 });
for (let i = 0; i < +n; i++) { if (one !== undefined && i !== +one) continue; const f = `${out}/${String(i).padStart(3, '0')}.png`; if (existsSync(f)) continue; writeFileSync(f, Buffer.from(await p.evaluate((a) => window.look(...a), [name, i / +n, +w, +h]), 'base64')); }
await b.close();
