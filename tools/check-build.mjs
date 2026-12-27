import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'botarena-build-'));
const shots = readdirSync(join(root, 'screenshots')).sort();
const payload = ['game/index.html', ...shots.map(name => 'screenshots/' + name)];
const target = 'dossier.json';

function buildInto(directory) {
  execFileSync(process.execPath, [join(root, 'main.ts')], {
    cwd: scratch,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: directory },
    stdio: 'inherit',
    timeout: 15_000,
  });
  return readFileSync(join(directory, target));
}

function verifyCopies(directory) {
  assert.deepEqual(readdirSync(directory).sort(), [target, 'game', 'screenshots']);
  assert.deepEqual(readdirSync(join(directory, 'game')), ['index.html']);
  assert.deepEqual(readdirSync(join(directory, 'screenshots')).sort(), shots);
  for (const relativePath of [...payload, target]) {
    const written = join(directory, relativePath);
    const expected = readFileSync(join(root, relativePath));
    assert.ok(readFileSync(written).equals(expected), 'File differs from source: ' + relativePath);
    assert.equal(statSync(written).mode & 0o777, 0o644, 'Unexpected mode: ' + relativePath);
  }
  for (const folder of ['game', 'screenshots']) {
    const mode = statSync(join(directory, folder)).mode & 0o777;
    assert.equal(mode, 0o755, 'Unexpected directory mode: ' + folder);
  }
}

try {
  const first = join(scratch, 'first');
  const second = join(scratch, 'second');
  const dossier = buildInto(first);
  assert.ok(buildInto(second).equals(dossier), 'Dossier differs across repeated builds');
  verifyCopies(first);
  verifyCopies(second);

  const parsed = JSON.parse(dossier.toString('utf8'));
  assert.equal(parsed.schema, 'makefun/dossier/v1');
  assert.equal(parsed.cover, 0);
  assert.ok(dossier.length <= 1_572_864, 'Dossier exceeds the judge limit');
  assert.ok(shots.length >= 3 && shots.length <= 4, 'Expected three or four images');
  assert.deepEqual(parsed.images.map(image => image.name), shots);
  for (const image of parsed.images) {
    const bytes = readFileSync(join(root, 'screenshots', image.name));
    assert.ok(bytes.length <= 262_144, 'Screenshot exceeds the judge limit: ' + image.name);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), image.sha256);
  }
  console.log('Both game builds and the reference dossier match.');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
