import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const catalog = JSON.parse(readFileSync(path.join(project, 'src/data/catalog.generated.json'), 'utf8'));

test('build keeps a generated direct route for every project plus the CV', () => {
  assert.ok(existsSync(path.join(project, 'dist/index.html')));
  assert.ok(existsSync(path.join(project, 'dist/cv/index.html')));
  for (const work of catalog.works) {
    const htmlPath = path.join(project, 'dist/work', work.id, 'index.html');
    assert.ok(existsSync(htmlPath), `Missing static route for ${work.id}`);
    const html = readFileSync(htmlPath, 'utf8');
    assert.match(html, /data-view="project"/);
    assert.match(html, /name="description" content=/);
    assert.match(html, /\/M-Designer-portfolio-v3\/creative-v3\/v3-assets\//);
  }
});

test('staged site files are present at the requested Pages subpath', () => {
  const manifestPath = path.join(project, '.stage-manifest.json');
  assert.ok(existsSync(manifestPath));
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.base, '/M-Designer-portfolio-v3/creative-v3/');
  assert.ok(manifest.files.includes('index.html'));
  assert.ok(manifest.files.includes('cv/index.html'));
  assert.equal(manifest.files.filter((file) => file.startsWith('work/') && file.endsWith('/index.html')).length, catalog.works.length);
  for (const file of manifest.files) {
    const fullPath = path.join(project, ...file.split('/'));
    assert.ok(existsSync(fullPath), `Staged file missing: ${file}`);
    assert.ok(statSync(fullPath).isFile(), `Staged path is not a file: ${file}`);
  }
});

test('initial document, CSS, controller and deferred 3D scene stay within the measured bundle budget', () => {
  const html = readFileSync(path.join(project, 'dist/index.html'));
  const cssRef = html.toString().match(/\/M-Designer-portfolio-v3\/creative-v3\/v3-assets\/[^"]+\.css/)?.[0];
  const appRef = html.toString().match(/\/M-Designer-portfolio-v3\/creative-v3\/v3-assets\/index-[^"]+\.js/)?.[0];
  const sceneRef = readdirSync(path.join(project, 'dist/v3-assets'), { withFileTypes: true });
  const sceneFile = sceneRef.find((entry) => /^world-.*\.js$/.test(entry.name))?.name;
  assert.ok(cssRef && appRef && sceneFile, 'Expected built CSS, app JS and deferred scene chunks.');
  const css = readFileSync(path.join(project, 'dist', cssRef.split('/').slice(-2).join(path.sep)));
  const app = readFileSync(path.join(project, 'dist', appRef.split('/').slice(-2).join(path.sep)));
  const scene = readFileSync(path.join(project, 'dist/v3-assets', sceneFile));
  const sizes = { html: html.length, css: css.length, app: app.length, scene: scene.length, sceneGzip: gzipSync(scene).length };
  assert.ok(sizes.html < 260_000, `Static HTML budget exceeded: ${sizes.html} bytes`);
  assert.ok(sizes.css < 35_000, `CSS budget exceeded: ${sizes.css} bytes`);
  assert.ok(sizes.app < 50_000, `Initial JavaScript budget exceeded: ${sizes.app} bytes`);
  assert.ok(sizes.scene < 560_000, `Deferred 3D bundle budget exceeded: ${sizes.scene} bytes`);
  assert.ok(sizes.sceneGzip < 150_000, `Deferred 3D compressed budget exceeded: ${sizes.sceneGzip} bytes`);
  console.log(`Bundle bytes — HTML ${sizes.html}; CSS ${sizes.css}; app JS ${sizes.app}; deferred 3D ${sizes.scene} (${sizes.sceneGzip} gzip).`);
});
