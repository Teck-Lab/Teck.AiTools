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
  const script = [
    'function git { echo "$IN_REPO"; }',
    'function exec {',
    '  test "$DOTNET_CLI_USE_MSBUILD_SERVER" = 1 || exit 42',
    '  printf "%s\\n" "${DOTNET_PROCESSOR_COUNT:-}" "$@"',
    '  if [[ -n ${CustomAfterMicrosoftCommonTargets:-} ]]; then echo "$CustomAfterMicrosoftCommonTargets"; fi',
    '  exit 0',
    '}',
    launcher.replace('cache=/opt/teck-build-cache/agent.targets', 'cache=/bin/bash'),
  ].join('\n');
  const result = spawnSync(bash, ['--noprofile', '--norc', '-c', script, 'dotnet', ...args], {
    encoding: 'utf8', env: { ...process.env, BASH_ENV: '', DOTNET_PROCESSOR_COUNT: '',
      DOTNET_CLI_USE_MSBUILD_SERVER: '1', TECK_HEAVY_TEST_LOCK: '',
      NX_TASK_TARGET_TARGET: '', TECK_ORCA_HEAVY_TEST: '', IN_REPO: 'false',
      CI: '', GITHUB_ACTIONS: '', TF_BUILD: '', ContinuousIntegrationBuild: '',
      TECK_DOTNET_BUILD_CACHE: '', CustomAfterMicrosoftCommonTargets: '', ChilliCreamBuildCacheEnabled: '', ...env },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trimEnd().split(/\r?\n/);
}

test('ordinary Git builds automatically register the cache only for this invocation', () => {
  const repo = { IN_REPO: 'true' };
  assert.deepEqual(launch(['build', 'Demo.csproj', '-m:1'], repo),
    ['', sdk, 'build', '-m:1', '-graph', 'Demo.csproj', '/bin/bash']);
  for (const env of [{ CI: 'true' }, { TECK_DOTNET_BUILD_CACHE: '0' }, { ChilliCreamBuildCacheEnabled: 'false' }]) {
    assert.deepEqual(launch(['build'], { ...repo, ...env }), ['', sdk, 'build', '-m:2']);
  }
  for (const flag of ['-graph:false', '--no-incremental', '-t:Custom', '-p:ContinuousIntegrationBuild=true']) {
    assert.deepEqual(launch(['build', flag], repo), ['', sdk, 'build', '-m:2', flag]);
  }
  for (const verb of ['test', 'run', 'publish', 'restore', 'clean', 'pack', 'msbuild']) {
    assert.deepEqual(launch([verb], repo), launch([verb]));
  }
});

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
