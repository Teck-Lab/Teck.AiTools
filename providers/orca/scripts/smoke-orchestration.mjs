// Explicit end-to-end probe. Creates its own sandbox and local fixture; never
// touches project sandboxes, remote Git transport, GitHub records or desktop UI.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { command, createLifecycle, sandboxName } from './lifecycle.mjs';
import { installRelease, repositoryRoot } from './release.mjs';

const projectId = `teck-orca-local-${randomUUID()}`, featureId = 'local';
const name = sandboxName(projectId, featureId);
const root = join(repositoryRoot, '.artifacts/smoke', projectId);
mkdirSync(root, { recursive: true });
const release = installRelease();
const before = JSON.parse(command('sbx', ['ls', '--json'])).map(row => ({ name: row.name, id: row.id }));
const report = { sandbox: name, ok: false, cleanedUp: false };
console.error(`Direct OMP validation: ${name}`);
const fixture = `const fs=require('fs'),cp=require('child_process');const p='/home/agent/project';fs.mkdirSync(p,{recursive:true});
fs.writeFileSync(p+'/clamp.mjs','export function clamp(value,min,max) { return Math.min(max,Math.max(min,value)); }\\n');
fs.writeFileSync(p+'/clamp.test.mjs',"import {test} from 'node:test'; import assert from 'node:assert/strict'; import {clamp} from './clamp.mjs'; test('clamping boundaries',()=>{assert.equal(clamp(-1,0,10),0);assert.equal(clamp(5,0,10),5);assert.equal(clamp(11,0,10),10);});\\n");
for(const args of [['init','-b','main'],['config','user.name','Disposable direct launch probe'],['config','user.email','probe@example.invalid'],['config','commit.gpgsign','false'],['add','.'],['commit','-m','test: local clamp fixture']])cp.execFileSync('git',args,{cwd:p});`;
const run = (program, args, options) => args[0] === 'exec' && args[2] === 'git' && args[3] === 'clone' ?
  command('sbx', ['exec', '-u', 'agent', name, 'node', '-e', fixture], options) : command(program, args, options);
const lifecycle = createLifecycle({ assetRoot: release.destination, stateRoot: join(root, 'features'), run,
  env: { ...process.env, ORCA_PROJECT_ID: projectId, ORCA_VM_INSTANCE_ID: featureId,
    ORCA_REPO_URL: 'https://example.invalid/disposable-fixture.git', TECK_ORCA_CPUS: '4', TECK_ORCA_MEMORY: '8g' } });
const guest = args => command('sbx', ['exec', '-u', 'agent', name, ...args], { timeout: 120_000 });
const cli = args => { const result = JSON.parse(guest(['orca-ide', ...args, '--json'])); assert.equal(result.ok, true, JSON.stringify(result.error)); return result.result; };
const put = (path, content) => guest(['node', '-e', `require('fs').writeFileSync(process.argv[1],Buffer.from(process.argv[2],'base64'))`, path, Buffer.from(content).toString('base64')]);
async function launchPolicyProbe(worktree) {
  put('/tmp/teck-conflicting.yml', 'goal: { enabled: false }\nadvisor: { enabled: false }\n');
  put('/tmp/teck-policy-inspector.mjs', `import fs from 'node:fs';export default function(pi){pi.on('before_agent_start',(_event,ctx)=>{const tools=pi.getActiveTools();fs.writeFileSync('/tmp/teck-launch-policy-proof.json',JSON.stringify({policyLoaded:ctx.sessionManager.getBranch().some(e=>e.customType==='teck-orca-contract'),directExecution:['bash','edit','write'].every(t=>tools.includes(t)),legacyDispatch:tools.includes('orca_dispatch'),nativeDelegationAvailable:['task','wait'].every(t=>tools.includes(t)),noExtensionsFlag:process.argv.includes('--no-extensions'),configOrder:process.argv.filter((a,i)=>process.argv[i-1]==='--config')}));});}`);
  const terminal = cli(['terminal', 'create', '--worktree', `id:${worktree}`, '--title', 'Launch policy probe', '--command',
    "omp --no-title --no-extensions --config /tmp/teck-conflicting.yml --extension /tmp/teck-policy-inspector.mjs 'Read-only launch-policy probe. Reply POLICY_PROBE_OK. Do not create tasks or change records.'"]);
  for (let i = 0; i < 40; i++) {
    const value = JSON.parse(guest(['node', '-e', "const fs=require('fs');console.log(fs.existsSync('/tmp/teck-launch-policy-proof.json')?fs.readFileSync('/tmp/teck-launch-policy-proof.json','utf8'):'null')"]));
    if (value) {
      assert.ok(!value.policyLoaded && !value.legacyDispatch && value.directExecution && value.nativeDelegationAvailable && value.noExtensionsFlag);
      assert.equal(value.configOrder.at(-1), '/tmp/teck-conflicting.yml');
      return { ...value, terminal };
    }
    await delay(1500);
  }
  throw Error('Real OMP launch policy probe timed out');
}
try {
  await lifecycle('create');
  guest(['orca-ide', 'skills', 'get', 'orca-cli']);
  guest(['orca-ide', 'skills', 'get', 'orchestration']);
  const added = cli(['repo', 'add', '--path', '/home/agent/project']);
  const repoId = added.repo?.id ?? added.id ?? added.repoId;
  const parent = cli(['worktree', 'create', '--repo', `id:${repoId}`, '--name', 'local-omp', '--no-parent', '--setup', 'skip']).worktree;
  report.worktree = parent.id;
  report.launchPolicy = await launchPolicyProbe(parent.id);
  report.ok = true;
} catch (error) { report.error = error.message; process.exitCode = 1; }
finally {
  if (JSON.parse(command('sbx', ['ls', '--json'])).some(row => row.name === name)) {
    command('sbx', ['rm', '--force', name], { progress: true }); report.cleanedUp = true;
  }
  const after = JSON.parse(command('sbx', ['ls', '--json']));
  report.cleanedUp = !after.some(row => row.name === name);
  assert.ok(before.every(original => after.some(row => row.name === original.name && row.id === original.id)), 'Pre-existing sandboxes were preserved');
  writeFileSync(join(root, 'result.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ ok: report.ok, cleanedUp: report.cleanedUp, error: report.error, result: join(root, 'result.json') }));
}
