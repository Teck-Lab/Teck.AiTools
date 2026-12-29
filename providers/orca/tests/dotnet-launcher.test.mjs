import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const bash = process.platform === 'win32' ? 'C:/Program Files/Git/bin/bash.exe' : '/bin/bash';
const launcher = readFileSync(new URL('../kits/workflow/dotnet.sh', import.meta.url), 'utf8');
const sdk = '/usr/share/dotnet/dotnet';
const lock = ['flock', '--close', '/home/agent/.local/state/teck-orca/heavy-tests.lock'];

// Exercise the real argument and environment handling without running a build.
function launch(args, env = {}) {
  const script = 'function exec { test "$DOTNET_CLI_USE_MSBUILD_SERVER" = 1 || exit 42; printf "%s\\n" "${DOTNET_PROCESSOR_COUNT:-}" "$@"; exit; }\n' + launcher;
  const result = spawnSync(bash, ['--noprofile', '--norc', '-c', script, 'dotnet', ...args], {
    encoding: 'utf8', env: { ...process.env, BASH_ENV: '', DOTNET_PROCESSOR_COUNT: '',
      DOTNET_CLI_USE_MSBUILD_SERVER: '1', TECK_HEAVY_TEST_LOCK: '',
      NX_TASK_TARGET_TARGET: '', TECK_ORCA_HEAVY_TEST: '', ...env },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trimEnd().split(/\r?\n/);
}

test('bound MSBuild workers without changing application arguments or test CPUs', () => {
  for (const verb of ['build', 'restore', 'publish', 'pack', 'clean', 'msbuild']) {
    assert.deepEqual(launch([verb, 'a b.csproj', '-m:8']), ['', sdk, verb, '-m:2', 'a b.csproj']);
  }
  assert.deepEqual(launch(['build', '/MaxCpuCount:1']), ['', sdk, 'build', '-m:1']);
  assert.deepEqual(launch(['--version']), ['', sdk, '--version']);
  for (const verb of ['run', 'test']) {
    assert.deepEqual(launch([verb, '--', '-m:9', 'tests/e2e/data']), ['2', sdk, verb, '-e', 'DOTNET_PROCESSOR_COUNT=', '--', '-m:9', 'tests/e2e/data']);
    assert.deepEqual(launch([verb, '--no-build']), ['', sdk, verb, '--no-build']);
  }
});

test('Nx and direct integration and E2E launches share a lock without blocking nested commands or units', () => {
  const cmd = ['test', '--no-build'];
  for (const target of ['test:integration', 'test:e2e', 'test:kubernetes']) {
    assert.deepEqual(launch(cmd, { NX_TASK_TARGET_TARGET: target }), ['', ...lock, sdk, ...cmd]);
  }
  for (const dir of ['integration', 'e2e/web', 'unit']) {
    const args = ['run', '--no-build', '--project', 'tests/' + dir + '/Demo.csproj'];
    assert.deepEqual(launch(args), ['', ...(dir === 'unit' ? [] : lock), sdk, ...args]);
    assert.deepEqual(launch(args, { TECK_ORCA_HEAVY_TEST: '1' }), ['', sdk, ...args]);
  }
});
