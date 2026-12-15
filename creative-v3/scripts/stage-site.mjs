import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const source = path.join(project, 'dist');
const manifestPath = path.join(project, '.stage-manifest.json');
const allowed = (relative) => relative === 'index.html'
  || /^brand\/(?:favicon-64\.png|logo-mark\.webp)$/.test(relative)
  || /^v3-assets\/[a-zA-Z0-9._-]+\.(?:js|css)$/.test(relative)
  || relative === 'cv/index.html'
  || /^work\/[a-z0-9-]+\/index\.html$/.test(relative);
const validPrevious = (relative) => allowed(relative) || relative === 'brand/logo-original.png';

async function filesUnder(directory, prefix = '') {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) result.push(...await filesUnder(path.join(directory, entry.name), relative));
    else if (entry.isFile()) result.push(relative);
  }
  return result;
}

await stat(source).catch(() => { throw new Error('Build output is missing. Run npm run build first.'); });
const outputs = (await filesUnder(source)).sort();
if (outputs.some((file) => !allowed(file))) throw new Error('Build output contains a path outside the V3 staging allowlist.');

let previous = [];
try {
  const old = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (old.version !== 1 || !Array.isArray(old.files) || old.files.some((file) => !validPrevious(file))) {
    throw new Error('The previous stage manifest is invalid; refusing to remove any staged files.');
  }
  previous = old.files;
} catch (error) {
  if (error?.code !== 'ENOENT') throw error;
}

const previousSet = new Set(previous);
for (const relative of outputs) {
  const destination = path.join(project, ...relative.split('/'));
  try {
    await stat(destination);
    if (!previousSet.has(relative)) throw new Error(`Refusing to overwrite an untracked V3 path: ${relative}`);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}

for (const relative of previous) {
  if (outputs.includes(relative)) continue;
  await rm(path.join(project, ...relative.split('/')), { force: true });
}
for (const relative of outputs) {
  const destination = path.join(project, ...relative.split('/'));
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(path.join(source, ...relative.split('/')), destination);
}
await writeFile(manifestPath, `${JSON.stringify({ version: 1, base: '/M-Designer-portfolio-v3/creative-v3/', files: outputs }, null, 2)}\n`);
console.log(`Staged ${outputs.length} V3 files at creative-v3/ without replacing legacy root files.`);
