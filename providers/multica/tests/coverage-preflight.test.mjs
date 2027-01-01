import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const branch = 'agent/backend/fixture';
const origin = 'https://github.com/Teck-Lab/Teck.Cloud.git';

function checkout(t) {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), 'teck-managed-')));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const root = join(cwd, 'Teck.Cloud');
  mkdirSync(root);
  const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  git('remote', 'add', 'origin', origin);
  return { root, git };
}

test('local preflight still checks the full baseline and needs no receipt directory', t => {
  if (spawnSync('bun', ['--version']).error?.code === 'ENOENT') return t.skip('Bun unavailable');
  const { root, git } = checkout(t);
  for (const dir of ['node_modules/.bin', 'tools', '.artifacts/coverage']) mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, '.node-version'), process.versions.node);
  writeFileSync(join(root, 'node_modules/.bin/nx'), '');
  writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: {
    'coverage:incremental': 'bun fixture.js', coverage: 'exit 1',
  } }));
  writeFileSync(join(root, 'fixture.js'), 'console.log("checked incremental coverage")');
  const baseline = '{"Orders":{"line":90,"branch":80}}';
  writeFileSync(join(root, 'tools/coverage-baseline.json'), baseline);
  const summary = join(root, '.artifacts/coverage/summary.json');
  writeFileSync(summary, baseline);
  const script = fileURLToPath(new URL('../runtime/omp/coverage-preflight.mjs', import.meta.url));
  const run = () => spawnSync(process.execPath, [script, root, branch], {
    encoding: 'utf8', env: { ...process.env, TECK_CLOUD_COVERAGE_PROOFS_DIR: 'invalid-relative-path' },
  });
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /checked incremental coverage/);
  writeFileSync(summary, '{"Orders":{"line":89,"branch":80}}');
  assert.match(run().stderr, /Coverage summary differs/);
  git('remote', 'set-url', 'origin', 'https://example.invalid/other.git');
  assert.match(run().stderr, /Checkout origin/);
});
