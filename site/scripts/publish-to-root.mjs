// GitHub Pages serves the root of `main`, so the build output is copied there and committed.
// Run `npm run release`, review `git status`, then commit and push.
import { cpSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(site, 'dist');
const repo = resolve(site, '..');

// Hashed files from earlier builds would pile up otherwise.
rmSync(resolve(repo, '_astro'), { recursive: true, force: true });
for (const name of readdirSync(dist)) {
  if (name === 'assets' || name === 'kit-preview.png') continue; // assets/ at the root is the source itself
  cpSync(resolve(dist, name), resolve(repo, name), { recursive: true });
}
// Without this, Pages runs Jekyll, which silently drops folders starting with "_".
writeFileSync(resolve(repo, '.nojekyll'), '');
console.log('copied build to repository root');
