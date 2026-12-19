import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkPublication, publicationCall, recordCoverage } from '../runtime/omp/extensions/lib/teck-cloud-coverage.mjs';
import teckCloudCoverageGate from '../runtime/omp/extensions/teck-cloud-coverage.mjs';

test('only the current task can snapshot ordinary files without a delivery receipt', () => {
  const task = '01234567-89ab-cdef-0123-456789abcdef';
  const previous = process.env.MULTICA_TASK_ID;
  const previousDir = process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
  const dir = mkdtempSync(join(tmpdir(), 'teck-recovery-'));
  const branch = `checkpoint/${task}`;
  const file = { path: 'src/Orders.cs', content: 'work in progress' };
  const call = { owner: 'Teck-Lab', repo: 'Teck.Cloud', branch, files: [file] };
  const push = overrides => checkPublication('mcp__github_push_files', { ...call, ...overrides });
  try {
    process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = dir;
    delete process.env.MULTICA_TASK_ID;
    assert.match(push({}), /Recovery requires/);
    process.env.MULTICA_TASK_ID = task;
    assert.equal(push({}), null);
    for (const target of ['main', 'integration/commerce', 'agent/backend/child']) {
      assert.match(push({ branch: target }), /Missing receipt/);
    }
    for (const target of [branch + '/child', branch + '0', branch.slice(0, -1) + '0']) {
      assert.match(push({ branch: target }), /Recovery requires/);
    }
    for (const path of ['.github/workflows/ci.yml', 'src/../other', 'src\\other', '/src/test']) {
      assert.match(push({ files: [{ ...file, path }] }), /Recovery requires/);
    }
    assert.match(checkPublication('mcp__github_create_or_update_file', { ...call, ...file }), /Recovery requires/);
    process.env.MULTICA_TASK_ID = '../main';
    assert.match(push({ branch: 'checkpoint/../main' }), /Recovery requires/);
  } finally {
    if (previous === undefined) delete process.env.MULTICA_TASK_ID;
    else process.env.MULTICA_TASK_ID = previous;
    if (previousDir === undefined) delete process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
    else process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = previousDir;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Teck.Cloud MCP source publication requires current branch and matching local files', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'teck-cloud-coverage-gate-'));
  const root = join(scratch, 'Teck.Cloud');
  const oldProofs = process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
  process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = join(scratch, 'proofs');
  try {
    mkdirSync(join(root, 'src'), { recursive: true });
    mkdirSync(join(root, 'tools'), { recursive: true });
    mkdirSync(join(root, '.artifacts', 'coverage'), { recursive: true });
    execFileSync('git', ['init', '-q', root]);
    execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/Teck-Lab/Teck.Cloud.git'], { cwd: root });
    const source = join(root, 'src', 'Orders.cs');
    writeFileSync(source, 'public class Orders {}\n');
    const baseline = '{"Orders.Application":{"line":88.461,"branch":80}}\n';
    writeFileSync(join(root, 'tools', 'coverage-baseline.json'), baseline);
    writeFileSync(join(root, '.artifacts', 'coverage', 'summary.json'), baseline);
    const branch = 'agent/backend/teccl-12-orders';
    const call = { owner: 'Teck-Lab', repo: 'Teck.Cloud', branch, files: [{ path: 'src/Orders.cs', content: readFileSync(source, 'utf8') }] };
    assert.match(checkPublication('mcp__github_push_files', call), /Missing receipt.*proofs/);
    let hook;
    teckCloudCoverageGate({ on(name, callback) { if (name === 'tool_call') hook = callback; } });
    const event = { toolName: 'write', input: { path: 'xd://mcp__github_push_files', content: JSON.stringify(call) } };
    assert.equal(hook(event)?.block, true);
    recordCoverage(root, branch);
    const native = (command, cwd = scratch) => hook({ toolName: 'bash', input: { command } }, { cwd });
    const push = 'git -C Teck.Cloud push origin HEAD:refs/heads/' + branch;
    assert.equal(native('git -C Teck.Cloud status'), undefined);
    assert.equal(native(push.replace(branch, 'main')).block, true);
    assert.equal(native(push + ' --force').block, true);
    assert.match(native(push.replace(branch, 'agent/backend/other')).reason, /Missing receipt/);
    assert.match(native(push, root).reason, /differs from the preflight checkout/);
    const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
    git('add', '.');
    git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--no-gpg-sign', '-m', 'fixture');
    const origin = 'https://github.com/Teck-Lab/Teck.Cloud.git';
    git('config', '--file', '.git/multica-identity.config', 'remote.origin.pushurl', origin);
    assert.equal(native(push), undefined);
    assert.equal(native(push.replace('push', 'push --porcelain')), undefined);
    git('remote', 'set-url', '--push', 'origin', 'https://example.invalid/other.git');
    assert.match(native(push).reason, /Wrong managed destination/);
    git('config', '--unset', 'remote.origin.pushurl');
    assert.equal(checkPublication('mcp__github_push_files', call), null);
    assert.equal(hook(event), undefined);
    process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = join(scratch, 'other-session');
    assert.match(hook(event).reason, /Missing receipt.*other-session/);
    process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = 'relative';
    assert.match(hook(event).reason, /absolute path/);
    process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = join(scratch, 'proofs');
    assert.equal(hook(event), undefined);
    assert.equal(checkPublication('mcp__github_push_files', { ...call, branch: 'agent/backend/other' })?.includes('preflight'), true);
    assert.match(checkPublication('mcp__github_push_files', { ...call, files: [{ ...call.files[0], content: 'untested change' }] }), /payload differs/);
    writeFileSync(source, 'public class Orders { public int Id { get; set; } }\n');
    assert.match(checkPublication('mcp__github_push_files', { ...call, files: [{ path: 'src/Orders.cs', content: readFileSync(source, 'utf8') }] }), /inputs changed/);
    assert.equal(checkPublication('mcp__github_push_files', { ...call, files: [{ path: 'docs/coverage.md', content: 'docs' }] }), null);
    assert.equal(checkPublication('mcp__github_push_files', { ...call, repo: 'Other.Repo' }), null);
    const uiPath = 'src/packages/ui/button.tsx';
    mkdirSync(join(root, 'src/packages/ui'), { recursive: true });
    writeFileSync(join(root, uiPath), 'export const label = "Save";');
    const ui = { ...call, files: [{ path: uiPath, content: readFileSync(join(root, uiPath), 'utf8') }] };
    const backend = { path: 'src/Orders.cs', content: readFileSync(source, 'utf8') };
    recordCoverage(root, branch, 'web');
    assert.equal(checkPublication('mcp__github_push_files', ui), null);
    assert.match(checkPublication('mcp__github_push_files', { ...ui, files: [...ui.files, backend] }), /preflight/);
    assert.match(checkPublication('mcp__github_create_or_update_file', { ...call, ...backend }), /preflight/);
    assert.match(checkPublication('mcp__github_push_files', { ...ui, files: [{ ...backend, path: 'src/packages/ui/../../Orders.cs' }] }), /preflight/);
    writeFileSync(join(root, uiPath), 'export const label = "Updated";');
    assert.match(checkPublication('mcp__github_push_files', ui), /preflight/);
    const routed = publicationCall({ toolName: 'write', input: { path: 'xd://mcp__github_push_files', content: JSON.stringify(call) } });
    assert.equal(routed.tool, 'mcp__github_push_files');
    assert.deepEqual(routed.input, call);
  } finally {
    if (oldProofs === undefined) delete process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
    else process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = oldProofs;
    rmSync(scratch, { recursive: true, force: true });
  }
});
