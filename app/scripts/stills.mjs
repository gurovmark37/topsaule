// Takes the still pictures from the live scene: posters shown before WebGL starts, and the link preview.
// Needs `npx vite preview --port 4173` running and Playwright available.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all([['poster', 1600, 900], ['poster-tall', 780, 1688], ['og', 1200, 630]].map(async ([name, w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://127.0.0.1:4173/'); await p.waitForSelector('canvas[data-engine]', { timeout: 20000 });
  await p.addStyleTag({ content: name === 'og'
    ? 'nav,header .wrap>div:last-child,[data-ch] .appear{display:none!important} header .wrap{height:9.5rem} header svg{height:6rem!important} [data-ch] h1{font-size:84px!important}'
    : 'header,main{visibility:hidden!important} main *{visibility:hidden!important}' });
  await p.waitForFunction(() => getComputedStyle(document.querySelector('picture img')).opacity === '0', null, { timeout: 40000 }); await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/${name}.png` });
}));
await b.close();
