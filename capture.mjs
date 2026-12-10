import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { asset, origin, report, routeUrl, sizes } from './snapshot.mjs';

async function main() {
  const [, , before, after, path = '/', output = 'artifacts'] = process.argv;
  if (!before || !after) throw new Error('Usage: node capture.mjs <before-directory> <after-directory> [route] [output-directory]');
  const url = routeUrl(path);
  const roots = { before: await realpath(before), after: await realpath(after) };
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  try {
    for (const [label, viewport] of Object.entries(sizes)) {
      for (const [version, root] of Object.entries(roots)) {
        const context = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' });
        try {
          await context.route('**/*', async route => {
            try {
              const requestUrl = new URL(route.request().url());
              if (requestUrl.origin !== origin) return await route.abort();
              const file = await asset(root, requestUrl.pathname);
              await route.fulfill(file ? { status: 200, ...file } : { status: 404, body: 'Not found' });
            } catch {
              await route.abort();
            }
          });
          const page = await context.newPage();
          const response = await page.goto(url, { waitUntil: 'load', timeout: 20000 });
          if (!response?.ok()) throw new Error(`Could not load the ${version} route (HTTP ${response?.status() ?? 'unknown'}).`);
          await page.screenshot({ path: join(output, `${version}-${label}.png`), animations: 'disabled', fullPage: true, timeout: 20000 });
        } finally {
          await context.close();
        }
      }
    }
    await writeFile(join(output, 'index.html'), report());
    console.log(`Saved 4 screenshots and the HTML report to ${output}`);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
