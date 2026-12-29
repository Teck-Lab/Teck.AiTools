import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('the worker image leaves KIND mode to the checkout or operator', () => {
  const image = readFileSync(new URL('../container/Container.Dockerfile', import.meta.url), 'utf8');
  assert.doesNotMatch(image, /\bTECK_KIND_MODE=/);
});

test('the worker rejects a leaked preview connector credential before setup', { skip: process.platform !== 'linux' }, () => {
  const script = readFileSync(new URL('../container/worker-init.sh', import.meta.url), 'utf8');
  for (const name of ['TUNNEL_TOKEN', 'MULTICA_PREVIEW_TUNNEL_TOKEN']) {
    const result = spawnSync('/bin/sh', ['-s'], {
      input: script, encoding: 'utf8', env: { PATH: '/nonexistent', [name]: 'test' },
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Only the preview connector/);
    assert.doesNotMatch(result.stderr, /test/);
  }
});

test('worker startup waits for sidecars only on the full worker', { skip: process.platform !== 'linux' }, t => {
  const home = mkdtempSync(join(tmpdir(), 'multica-worker-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  mkdirSync(join(home, 'multica_workspaces'));
  const instructions = readFileSync(new URL('../kits/multica/workspaces-AGENTS.md', import.meta.url), 'utf8');
  writeFileSync(join(home, 'workspaces-AGENTS.md'), instructions);
  const installed = join(home, 'multica_workspaces', 'AGENTS.md');
  const script = readFileSync(new URL('../container/worker.sh', import.meta.url), 'utf8')
    .replaceAll('/usr/local/share/teck-multica', '$HOME')
    .replaceAll('/usr/local/lib/teck-multica', '$HOME');
  writeFileSync(join(home, 'storage.sh'), readFileSync(new URL('../kits/multica/storage.sh', import.meta.url)));
  const stub = (name, body) => writeFileSync(join(home, name), '#!/bin/sh\n' + body + '\n', { mode: 0o755 });
  stub('curl', 'echo "$*" >> "$HOME/probes"');
  stub('node', 'echo "render $*"');
  stub('worker-resources.sh', 'exit 0');
  stub('multica', `
    echo "$*"
    if [ "$1" = daemon ]; then
      echo "sidecars=$DOCKER_HOST$AGENT_BROWSER_CDP$AGENT_BROWSER_PIN_TAB$TECK_KIND_MODE"
      echo "keys=$LITELLM_API_KEY,$HINDSIGHT_API_TOKEN"
      echo "limits=$MULTICA_DAEMON_MAX_CONCURRENT_TASKS,$NX_PARALLEL,$TECK_HEAVY_TEST_LOCK"
    fi`);
  const start = (mode, concurrency = '') => spawnSync('sh', ['-s'], {
    input: script, encoding: 'utf8',
    env: {
      PATH: home + ':/usr/bin:/bin', HOME: home, MULTICA_WORKER_MODE: mode,
      MULTICA_DAEMON_MAX_CONCURRENT_TASKS: concurrency,
      AGENT_OFFICE_CONFIG: join(home, 'no-producer.json'),
      MULTICA_APP_URL: 'https://app.example', MULTICA_SERVER_URL: 'http://worker-credentials:8080',
      MULTICA_DAEMON_DEVICE_NAME: 'Test runtime', DOCKER_HOST: 'socket', AGENT_BROWSER_CDP: '9222',
      AGENT_BROWSER_PIN_TAB: '1', TECK_KIND_MODE: 'sandbox',
    },
  });
  const leader = start('leader');
  assert.equal(leader.status, 0, leader.stderr);
  assert.equal(readFileSync(installed, 'utf8'), instructions);
  assert.ok(leader.stdout.includes('render ' + home + '/configure-omp.mjs'));
  assert.match(leader.stdout, /daemon start .*--device-name Test runtime .*--runtime-name OMP Leader --max-concurrent-tasks 1$/m);
  assert.match(leader.stdout, /^sidecars=$/m);
  assert.match(leader.stdout, /^keys=proxy-managed,proxy-managed$/m);
  assert.match(leader.stdout, /^limits=,,$/m);
  const invalid = start('typo');
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /MULTICA_WORKER_MODE/);
  assert.equal(invalid.stdout, '');
  writeFileSync(installed, 'outdated workspace instructions');
  const worker = start(undefined);
  assert.equal(worker.status, 0, worker.stderr);
  assert.equal(readFileSync(installed, 'utf8'), instructions);
  assert.match(worker.stdout, /daemon start .*--runtime-name OMP Docker$/m);
  assert.doesNotMatch(worker.stdout, /max-concurrent-tasks|render /);
  assert.match(worker.stdout, /^sidecars=socket92221sandbox$/m);
  const probes = readFileSync(join(home, 'probes'), 'utf8').trim().split('\n');
  assert.equal(probes.length, 2);
  assert.ok(worker.stdout.includes('limits=3,2,' + home + '/.local/state/teck-multica/heavy-tests.lock'));
  assert.match(start('worker', '2').stdout, /^limits=2,2,/m);
  assert.match(probes[0], /9222\/json\/version/);
  assert.match(probes[1], /docker\.sock .*_ping/);
});
