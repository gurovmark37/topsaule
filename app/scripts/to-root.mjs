// GitHub Pages serves the root of the main branch: copy the build there, replace the previous one.
import { cpSync, readdirSync, rmSync } from 'node:fs';
const dist = new URL('../dist/', import.meta.url), root = new URL('../../', import.meta.url);
rmSync(new URL('assets/', root), { recursive: true, force: true });
for (const f of readdirSync(dist)) cpSync(new URL(f, dist), new URL(f, root), { recursive: true });
console.log('copied to the repository root:', readdirSync(dist).join(', '));
