import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import gitShell from '../runtime/omp/extensions/git-shell.js';

const hooks = {};
gitShell({ on(name, fn) { hooks[name] = fn; } });
const call = (command, toolName = 'bash') =>
  hooks.tool_call({ toolName, input: { command, timeout: 42, pty: false } });

test('isolate explicit scratch exports while retaining Bash parameters and cleanup', () => {
  for (const command of [
    'export GIT_OBJECT_DIRECTORY="$dir"; git status # inspect',
    'set -e; export GIT_ALTERNATE_OBJECT_DIRECTORIES="$objects"; git rev-parse HEAD',
    'pwd\n  export -- GIT_OBJECT_DIRECTORY=/tmp/objects\ngit status',
  ]) {
    assert.deepEqual(call(command).input, { command: '(\n' + command + '\n)', timeout: 42, pty: false });
  }
});

test('leave normal calls, scoped variables, recovery and other tools alone', () => {
  for (const command of [
    'git -C Teck.Cloud push origin HEAD:refs/heads/agent/example',
    'export PATH=/bin; cd project', 'git status', 'export GIT_OBJECT_DIRECTORY_BACKUP=1',
    'GIT_OBJECT_DIRECTORY="$scratch" git merge-tree --write-tree main HEAD',
    'unset GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES',
    'echo "export GIT_OBJECT_DIRECTORY=example"', '# export GIT_OBJECT_DIRECTORY=x',
  ]) assert.equal(call(command), undefined);
  assert.equal(call('export GIT_OBJECT_DIRECTORY=dir', 'eval'), undefined);
});

test('never wrap a publication call and change the approval prefix', () => {
  for (const command of [
    'git push origin HEAD:refs/heads/agent/example; export GIT_OBJECT_DIRECTORY=x',
    'export GIT_OBJECT_DIRECTORY=x; git -C Teck.Cloud push origin HEAD',
    'gh pr create; export GIT_OBJECT_DIRECTORY=x',
  ]) {
    const result = call(command);
    assert.equal(result.block, true);
    assert.equal(result.input, undefined);
  }
});

test('retain Git errors and add scoped recovery advice without replaying the command', () => {
  const part = { type: 'text', text: 'fatal: not a git repository: /tmp/worktrees/example' };
  const event = { toolName: 'bash', isError: true, content: [part] };
  const result = hooks.tool_result(event);
  assert.equal(result.content[0], part);
  assert.match(result.content[1].text, /unset GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES/);
  assert.match(result.content[1].text, /Never repeat a write/);
  assert.equal(result.isError, undefined);
  assert.equal(hooks.tool_result({ ...event, toolName: 'read' }), undefined);
  assert.equal(hooks.tool_result({ ...event, content: [{ type: 'text', text: 'fatal: bad revision' }] }), undefined);
});

test('a projection and its EXIT trap cannot break the next read in the same shell',
  { skip: process.platform === 'win32' }, () => {
    const cwd = mkdtempSync(join(tmpdir(), 'git-shell-'));
    const env = { ...process.env };
    for (const name of Object.keys(env)) if (name.startsWith('GIT_')) delete env[name];
    try {
      const projection = [
        'set -e',
        'obj=$(git rev-parse --path-format=absolute --git-path objects)',
        'scratch=$(mktemp -d ./scratch.XXXXXXXX)',
        'trap \'rm -rf -- "$scratch"\' EXIT',
        'export GIT_OBJECT_DIRECTORY="$scratch" GIT_ALTERNATE_OBJECT_DIRECTORIES="$obj"',
        'git rev-parse --verify HEAD',
      ].join('; ');
      const output = execFileSync('bash', ['-ec', [
        'git init -q base',
        'git -C base -c user.email=test@example.org -c user.name=test commit -q --allow-empty -m base',
        'git -C base worktree add -q --detach ../task HEAD',
        'cd task', call(projection).input.command,
        'test -z "$GIT_OBJECT_DIRECTORY$GIT_ALTERNATE_OBJECT_DIRECTORIES"',
        '! compgen -G "./scratch.*"', 'git rev-parse --verify HEAD',
      ].join('\n')], { cwd, env, encoding: 'utf8' });
      const heads = output.trim().split('\n');
      assert.equal(heads.length, 2);
      assert.equal(heads[0], heads[1]);
    } finally { rmSync(cwd, { force: true, recursive: true }); }
  });

test('planner, squad and worker policies require recovery before escalation', () => {
  for (const path of ['agents/planner.md', 'squad-instructions.md', 'kits/multica/workspaces-AGENTS.md']) {
    const text = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    assert.match(text, /Diagnose tool errors before escalating/);
    assert.doesNotMatch(text, /Send runtime faults to the runtime owner once/);
  }
});
