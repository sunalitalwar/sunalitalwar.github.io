// Single source of truth for media stays in ../assets. This copies what the site needs:
//  - everything in ../assets to public/assets (videos, posters, logos), served as-is
//  - the photos that go through Astro's image pipeline to src/assets/photos
import { cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assets = resolve(root, '../assets');
if (!existsSync(assets)) throw new Error(`Missing ${assets}`);

const pub = resolve(root, 'public/assets');
rmSync(pub, { recursive: true, force: true });
cpSync(assets, pub, { recursive: true, filter: (p) => !p.endsWith('.media-manifest.json') });

const photos = resolve(root, 'src/assets/photos');
mkdirSync(photos, { recursive: true });
for (const f of ['portrait.jpeg', 'store-visit.jpg']) cpSync(resolve(assets, f), resolve(photos, f));
console.log('assets synced');
