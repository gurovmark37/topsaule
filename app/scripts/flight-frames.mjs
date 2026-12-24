// Shoots the flight frame by frame from flight/ (needs `npx vite --port 4190` running and Playwright).
// node scripts/flight-frames.mjs outDir scene width height frames dpr [from step fps]
// scene: story | finale (frames spread over 0…1), or a clip: hero | ala | mow | dawn (frames at fps)
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, scene, W, H, N, dpr, from = 0, step = 1, fps = 24] = process.argv.slice(2).map((v, i) => (i < 2 ? v : Number(v)));
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H } });
p.on('pageerror', (e) => console.log('pageerror', e.message));
await p.goto(`http://127.0.0.1:4190/flight/index.html?dpr=${dpr}`);
await p.waitForFunction(() => window.shoot, null, { timeout: 60000 });
for (let i = from; i < N; i += step) {
  const f = `${out}/${String(i).padStart(3, '0')}`; if (existsSync(f + '.json')) continue;
  const t = Date.now(), r = await p.evaluate(([s, q, w, h]) => window.shoot(s, q, w, h), [scene, /story|finale/.test(scene) ? i / (N - 1) : i / fps, W, H]);
  writeFileSync(f + '.png', Buffer.from(r.png, 'base64')); writeFileSync(f + '.json', scene === 'story' ? JSON.stringify(r.labels) : '0'); console.log(i, Date.now() - t, 'ms');
}
await b.close();
