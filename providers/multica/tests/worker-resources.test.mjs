import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';

const linux = { skip: process.platform !== 'linux', timeout: 15000 };
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'worker-limits-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = (name, body) => writeFileSync(join(dir, name), body, { mode: 0o700 });
  const run = script => {
    const result = spawnSync('bash', ['-euc', script], {
      cwd: dir, timeout: 10000, encoding: 'utf8',
      env: { PATH: dir + ':/usr/bin:/bin', TECK_HEAVY_TEST_LOCK: join(dir, 'slot') },
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  return { dir, file, run };
}

test('two worktrees share one heavy slot while units, nested calls and builds continue', linux, t => {
  const { dir, file, run } = fixture(t);
  const launcher = readFileSync(new URL('../../../shared/kits/workflow/dotnet.sh', import.meta.url), 'utf8');
  file('dotnet', launcher.replace('sdk=/usr/share/dotnet/dotnet', 'sdk=' + dir + '/sdk'));
  file('sdk', `#!/bin/bash
set -eu
case "$1" in
  build) test "$2" = -m:2 ;;
  test)
    test "$DOTNET_CLI_USE_MSBUILD_SERVER" = 1
    test "$TECK_HEAVY_TEST_HELD" = 1
    dotnet build
    dotnet run --no-build --project tests/integration/Child.csproj
    touch ../entered
    while [ ! -e ../release ]; do sleep 0.02; done ;;
  run)
    if [ "$PWD" = "$(dirname "$TECK_HEAVY_TEST_LOCK")/b" ]; then
      if [ "\${TECK_HEAVY_TEST_HELD:-}" = 1 ]; then touch ../second; exit 13; fi
      touch ../unit
    fi ;;
esac
`);
  run(`
    export DOTNET_CLI_USE_MSBUILD_SERVER=1
    mkdir a b
    (cd a && NX_TASK_TARGET_TARGET=test:integration dotnet test --project Example.csproj) &
    first=$!
    for i in {1..100}; do test ! -f entered || break; sleep .02; done
    test -f entered
    (cd b && dotnet run --project tests/e2e/web/Example.csproj) &
    second=$!
    (cd b && dotnet run --project tests/unit/Example.csproj)
    test -f unit
    sleep .1
    kill -0 "$second"
    test ! -f second
    touch release
    wait "$first"
    status=0
    wait "$second" || status=$?
    test "$status" = 13
    test -f second
    flock -n slot true
  `);
});

test('memory diagnostics distinguish missing swap and report aggregate usage only', linux, t => {
  const { dir, file, run } = fixture(t);
  const script = readFileSync(new URL('../container/worker-resources.sh', import.meta.url), 'utf8');
  file('sample', script.replace('cg=/sys/fs/cgroup', 'cg=' + dir));
  file('memory.events', 'max 5\noom 3\noom_kill 2\n');
  file('memory.swap.max', '0');
  file('docker', '#!/bin/sh\necho "2MiB / 3GiB"\necho "1GiB / 3GiB"\n');
  const log = run('flock slot ./sample --once');
  assert.match(log, /slot=busy/);
  assert.match(log, /swap=disabled/);
  assert.match(log, /oom_kill=2/);
  assert.match(log, /nested_containers=2 nested_bytes=1075838976/);
  file('docker', '#!/bin/sh\necho private-output >&2; exit 1\n');
  const unavailable = run('./sample --once');
  assert.match(unavailable, /nested_bytes=unknown/);
  assert.doesNotMatch(unavailable, /private-output/);
});
