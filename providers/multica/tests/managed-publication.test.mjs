import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import managedPublication from '../runtime/omp/extensions/managed-publication.js';

let hook;
managedPublication({ on(name, fn) { if (name === 'tool_call') hook = fn; } });
const branch = 'agent/backend/fixture';
const origin = 'https://github.com/Teck-Lab/Teck.Cloud.git';
const payload = {
  owner: 'Teck-Lab', repo: 'Teck.Cloud', branch,
  files: [{ path: 'src/Orders.cs', content: 'class Orders {}\r\n' }, { path: 'tests/Orders.cs', content: 'class Tests {}\n' }],
};

test('ordinary GitHub App file writes never compare the payload to a local checkout', () => {
  for (const [toolName, input] of [
    ['mcp__github_push_files', payload],
    ['mcp__github_create_or_update_file', { ...payload, ...payload.files[0] }],
    ['mcp__github_delete_file', { ...payload, path: payload.files[1].path }],
  ]) {
    assert.equal(hook({ toolName, input }), undefined);
    assert.equal(hook({ toolName: 'write', input: { path: 'xd://' + toolName, content: JSON.stringify(input) } }), undefined);
  }
});

test('only the current task can snapshot ordinary files to its recovery branch', t => {
  const task = '01234567-89ab-cdef-0123-456789abcdef';
  const previous = process.env.MULTICA_TASK_ID;
  t.after(() => {
    if (previous === undefined) delete process.env.MULTICA_TASK_ID;
    else process.env.MULTICA_TASK_ID = previous;
  });
  const input = { ...payload, branch: 'checkpoint/' + task };
  const push = overrides => hook({ toolName: 'mcp__github_push_files', input: { ...input, ...overrides } });
  delete process.env.MULTICA_TASK_ID;
  assert.equal(push().block, true);
  process.env.MULTICA_TASK_ID = task;
  assert.equal(push(), undefined);
  assert.equal(push({ branch: input.branch + '/child' }).block, true);
  for (const path of ['.github/workflows/ci.yml', 'src/../other', 'src\\other', '/src/test']) {
    assert.equal(push({ files: [{ path, content: 'fixture' }] }).block, true);
  }
  assert.equal(hook({ toolName: 'write', input: {
    path: 'xd://mcp__github_push_files', content: JSON.stringify({ ...input, branch: 'checkpoint/another-task' }),
  } }).block, true);
  assert.equal(hook({ toolName: 'mcp__github_create_or_update_file', input }).block, true);
});

function checkout(t) {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), 'teck-managed-')));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const root = join(cwd, 'Teck.Cloud');
  mkdirSync(root);
  const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  git('remote', 'add', 'origin', origin);
  return { cwd, root, git };
}

test('nested Git checks the managed destination and clean checkout without coverage receipts', t => {
  const { cwd, root, git } = checkout(t);
  const push = 'git -C Teck.Cloud push origin HEAD:refs/heads/' + branch;
  const native = (command, dir = cwd) => hook({ toolName: 'bash', input: { command } }, { cwd: dir });
  assert.equal(native(push).block, true);
  git('config', '--file', join(root, '.git', 'multica-identity.config'), 'remote.origin.pushurl', origin);
  assert.equal(native(push), undefined);
  assert.equal(native(push.replace('push', 'push --porcelain')), undefined);
  assert.equal(native(push, root).block, true);
  assert.equal(native(push.replace(branch, 'main')).block, true);
  assert.equal(native(push + ' --force').block, true);
  git('remote', 'set-url', '--push', 'origin', 'https://example.invalid/other.git');
  assert.match(native(push).reason, /Wrong managed destination/);
  git('config', '--unset', 'remote.origin.pushurl');
  writeFileSync(join(root, 'dirty.txt'), 'pending');
  assert.match(native(push).reason, /clean checkout/);
});

test('push denials never guess the checkout or echo the failed command', () => {
  const messages = [];
  let end;
  managedPublication({
    on(name, fn) { if (name === 'tool_execution_end') end = fn; },
    sendMessage(message, options) { messages.push({ message, options }); },
  });
  const denied = pattern => ({
    toolName: 'bash', isError: true,
    result: { content: [{ type: 'text', text: 'Tool "bash" is blocked by tool policy.\nReason: Blocked by bash pattern: ' + pattern }] },
  });
  end(denied('gh *'));
  end({ ...denied('git push*'), isError: false });
  end({ ...denied('git push*'), toolName: 'read' });
  end({ toolName: 'bash', isError: true, result: { content: [{ type: 'text', text: 'remote rejected: git push' }] } });
  assert.equal(messages.length, 0);
  for (const pattern of ['git push*', 'git -C * push*']) {
    end(denied(pattern), { cwd: '/work/AnotherRepo' });
    const { message, options } = messages.at(-1);
    assert.doesNotMatch(message.content, /Teck\.Cloud|AnotherRepo|TECK_KIND_MODE/i);
    assert.match(message.content, /Stop and report/);
    assert.doesNotMatch(message.content, /git .*push/);
    assert.equal(options.deliverAs, 'aside');
  }
  assert.equal(messages.length, 2);
});

test('both TECCL-83 denials suggest the verified relative command, with no automatic retry', t => {
  const { cwd, git, root } = checkout(t);
  const ref = 'agent/hamilton-remote/f8f12dc35660-sync-main-admin-workspace';
  git('checkout', '-b', ref);
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '--allow-empty', '--no-gpg-sign', '-m', 'fixture');
  const messages = [];
  let end;
  managedPublication({
    on(name, fn) { if (name === 'tool_execution_end') end = fn; },
    sendMessage(message) { messages.push(message.content); },
  });
  const hint = (dir = cwd, pattern = 'git -C * push*') => {
    end({ toolName: 'bash', isError: true, result: { content: [
      { type: 'text', text: 'Tool "bash" is blocked by tool policy.\nReason: Blocked by bash pattern: ' + pattern },
    ] } }, { cwd: dir });
    assert.equal(messages.length, 1);
    return messages.pop();
  };
  assert.match(hint(), /Stop and report/);
  git('config', '--file', join(root, '.git', 'multica-identity.config'), 'remote.origin.pushurl', origin);
  writeFileSync(join(cwd, '.git'), 'gitdir: other');
  assert.match(hint(), /Stop and report/);
  rmSync(join(cwd, '.git'));
  const expected = 'git -C Teck.Cloud push origin HEAD:refs/heads/' + ref;
  for (const pattern of ['git push origin HEAD:refs/heads/agent/* *', 'git -C * push*',
    'git -C Teck.Cloud push --porcelain origin HEAD:refs/heads/agent/* *']) {
    const guidance = hint(cwd, pattern);
    assert.ok(guidance.includes('`' + expected + '`'));
    assert.ok(!guidance.includes(cwd));
    assert.equal(hook({ toolName: 'bash', input: { command: expected } }, { cwd }), undefined);
  }
  git('remote', 'set-url', '--push', 'origin', 'https://example.invalid/unexpected.git');
  assert.match(hint(), /Stop and report/);
  git('config', '--unset', 'remote.origin.pushurl');
  const other = 'https://github.com/Other/Project.git';
  git('remote', 'set-url', 'origin', other);
  git('config', '--file', join(root, '.git', 'multica-identity.config'), 'remote.origin.pushurl', other);
  assert.match(hint(), /Stop and report/);
  assert.ok(hint(root).includes('`git push origin HEAD:refs/heads/' + ref + '`'));
  assert.doesNotMatch(hint(root), /Teck\.Cloud/);
  git('branch', '-m', 'main');
  assert.match(hint(root), /Stop and report/);
  git('branch', '-m', 'agent/test/unsafe;echo');
  assert.doesNotMatch(hint(root), /unsafe|git push/);
  git('branch', '-m', ref);
  writeFileSync(join(root, 'pending'), 'pending');
  assert.match(hint(root), /Stop and report/);
});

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
