import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, isAbsolute, join, relative } from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
export const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
export const origin = 'https://snapshot.test';

export function routeUrl(path) {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    throw new Error('Route must start with a single / and stay within the build.');
  }
  const url = new URL(path, origin);
  if (url.origin !== origin) throw new Error('Route points outside the build.');
  return url.href;
}

function inside(root, target) {
  const path = relative(root, target);
  return !isAbsolute(path) && path !== '..' && !path.startsWith('../') && !path.startsWith('..\\');
}

export async function asset(root, pathname) {
  const requested = decodeURIComponent(pathname);
  if (requested.includes('\\') || requested.split('/').includes('..')) return null;
  try {
    let file = await realpath(join(root, requested));
    if (!inside(root, file)) return null;
    if ((await stat(file)).isDirectory()) file = await realpath(join(file, 'index.html'));
    if (!inside(root, file) || !(await stat(file)).isFile()) return null;
    const type = types[extname(file).toLowerCase()] ?? 'application/octet-stream';
    return { contentType: type, body: await readFile(file) };
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
}

export function report() {
  const sections = Object.entries(sizes).map(([label, size]) => `<section><h2>${label} · ${size.width} × ${size.height}</h2><div class="pair"><figure><figcaption>Before</figcaption><a href="before-${label}.png"><img src="before-${label}.png" alt="Before at ${label} size"></a></figure><figure><figcaption>After</figcaption><a href="after-${label}.png"><img src="after-${label}.png" alt="After at ${label} size"></a></figure></div></section>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PR Snapshot Report</title><style>body{margin:24px;font:16px system-ui;background:#f7f8fb;color:#192030}section{margin-block:20px}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}figure{margin:0}figcaption{font-weight:650;margin-bottom:8px}img{display:block;width:100%;border:1px solid #dbe2ed;border-radius:12px}@media(max-width:640px){.pair{grid-template-columns:1fr}}</style></head><body><h1>PR Snapshot Report</h1>${sections}</body></html>`;
}
