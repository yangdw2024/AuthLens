import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const read = file => readFile(join('dist', file), 'utf8');
test('runtime permission and package boundaries', async () => {
  const manifest = JSON.parse(await read('manifest.json'));
  assert.deepEqual(manifest.permissions, ['activeTab']);
  for (const key of ['background', 'host_permissions', 'content_scripts', 'externally_connectable', 'web_accessible_resources']) {
    assert.equal(manifest[key], undefined);
  }
  assert.match(manifest.content_security_policy.extension_pages, /connect-src 'none'/);
  assert.match(await read('LICENSE'), /Haven \(@havenicec\)/);
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  assert.equal(manifest.version, pkg.version);
  const html = await read(manifest.action.default_popup);
  assert.match(html, /type="module" src="\.\/main.js"/);
  assert.doesNotMatch(html, /<(script|link)[^>]+(?:src|href)="https?:/i);
  assert.equal((await readdir('dist')).includes('node_modules'), false);
});
