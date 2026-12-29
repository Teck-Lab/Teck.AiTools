import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { releaseLock } from '../../scripts/package-aitools-plugin.mjs';
import { registry, setDescriptor } from '../../scripts/oci-release.mjs';
import { kitNames } from '../../scripts/kit-source.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { prepareProject, sandboxName, sshInstructions } from '../src/provider.mjs';
import { createLifecycle } from '../src/recipe.mjs';
import { nativeEnvironment, installationScript } from '../src/configuration.mjs';

function fixture(t) {
  const stateRoot = mkdtempSync(join(tmpdir(), 'teck-native-ssh-test-'));
  t.after(() => rmSync(stateRoot, { recursive: true, force: true }));
  const project = { id: 'github:example/project', name: 'Project', cloneUrl: 'https://github.com/example/project.git', cpus: 8, memory: '16g' };
  const name = sandboxName(project.id), rows = new Map(), calls = [];
  let generation = 0;
  const run = async (program, args,options) => {
    calls.push({ program, args,options });
    if (program === 'ssh' && args[0] === '-G') return 'user _default_user_\nproxycommand sbx ssh proxy %n\n';
    if (program === 'sbx' && args[0] === 'ls') return JSON.stringify([...rows.values()]);
    if (args.includes('curl')) return '200';
    if (program === 'sbx' && args[0] === 'create') {
      const requested = args[args.indexOf('--name') + 1];
      rows.set(requested, { name: requested, id: `vm-${++generation}` });
    }
    return '';
  };
  const options = { project, stateRoot, assetRoot: stateRoot, run, resolveKits: () => ({kind:'source-development',args:['fixture-workload','--kit','fixture-credentials']}), configure: async () => calls.push({ program: 'configure', args: [] }), ensureBuilder: async () => {}, syncName: async () => {}, syncPolicy: async () => {}, prepareKubernetesHost: async () => calls.push({ program: 'prepare-kubernetes-host', args: [] }) };
  return { project, name, rows, calls, options, stateRoot, run };
}

test('recipe streams safe stages and Docker progress without forwarding the CLI transcript', async t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 0 });
  const f = fixture(t), lines = [];
  const lifecycle = createLifecycle({
    env: { ORCA_PROJECT_ID: f.project.id, ORCA_VM_INSTANCE_ID: 'new' },
    projects: [f.project], stateRoot: f.stateRoot, log: line => lines.push(line),
    provision: opts => prepareProject({ ...opts, ...f.options, run: async (program, args, options) => {
      if (args[0] === 'create') {
        assert.ok(!args.includes('--no-progress'));
        options.log('registry private-data\n\x1b[32mDownloa');
        options.log('ding 32% 32 MiB / 100 MiB 4 MiB/s\x1b[0m\r');
        assert.match(lines.at(-1), /Image download · 32% · 32 MiB \/ 100 MiB · 4 MiB\/s/);
        const count = lines.length;
        options.log('Extracting 23%\rDownloading 40%\r'.repeat(100));
        assert.equal(lines.length, count);
        t.mock.timers.tick(5000);
        options.log('Extracting 44% private-data\n');
      }
      return f.run(program, args, options);
    } })
  });
  const result = await lifecycle('create');
  assert.equal(result.connection.type, 'ssh');
  assert.match(lines.join(''), /Image extraction · 44%[\s\S]+Starting the new VM[\s\S]+project checkout[\s\S]+Checking SSH[\s\S]+VM ready/);
  assert.doesNotMatch(lines.join(''), /private-data|proxycommand|\x1b/);
  assert.ok(lines.every(line => /^\[\d+s\] .*\n$/.test(line)));
});

test('one sandbox per project ID, even when two projects have the same display name', async t => {
  const f = fixture(t);
  const first = await prepareProject(f.options);
  const second = await prepareProject({ ...f.options, project: { ...f.project, id: 'github:other/project',
    cloneUrl: 'https://github.com/other/project.git' } });
  assert.notEqual(first.sandboxName, second.sandboxName);
  assert.notEqual(first.sandboxId, second.sandboxId);
  assert.equal((await prepareProject(f.options)).sandboxId, first.sandboxId);
  assert.equal(f.rows.size, 2);
  assert.equal(f.calls.filter(c => c.program === 'sbx' && c.args[0] === 'create').length, 2);
});

test('concurrent preparation creates one separate project sandbox without custom Orca pairing', async t => {
  const f = fixture(t);
  const [first, second] = await Promise.all([prepareProject(f.options), prepareProject(f.options)]);
  assert.equal(first.sandboxId, second.sandboxId);
  assert.match(first.sandboxName, /^teck-orca-ssh-[a-f0-9]{12}$/);
  const creations = f.calls.filter(c => c.program === 'sbx' && c.args[0] === 'create');
  assert.equal(creations.length, 1);
  assert.equal(f.calls.filter(c => c.args.includes('--enable') && c.args.includes('/usr/local/lib/teck-orca/swap.sh')).length, 1);
  assert.ok(creations[0].args.includes('16g'));
  assert.ok(creations[0].args.includes('8'));
  assert.ok(!creations[0].args.some(a => /orcad|ORCA_USER_DATA|--publish/.test(a)));
  assert.equal(f.calls.filter(c => c.args.includes('clone')).length, 1);
  assert.equal(f.calls.filter(c => c.program === 'configure').length, 1);
  assert.ok(!f.calls.some(c => c.program === 'orca' || c.args.some(a => /pairing|manage-daemon/.test(a))));
  assert.equal(first.phase, 'ready');
  assert.match(sshInstructions(first), /_default_user_/);
  assert.match(sshInstructions(first), /\/home\/agent\/project/);
});

test('a ready sandbox is reused without overwriting OMP settings or cloning again', async t => {
  const f = fixture(t);
  await prepareProject(f.options);
  f.calls.length = 0;
  await prepareProject(f.options);
  assert.ok(f.calls.some(c => c.program === 'ssh' && c.args.includes(`${f.name}.sbx`)));
  assert.ok(!f.calls.some(c => c.program === 'configure' || c.args.includes('clone') || c.args[0] === 'create'));
});

test('shared Kubernetes prerequisites run on creation and reuse even when managed KIND is disabled', async t => {
  const f = fixture(t);
  await prepareProject(f.options);
  assert.ok(f.calls.findIndex(c => c.program === 'prepare-kubernetes-host') > f.calls.findIndex(c => c.args[0] === 'run'));
  assert.ok(f.calls.findIndex(c => c.program === 'prepare-kubernetes-host') < f.calls.findIndex(c => c.program === 'ssh' && c.args[0] === '-T'));
  f.calls.length = 0;
  await prepareProject(f.options);
  assert.equal(f.calls.filter(c => c.program === 'prepare-kubernetes-host').length, 1);
  assert.ok(!f.calls.some(c => c.args[0] === 'create' || c.program === 'configure'));
});

test('failed shared device preparation cannot report a new sandbox ready', async t => {
  const f = fixture(t);
  await assert.rejects(prepareProject({ ...f.options, prepareKubernetesHost: async () => { throw Error('Invalid kmsg device'); } }), /Invalid kmsg device/);
  const state = JSON.parse(readFileSync(join(f.stateRoot, f.name, 'state.json')));
  assert.notEqual(state.phase, 'ready');
  assert.ok(!f.calls.some(c => c.program === 'ssh' && c.args[0] === '-T'));
});

test('a failed swap activation is visible and retry uses the same VM', async t => {
  const f = fixture(t);
  await assert.rejects(prepareProject({ ...f.options, run: async (program, args, options) => {
    if (args.includes('/usr/local/lib/teck-orca/swap.sh')) throw Error('swap unavailable');
    return f.run(program, args, options);
  } }), /swap unavailable/);
  assert.equal(f.calls.some(c => c.args.includes('clone')), false);
  const ready = await prepareProject(f.options);
  assert.equal(ready.phase, 'ready');
  assert.equal(f.calls.filter(c => c.args[0] === 'create').length, 1);
});

test('enabled project starts guest Kubernetes without blocking SSH on bootstrap failure',async t=>{
  const f=fixture(t);let starts=0;
  const options={...f.options,project:{...f.project,kubernetes:'workspace'},startCluster:async()=>{starts++;throw Error('Bootstrap fixture failure');}};
  const result=await prepareProject(options);
  assert.equal(result.phase,'ready');assert.equal(starts,1);
  const creation=f.calls.find(c=>c.program==='sbx'&&c.args[0]==='create');
  assert.equal(creation.options?.env?.DOCKER_SANDBOXES_DOCKER_SIZE,'60g');
  assert.equal(creation.options?.env?.DOCKER_SANDBOXES_ROOT_SIZE,'30g');
  await prepareProject(options);assert.equal(starts,2);
  assert.equal(f.calls.some(c => c.args.includes('/usr/local/lib/teck-orca/swap.sh')), false);
  await assert.rejects(prepareProject({...options,project:{...f.project,kubernetes:'full'}}),/Kubernetes/);
});

test('unowned, replaced, renamed, and unreadable inventories never cause adoption or deletion', async t => {
  const f = fixture(t);
  f.rows.set(f.name, { name: f.name, id: 'foreign' });
  await assert.rejects(prepareProject(f.options), /unowned/i);
  f.rows.clear();
  const original = await prepareProject(f.options);
  f.rows.set(f.name, { name: f.name, id: 'foreign' });
  await assert.rejects(prepareProject(f.options), /identity/i);
  f.rows.clear();
  f.rows.set('renamed', { name: 'renamed', id: original.sandboxId });
  await assert.rejects(prepareProject(f.options), /another name/i);
  for (const inventory of ['{}', 'not-json', '[{"name":"bad"}]']) {
    await assert.rejects(prepareProject({ ...f.options, run: (program, args) => args[0] === 'ls' ? inventory : f.run(program, args) }));
  }
  assert.ok(!f.calls.some(c => ['rm', 'stop'].includes(c.args[0])));
});

test('explicit preparation after manual deletion archives ownership and creates one replacement', async t => {
  const f = fixture(t), first = await prepareProject(f.options);
  f.rows.clear();
  const [a, b] = await Promise.all([prepareProject(f.options), prepareProject(f.options)]);
  assert.notEqual(a.sandboxId, first.sandboxId);
  assert.equal(a.sandboxId, b.sandboxId);
  assert.ok(existsSync(join(f.stateRoot, f.name, 'retired')));
  assert.match(sshInstructions(a), /Run on/);
});

test('host opt-in binds GitHub before clone on each new VM, never on a ready VM', async t => {
  const f = fixture(t);
  writeFileSync(join(f.stateRoot, 'github.json'), '["Example/Project"]');
  await prepareProject(f.options);
  await prepareProject(f.options);
  f.rows.clear();
  await prepareProject(f.options);
  const events = f.calls.filter(c=>c.args[0]==='secret'||c.args.includes('clone'));
  assert.deepEqual(events.map(c=>c.args.includes('clone')?'clone':c.args[1]),['ls','set','clone','ls','set','clone']);
  for (const c of events.filter(c=>c.args[1]==='set')) {
    assert.deepEqual(c.args,['secret','set','github','--sandbox',f.name,'--command','gh auth token --hostname github.com','--no-input']);
  }
});

test('a stale revocation on a new binding is repaired once before cloning', async t => {
  const f = fixture(t);
  writeFileSync(join(f.stateRoot, 'github.json'), '["example/project"]');
  let bound = false;
  const responses = ['401', '200'];
  await prepareProject({ ...f.options, run: async (program, args, options) => {
    const result = await f.run(program, args, options);
    if (args.includes('curl')) {
      assert.equal(args.at(-1), 'https://github.com/example/project.git/info/refs?service=git-receive-pack');
      return responses.shift();
    }
    if (args[0] === 'secret' && args[1] === 'ls') return bound ? 'github' : '';
    if (args[0] === 'secret') bound = args[1] === 'set';
    return result;
  } });
  const events = f.calls.map(c => c.args).filter(a => a[0] === 'secret' || a.includes('curl') || a.includes('clone'));
  assert.deepEqual(events.map(a => a[0] === 'secret' ? a[1] : a[4]), ['ls','set','curl','ls','rm','set','curl','sh']);
  assert.deepEqual(events[4], ['secret','rm','github','--sandbox',f.name,'--force']);
});

test('never reset existing credentials, retry other failures or loop on 401', async t => {
  for (const [existing, response, resets] of [[true, '401', 0], [false, '403', 0], [false, '401', 1]]) {
    const f = fixture(t);
    writeFileSync(join(f.stateRoot, 'github.json'), '["example/project"]');
    let bound = existing;
    await assert.rejects(prepareProject({ ...f.options, run: async (program, args, options) => {
      const result = await f.run(program, args, options);
      if (args.includes('curl')) return response;
      if (args[0] === 'secret' && args[1] === 'ls') return bound ? 'github' : '';
      if (args[0] === 'secret') bound = args[1] === 'set';
      return result;
    } }), new RegExp('HTTP ' + response));
    assert.equal(f.calls.filter(c => c.args[1] === 'rm').length, resets);
    assert.equal(f.calls.filter(c => c.args.includes('curl')).length, resets + 1);
    assert.ok(!f.calls.some(c => c.args.includes('clone')));
  }
});

test('a replaced VM or removed binding cancels credential recovery', async t => {
  for (const change of ['vm', 'binding']) {
    const f = fixture(t);
    writeFileSync(join(f.stateRoot, 'github.json'), '["example/project"]');
    let bound = false;
    await assert.rejects(prepareProject({ ...f.options, run: async (program, args, options) => {
      const result = await f.run(program, args, options);
      if (args[0] === 'secret' && args[1] === 'set') bound = true;
      if (args[0] === 'secret' && args[1] === 'ls') return bound ? 'github' : '';
      if (args.includes('curl')) {
        if (change === 'vm') f.rows.get(f.name).id = 'replacement';
        else bound = false;
        return '401';
      }
      return result;
    } }), /changed during setup/);
    assert.ok(!f.calls.some(c => c.args[1] === 'rm'));
  }
});

test('no automatic credentials outside trusted host projects or over an existing secret', async t => {
  const f = fixture(t);
  await prepareProject(f.options);
  assert.ok(!f.calls.some(c=>c.args[0]==='secret'));
  writeFileSync(join(f.stateRoot, 'github.json'), '["example/project"]');
  await prepareProject(f.options);
  assert.ok(!f.calls.some(c=>c.args[0]==='secret'), 'ready VMs are not rebound');
  f.rows.clear();
  await prepareProject({...f.options,run:async (...args)=>{
    const result = await f.run(...args);
    return args[1][0]==='secret' && args[1][1]==='ls' ? 'github\n' : result;
  }});
  assert.ok(f.calls.some(c=>c.args[0]==='secret' && c.args[1]==='ls'));
  assert.ok(!f.calls.some(c=>c.args[1]==='set'));
});

test('a project ID cannot authorize a different GitHub origin', async t => {
  const f = fixture(t);
  writeFileSync(join(f.stateRoot, 'github.json'), '["example/project"]');
  await assert.rejects(prepareProject({...f.options, project:{...f.project,cloneUrl:'https://github.com/other/project.git'}}),/disagree/);
  assert.ok(!f.calls.some(c=>c.args[0]==='secret'||c.args.includes('clone')));
});

test('credential resolver failure stops before clone and retry keeps the original VM', async t => {
  const f = fixture(t);
  writeFileSync(join(f.stateRoot,'github.json'),'["example/project"]');
  await assert.rejects(prepareProject({...f.options,run:async (...args)=>{
    if(args[1][1]==='set') throw Error('private command diagnostics');
    return f.run(...args);
  }}),e=>/gh auth status/.test(e.message)&&!e.message.includes('private command diagnostics'));
  assert.ok(!f.calls.some(c=>c.args.includes('clone')));
  assert.equal((await prepareProject(f.options)).sandboxId,'vm-1');
});

test('interrupted initial setup can retry safely without deleting or duplicating the VM', async t => {
  const f = fixture(t);
  await assert.rejects(prepareProject({ ...f.options, configure: async () => { throw Error('Configuration failed'); } }), /Configuration failed/);
  const state = JSON.parse(readFileSync(join(f.stateRoot, f.name, 'state.json')));
  assert.equal(state.sandboxId, 'vm-1');
  assert.notEqual(state.phase, 'ready');
  const result = await prepareProject(f.options);
  assert.equal(result.sandboxId, 'vm-1');
  assert.equal(f.calls.filter(c => c.args[0] === 'create').length, 1);
  assert.ok(!f.calls.some(c => c.args[0] === 'rm'));
});

test('an old workspace cannot resume into a deleted or different project sandbox', async t => {
  const f = fixture(t), original = await prepareProject(f.options);
  f.rows.clear();
  await assert.rejects(prepareProject({ ...f.options, recreateMissing: false, expectedSandboxId: original.sandboxId }), /deleted/);
  assert.equal(existsSync(join(f.stateRoot, f.name, 'retired')), false);
  assert.equal(f.calls.filter(c => c.args[0] === 'create').length, 1);
  await prepareProject(f.options);
  await assert.rejects(prepareProject({ ...f.options, recreateMissing: false, expectedSandboxId: original.sandboxId }), /identity changed/);
});

test('invalid project/credentials/resources fail before any provider changes', async t => {
  const f = fixture(t);
  for (const patch of [{ id: '' }, { cloneUrl: 'https://token@github.com/example/project.git' }, { cpus: 0 }, { memory: 'unlimited' }]) {
    await assert.rejects(prepareProject({ ...f.options, project: { ...f.project, ...patch } }));
  }
  assert.equal(f.calls.length, 0);
});

test('OMP setup preserves Orca routing and exposes only proxy-managed credential placeholders', () => {
  const env = nativeEnvironment({ id: 'github:example/project' });
  assert.equal(env.NX_PARALLEL, '2');
  assert.equal(env.DOTNET_PROCESSOR_COUNT, undefined);
  assert.ok(!Object.keys(env).some(key => key.startsWith('ORCA_')));
  assert.equal(env.LITELLM_API_KEY, 'proxy-managed');
  assert.equal(env.TECK_ORCA_PROJECT_ID, 'github:example/project');
  assert.equal(env.PATH, undefined);
  const install = installationScript('/tmp/teck-native-ssh-test');
  assert.ok(!/ORCA_USER_DATA|\/opt\/teck-orcad|manage-daemon|ln .*\/orca\b/.test(install));
  assert.match(install, /omp-recovery\.sh/);
  assert.match(install, /\.omp\/agent/);
});

test('published creation verifies its immutable set and does not start a source builder', async t => {
  const f = fixture(t), reference = 'ghcr.io/teck-lab/teck-orca:0.8.0@sha256:' + 'a'.repeat(64);
  const kit = {kind:'published',reference,version:'0.8.0',digest:'sha256:'+'a'.repeat(64),verifyArgs:['kit','verify',reference,'--certificate-identity','fixture-ci']};
  const state = await prepareProject({...f.options,resolveKits:()=>kit,ensureBuilder:()=>{throw Error('No local builder allowed')}});
  const verify = f.calls.findIndex(c=>c.args[0]==='kit'&&c.args[1]==='verify');
  const create = f.calls.findIndex(c=>c.args[0]==='create');
  assert.ok(verify>=0&&verify<create);
  assert.equal(f.calls[create].args.at(-1),reference);
  assert.equal(f.calls[create].args.includes('--kit'),false);
  assert.equal(state.kitRelease.digest,kit.digest);
  f.calls.length=0;
  await prepareProject({...f.options,resolveKits:()=>{throw Error('Reuse must not resolve replacement kits')}});
  assert.ok(!f.calls.some(c=>c.args[0]==='kit'||c.args[0]==='create'));
  assert.equal(JSON.parse(readFileSync(join(f.stateRoot,f.name,'state.json'))).kitRelease.digest,kit.digest);
});

test('AiTools creation verifies the signed set before creation and supports reused components', async t => {
  const f = fixture(t);
  const sourceCommit = 'a'.repeat(40), componentCommit = 'b'.repeat(40);
  const digest = 'sha256:' + 'c'.repeat(64), tag = 'sha-' + componentCommit;
  const image = registry + ':sha-' + sourceCommit + '@' + digest;
  const descriptor = setDescriptor(tag, kitNames.map(name => ({ name, ref: registry + '/' + name + ':' + tag, digest })));
  const inputs = { descriptor, sourceCommit, componentCommit, image, version: '0.9.0' };
  for (const change of [{sourceCommit:componentCommit}, {componentCommit:sourceCommit}, {image:image.replace(registry,'other')},
    {descriptor:descriptor.replace('"set"', '"other"')}, {image:image.split('@')[0]}]) {
    assert.throws(() => releaseLock({...inputs,...change}));
  }
  const lock = releaseLock(inputs);
  const path = join(f.stateRoot, 'assets', 'kit-release.json');
  mkdirSync(join(f.stateRoot, 'assets'));
  const options = {...f.options, resolveKits:undefined, ensureBuilder:()=>assert.fail('unexpected builder')};
  writeFileSync(path, JSON.stringify(lock).replace('refs/heads/main','refs/heads/other'));
  await assert.rejects(prepareProject(options), /signing identity/);
  writeFileSync(path, JSON.stringify(lock));
  await assert.rejects(prepareProject({...options,run:(p,a,o)=>a[0]==='verify'?Promise.reject(Error('bad signature')):f.run(p,a,o)}), /bad signature/);
  assert.ok(!f.calls.some(c=>c.args[0]==='create'));
  assert.ok(!existsSync(join(f.stateRoot,f.name,'state.json')));
  await prepareProject(options);
  const call = f.calls.find(c=>c.args[0]==='verify');
  assert.match(call.program, /cosign(\.exe)?$/);
  assert.deepEqual(call.args, ['verify', image, '--certificate-identity',
    'https://github.com/Teck-Lab/Teck.AiTools/.github/workflows/publish-kits.yml@refs/heads/main',
    '--certificate-oidc-issuer', 'https://token.actions.githubusercontent.com']);
  const create = f.calls.find(c=>c.args[0]==='create');
  assert.ok(f.calls.indexOf(call)<f.calls.indexOf(create));
  assert.equal(create.args.at(-1),image);
});

test('unverified or missing published kits cannot create a sandbox or ownership record', async t => {
  const f = fixture(t);
  await assert.rejects(prepareProject({...f.options,resolveKits:()=>{throw Error('No published release')}}),/No published release/);
  const kit={kind:'published',reference:'fixture@sha256:'+'a'.repeat(64),version:'0.8.0',digest:'sha256:'+'a'.repeat(64),verifyArgs:['kit','verify','fixture']};
  await assert.rejects(prepareProject({...f.options,resolveKits:()=>kit,run:(p,a,o)=>a[0]==='kit'?Promise.reject(Error('Signature rejected')):f.run(p,a,o)}),/Signature rejected/);
  assert.ok(!f.calls.some(c=>c.args[0]==='create'));
  assert.equal(existsSync(join(f.stateRoot,f.name,'state.json')),false);
});
