// Exercise the exact skill command with the real CLI against a loopback-only fake.
// No API token, live server, GitHub records or Multica workers are involved.
import assert from 'node:assert/strict';
import { spawnSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';

const cli = process.argv[2] || 'multica';
const skill = readFileSync(new URL('../runtime/omp/skills/orca-multica-handoff/SKILL.md', import.meta.url), 'utf8');
const prefix = 'MULTICA_TOKEN="${MULTICA_BOOTSTRAP_PAT:?Missing Docker Multica binding}" MULTICA_SERVER_URL=https://multica.tecklab.dk multica ';
const create = skill.split(/\r?\n/).find(line => line.startsWith(prefix + 'issue create '));
const command = create?.slice(prefix.length).match(/^(issue create .*?) < "\$brief"$/)?.[1];
assert.ok(command);
const version = spawnSync(cli, ['version'], { encoding: 'utf8' });
assert.match(version.stdout + version.stderr, /0\.17\.4/);
const workspace = randomUUID(), token = 'mul_' + randomUUID();
const values = { project_id: randomUUID(), squad_id: randomUUID(), title: 'Orca handoff smoke' };
const brief = 'Test branch and SHA\nRemaining work and evidence';
const requests = [];
const server = createServer(async (req, res) => {
  assert.equal(req.headers.authorization, 'Bearer ' + token);
  const path = req.url.split('?')[0];
  res.setHeader('content-type', 'application/json');
  if (req.method === 'GET') {
    assert.ok(['/api/workspaces/' + workspace + '/members','/api/agents','/api/squads'].includes(path));
    res.end(JSON.stringify(path === '/api/squads' ? [{ id: values.squad_id, name: 'Coordination' }] : []));
    return;
  }
  assert.equal(req.method, 'POST');
  assert.equal(path, '/api/issues');
  let body = '';
  for await (const part of req) body += part;
  requests.push(JSON.parse(body));
  res.end(JSON.stringify({ id: randomUUID(), identifier: 'TEST-1', title: values.title }));
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const args = command.split(' ').map(arg => arg.startsWith('"$') ? values[arg.slice(2, -1)] : arg);
  const child = spawn(cli, ['--profile', 'orca-smoke-' + randomUUID(), ...args], {
    timeout: 15000, env: { PATH: process.env.PATH, HOME: process.env.HOME, SystemRoot: process.env.SystemRoot,
      USERPROFILE: process.env.USERPROFILE, APPDATA: process.env.APPDATA, MULTICA_TOKEN: token,
      MULTICA_SERVER_URL: 'http://127.0.0.1:' + server.address().port, MULTICA_WORKSPACE_ID: workspace }
  });
  const result = once(child, 'close');
  child.stdin.end(brief);
  child.stdout.resume();
  child.stderr.pipe(process.stderr);
  assert.equal((await result)[0], 0);
  assert.deepEqual(requests, [{ project_id: values.project_id, assignee_id: values.squad_id, assignee_type: 'squad',
    title: values.title, description: brief, status: 'todo' }]);
  console.log('Verified one standalone issue for the remote squad with the original brief.');
} finally {
  server.close();
}
