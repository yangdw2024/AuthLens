import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const assets = ['LICENSE', 'manifest.json', '_locales/en/messages.json', '_locales/zh_CN/messages.json'];
const popup = ['index.html', 'style.css'];
const build = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json'], {stdio: 'inherit'});
if (build.status !== 0) process.exit(build.status ?? 1);
for (const [source, target] of [...assets.map(p => [p, p]), ...popup.map(p => ['src/popup/' + p, 'popup/' + p])]) {
  await mkdir(dirname(join('dist', target)), {recursive:true});
  const contents = await readFile(source, 'utf8');
  await writeFile(join('dist', target), contents.replaceAll('\r\n', '\n'));
}
const allowed = new Set([...assets, ...popup.map(p => 'popup/' + p), 'popup/main.js', 'popup/strings.js', 'logging/store.js', 'diagnostics/inspect.js']);
async function audit(dir) {
  for (const item of await readdir(dir, {withFileTypes:true})) {
    const p = join(dir, item.name);
    if (item.isDirectory()) await audit(p);
    else if (!item.isFile() || !allowed.delete(relative('dist', p).replaceAll('\\', '/'))) throw Error('Unexpected build file: ' + p);
  }
}
await audit('dist');
if (allowed.size) throw Error('Missing: ' + [...allowed]);
