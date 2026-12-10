import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, symlink, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { routeUrl, asset, report } from './snapshot.mjs';

test('resolves local routes and rejects cross-origin paths', () => {
  assert.equal(routeUrl('/about/?a=1'), 'https://snapshot.test/about/?a=1');
  for (const path of ['//example.com', 'https://example.com', '/\\example.com', 'about']) assert.throws(() => routeUrl(path));
});

test('serves build files and rejects paths outside the build', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'snapshot-test-'));
  try {
    const build = join(directory, 'build');
    await mkdir(build);
    await writeFile(join(build, 'index.html'), 'home');
    await writeFile(join(directory, 'private.txt'), 'private');
    await symlink('../private.txt', join(build, 'out.txt'));
    assert.equal((await asset(build, '/')).body.toString(), 'home');
    assert.equal(await asset(build, '/out.txt'), null);
    assert.equal(await asset(build, '/%2e%2e/private.txt'), null);
    assert.equal(await asset(build, '/missing'), null);
  } finally {
    await rm(directory, { recursive: true });
  }
});

test('links before and after screenshots for both viewport sizes', () => {
  for (const version of ['before', 'after']) for (const size of ['desktop', 'mobile']) assert.match(report(), new RegExp(`${version}-${size}\\.png`));
});
