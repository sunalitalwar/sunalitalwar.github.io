// Renders /media-kit/print/ from dist to dist/Sunali-Talwar-Media-Kit.pdf with headless Chrome.
// Set CHROME_PATH if Chrome/Edge is not in a default location.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const out = join(dist, 'Sunali-Talwar-Media-Kit.pdf');
const png = process.argv.includes('--png');
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) { console.warn('No Chrome/Edge found; skipping PDF. Set CHROME_PATH.'); process.exit(0); }

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent((req.url ?? '/').split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = join(dist, p);
  try { if (!(await stat(file)).isFile()) throw 0; res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }); res.end(await readFile(file)); }
  catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/media-kit/print/`;
const common = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=8000'];
// Must be async: the local server needs the event loop while Chrome loads the page.
const args = png
  ? [...common, '--window-size=794,2250', `--screenshot=${join(dist, 'kit-preview.png')}`, url]
  : [...common, '--no-pdf-header-footer', `--print-to-pdf=${out}`, url];
const code = await new Promise((done) => {
  const p = spawn(chrome, args, { stdio: 'inherit' });
  p.on('exit', done);
  p.on('error', () => done(1));
});
server.close();
console.log(code === 0 ? `wrote ${png ? 'kit-preview.png' : out}` : 'chrome failed');
