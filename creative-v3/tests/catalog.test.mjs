import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const repo = path.resolve(project, '..');
const catalog = JSON.parse(readFileSync(path.join(project, 'src/data/catalog.generated.json'), 'utf8'));

test('catalog counts come from the current site data and match the records', () => {
  assert.equal(catalog.meta.totalWorks, catalog.works.length);
  assert.equal(catalog.meta.totalWorks, 78);
  assert.equal(catalog.meta.versions, catalog.works.reduce((sum, work) => sum + work.imgs.length, 0));
  assert.equal(catalog.meta.versions, 90);
  assert.equal(catalog.meta.clients, 39);
  assert.equal(Object.keys(catalog.cats).length, 9);
});

test('every project and format has its original thumb and full-size source', () => {
  assert.equal(new Set(catalog.works.map((work) => work.id)).size, catalog.works.length);
  for (const work of catalog.works) {
    assert.match(work.id, /^[a-z0-9-]+$/);
    assert.ok(work.imgs.length > 0, `${work.id} has no formats`);
    for (const image of work.imgs) {
      for (const suffix of ['-thumb.webp', '-thumb.jpg', '.webp', '.jpg']) {
        assert.ok(existsSync(path.join(repo, 'assets/img', `${image.stem}${suffix}`)), `${image.stem}${suffix} is missing`);
      }
    }
  }
});

test('all current categories are represented by stable bilingual labels', () => {
  for (const [key, label] of Object.entries(catalog.cats)) {
    assert.ok(label.ar.trim(), `${key} Arabic label is empty`);
    assert.ok(label.en.trim(), `${key} English label is empty`);
    assert.ok(catalog.works.some((work) => work.cat === key), `${key} has no work`);
  }
});
