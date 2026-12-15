import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const repo = path.resolve(project, '..');
const baseline = JSON.parse(readFileSync(path.join(project, 'docs/baseline.json'), 'utf8'));

test('protected repository files still match the captured baseline', () => {
  assert.equal(baseline.baselineCommit, '5da8e5dfdbccdedfb6bcef7edcdf3daa93a3c891');
  assert.ok(baseline.protectedFiles.length >= 470);
  const changed = [];
  for (const file of baseline.protectedFiles) {
    const content = readFileSync(path.join(repo, ...file.path.split('/')));
    const hash = createHash('sha256').update(content).digest('hex');
    if (hash !== file.sha256) changed.push(file.path);
  }
  assert.deepEqual(changed, [], `Files outside creative-v3 changed: ${changed.join(', ')}`);
  const logoSource = readFileSync(path.join(project, 'source-assets/logo-original.png'));
  const logoHash = createHash('sha256').update(logoSource).digest('hex');
  assert.equal(logoHash, baseline.externalBrandSource.sha256, 'The copied logo source differs from its external baseline.');
});
