import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { preparePush } from '../runtime/omp/extensions/managed-git-push.js';
import { recordCoverage } from '../runtime/omp/extensions/lib/teck-cloud-coverage.mjs';

test('managed child publication uses the approved nested worktree and immutable merge', { skip: process.platform !== 'linux' }, t => {
  const task = mkdtempSync(join(tmpdir(), 'nested-git-'));
  const old = process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
  t.after(() => {
    if (old === undefined) delete process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
    else process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = old;
    rmSync(task, { recursive: true, force: true });
  });
  process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = join(task, 'proofs');
  const workdir = join(task, 'workdir'), checkout = join(workdir, 'Teck.Cloud');
  const pushUrl = join(task, 'receiver.git'), cache = join(task, 'cache');
  const agent = randomUUID(), issue = randomUUID(), owner = randomUUID();
  const env = { PATH: '/usr/bin:/bin', HOME: task, GIT_ALLOW_PROTOCOL: 'file', MULTICA_AGENT_ID: agent, MULTICA_WORKSPACE_ID: randomUUID() };
  const git = (cwd, ...args) => execFileSync('/usr/bin/git', args, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim();
  mkdirSync(join(workdir, '.multica'), { recursive: true });
  writeFileSync(join(task, '.task_owner'), JSON.stringify({ task_id: owner, workspace_id: env.MULTICA_WORKSPACE_ID }));
  writeFileSync(join(workdir, '.multica/daemon_task_context.json'), JSON.stringify({
    managed_by: 'multica-daemon-task', agent_id: agent, issue_id: issue,
  }));
  git(task, 'init', '--bare', pushUrl);
  git(task, 'init', '-b', 'base', cache);
  git(cache, 'config', 'user.name', 'Fixture');
  git(cache, 'config', 'user.email', 'fixture@example.invalid');
  git(cache, 'config', 'committer.name', 'teck-agent[bot]');
  git(cache, 'commit', '--allow-empty', '-m', 'base');
  git(cache, 'worktree', 'add', '-b', 'local-repair', checkout);
  git(checkout, 'remote', 'add', 'origin', 'https://github.com/Teck-Lab/Teck.Cloud.git');
  git(checkout, 'remote', 'set-url', '--push', 'origin', pushUrl);
  const gitDir = git(checkout, 'rev-parse', '--absolute-git-dir');
  const helper = join(gitDir, 'multica-credential-helper.sh');
  writeFileSync(helper, '#!/bin/sh\nexit 1\n', { mode: 0o700 });
  for (const value of ['', "!'" + helper + "'"]) git(checkout, 'config', '--add', 'credential.https://github.com.helper', value);
  for (const file of ['tools/coverage-baseline.json', '.artifacts/coverage/summary.json']) {
    mkdirSync(join(checkout, file.split('/').slice(0, -1).join('/')), { recursive: true });
    writeFileSync(join(checkout, file), '{}');
  }
  git(checkout, 'add', '.');
  git(checkout, 'commit', '-m', 'child');
  const child = git(checkout, 'rev-parse', 'HEAD');
  const branch = 'agent/frontend/child', ref = 'refs/heads/' + branch;
  git(checkout, 'push', 'origin', child + ':' + ref);
  git(cache, 'commit', '--allow-empty', '-m', 'integration');
  const parent = git(cache, 'rev-parse', 'HEAD');
  git(checkout, 'merge', '--no-ff', 'base', '-m', 'resolved');
  const commit = git(checkout, 'rev-parse', 'HEAD');
  const input = { branch, checkout, commit };
  const approved = { ...input, agent, issue, owner, gitDir, pushUrl };
  const prepare = overrides => preparePush(workdir, { ...input, ...overrides }, approved, env);
  assert.throws(() => prepare(), /ENOENT/);
  recordCoverage(checkout, branch, 'web');
  assert.throws(() => prepare(), /full preflight/);
  recordCoverage(checkout, branch);
  for (const bad of [{ checkout: cache }, { commit: child }, { branch: 'agent/frontend/other' }, { branch: 'main' }]) {
    assert.throws(() => prepare(bad), /wrong/);
  }
  assert.throws(() => preparePush(cache, input, approved, env), /wrong session/);
  assert.throws(() => preparePush(workdir, input, { ...approved, owner: randomUUID() }, env), /wrong task/);
  assert.throws(() => preparePush(workdir, input, { ...approved, gitDir: cache }, env), /wrong linked/);
  assert.throws(() => preparePush(workdir, input, approved, { ...env, GIT_ALLOW_PROTOCOL: 'https' }), /wrong effective push/);
  assert.throws(() => preparePush(workdir, input, approved, { ...env, MULTICA_AGENT_ID: randomUUID() }), /wrong task/);
  assert.throws(() => preparePush(workdir, input, approved, { ...env, GIT_DIR: cache }), /Git environment/);
  git(checkout, 'remote', 'set-url', '--add', '--push', 'origin', cache);
  assert.throws(() => prepare(), /wrong effective push/);
  git(checkout, 'remote', 'set-url', '--delete', '--push', 'origin', 'cache$');
  assert.equal(git(pushUrl, 'rev-parse', ref), child);
  const { args, options } = prepare();
  assert.deepEqual(preparePush(checkout, input, approved, env).args, args);
  git(checkout, 'commit', '--allow-empty', '-m', 'concurrent head advance');
  assert.throws(() => prepare(), /checkout changed/);
  execFileSync('/usr/bin/git', args, options);
  assert.equal(git(pushUrl, 'show', '-s', '--format=%H %P', ref), [commit, child, parent].join(' '));
  git(checkout, 'push', 'origin', 'HEAD:' + ref);
  assert.throws(() => execFileSync('/usr/bin/git', args, { ...options, stdio: 'pipe' }), /failed/);
  assert.equal(git(pushUrl, 'rev-parse', ref), git(checkout, 'rev-parse', 'HEAD'));
});
