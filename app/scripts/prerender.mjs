// Puts the finished Russian page into index.html, so search engines and slow phones get text at once.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const { render } = await import(new URL('../.ssr/entry-server.js', import.meta.url));
const file = new URL('../dist/index.html', import.meta.url);
const font = readdirSync(new URL('../dist/assets/', import.meta.url)).filter((f) => /roboto-flex-(latin|cyrillic)-wdth-normal.*woff2$/.test(f));
let html = readFileSync(file, 'utf8').replace('<!--app-->', render().replaceAll('"/assets/', '"./assets/'));
html = html.replace('</title>', `</title>\n${font.map((f) => `  <link rel="preload" as="font" type="font/woff2" href="./assets/${f}" crossorigin>`).join('\n')}`);
writeFileSync(file, html);
rmSync(new URL('../.ssr/', import.meta.url), { recursive: true });
console.log('prerendered', Math.round(html.length / 1024), 'KB');
