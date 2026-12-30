import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { stageKitSources, kitNames } from '../scripts/kit-source.mjs';
const require = createRequire(import.meta.url);
const { parse } = require('../runtime/kubernetes/vendor/yaml/dist/index.js');
const source = fileURLToPath(new URL('..', import.meta.url));
const temporary = fn => {
  const dir = mkdtempSync(join(tmpdir(), 'teck-v3-kit-test-'));
  try { return fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
};
const allFiles = dir => readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? allFiles(join(dir, item.name)) : [join(dir, item.name)]);

test('isolated staging is deterministic and preserves canonical runtime assets', () => temporary(dir => {
  const first = stageKitSources({ destination: join(dir, 'one') });
  const second = stageKitSources({ destination: join(dir, 'two') });
  assert.deepEqual(first.provenance, second.provenance);
  assert.deepEqual(first.components.map(value => value.name), kitNames);
  for (const component of first.components) assert.ok(existsSync(component.descriptor));
  const workflow = parse(readFileSync(first.components.find(c=>c.name==='workflow').descriptor, 'utf8'));
  const steps = workflow.capabilities.find(c=>c.type.includes('/lifecycle@')).config.install;
  const owner = steps.findIndex(s=>s.user==='0' && s.command==='chown agent:agent /opt/teck-aspire /opt/teck-aspire/bin');
  assert.ok(owner >= 0);
  assert.ok(steps.findIndex(s=>s.user==='agent' && s.command.includes('aspire setup --non-interactive')) > owner);
  const canonical = readFileSync(join(source, 'runtime/kits/workload/install-devtools.mjs'), 'utf8');
  assert.match(canonical, /installKubernetesTools\(\{ lock \}\);/);
  const isolated = readFileSync(join(dir, 'one/devtools/assets/install-devtools.mjs'), 'utf8');
  assert.doesNotMatch(isolated, /installKubernetesTools\(\{ lock \}\);/);
  assert.match(isolated, /installDebugTools\(\{ lock \}\);/);
  assert.ok(existsSync(join(dir, 'one/kubernetes/assets/kubernetes-prerequisites.sh')));
  const boot = workflow.capabilities.find(c => c.type.includes('/lifecycle@')).config.startup;
  const swap = { command: '/bin/sh /usr/local/lib/teck-orca/swap.sh', user: '0' };
  const workloadDir = join(source, 'runtime/kits/workload');
  const workload = parse(readFileSync(join(workloadDir, 'workload.yaml'), 'utf8'));
  for (const hooks of [boot, workload.capabilities.find(c => c.type.includes('/lifecycle@')).config.startup]) {
    assert.equal(hooks.filter(hook => hook.command === swap.command && hook.user === swap.user).length, 1);
  }
  assert.deepEqual(readFileSync(join(dir, 'one/workflow/swap.sh')), readFileSync(join(workloadDir, 'swap.sh')));
  assert.deepEqual(readFileSync(join(dir, 'one/workflow/dotnet.sh')), readFileSync(join(workloadDir, 'dotnet.sh')));
  assert.deepEqual(readFileSync(join(dir, 'one/devtools/agent.targets')), readFileSync(join(workloadDir, 'agent.targets')));
  for (const dockerfile of [join(dir, 'one/devtools/devtools.dockerfile'), join(workloadDir, 'workload.dockerfile')]) {
    assert.ok(readFileSync(dockerfile, 'utf8').includes('COPY agent.targets /opt/teck-build-cache/agent.targets'));
  }
  for (const descriptor of [workflow, workload]) {
    const steps = descriptor.capabilities.find(c => c.type.includes('/lifecycle@')).config.install;
    assert.ok(steps.some(s => s.user === '0' && s.command.includes('/usr/local/lib/teck-orca/dotnet.sh /home/agent/.local/bin/dotnet')));
  }
  for (const dockerfile of [join(dir, 'one/workflow/workflow.dockerfile'), join(workloadDir, 'workload.dockerfile')]) {
    assert.match(readFileSync(dockerfile, 'utf8'), /COPY --chmod=0555 swap.sh \/usr\/local\/lib\/teck-orca\//);
    assert.match(readFileSync(dockerfile, 'utf8'), /COPY --chmod=0555 dotnet.sh \/usr\/local\/lib\/teck-orca\//);
  }
}));

test('Orca ships the LiteLLM profile and isolated helpers without Multica daemon permissions', () => temporary(dir => {
  const dest = join(dir, 'contexts');
  stageKitSources({ destination: dest });
  const read = path => readFileSync(join(dest, path), 'utf8');
  const omp = path => read('workflow/assets/omp/' + path);
  const config = parse(omp('config.yml'));
  const provider = parse(omp('models.yml')).providers.litellm;
  assert.equal(provider.apiKey, 'LITELLM_API_KEY');
  assert.equal(provider.models.find(m => m.id === 'deepseek-v4.1-flash').compat.sessionHeader, 'x-litellm-session-id');
  assert.equal(config.modelRoles.task, 'litellm/deepseek-v4.1-flash:max');
  assert.equal(config.modelRoles.judge, 'litellm/jev-1.14');
  assert.equal(config.task.isolation.enabled, true);
  assert.equal(config.task.eager, 'default');
  assert.ok(config.bash.patterns.every(rule => rule.approval === 'deny'));
  assert.ok(!existsSync(join(dest, 'workflow/assets/omp/agents/implementer.md')));
  for (const [agent, model, effort] of [
    ['implementation-worker', '@task', 'max'],
    ['senior-implementer', 'litellm/gpt-6.2-sol', 'high'],
    ['implementation-planner', 'litellm/gpt-6.2-sol', 'high'],
    ['technical-planner', '@slow', 'high'],
  ]) {
    const definition = parse(omp(`agents/${agent}.md`).split(/^---\r?$/m)[1]);
    assert.equal(definition.model, model, agent);
    assert.equal(definition['thinking-level'], effort, agent);
  }
  assert.equal(config.modelRoles.slow, 'litellm/gpt-6.3-astra');
  assert.match(read('litellm/litellm.yaml'), /proxyManaged: true/);
  assert.ok(!existsSync(join(dest, 'workflow/assets/omp/extensions/managed-publication.js')));
  for (const tool of ['multica', 'rtk', 'ovnfs', 'openspec', 'gitleaks', 'actionlint', 'terraform']) {
    assert.ok(read('workflow/workflow.dockerfile').includes('/' + tool));
    assert.ok(readFileSync(join(source, 'runtime/kits/workload/workload.dockerfile'), 'utf8').includes('/' + tool));
  }
}));

test('set components form one workload with unique features and satisfied dependencies', () => temporary(dir => {
  const staged = stageKitSources({ destination: join(dir, 'contexts') });
  const descriptors = staged.components.map(component => parse(readFileSync(component.descriptor, 'utf8')));
  assert.equal(descriptors.filter(value => value.kind === 'workload').length, 1);
  const features = new Map();
  for (const descriptor of descriptors) {
    assert.equal(descriptor.schemaVersion, '3');
    for (const feature of descriptor.provides ?? []) {
      const name = feature.split('@')[0];
      assert.equal(features.has(name), false, `Duplicate feature ${name}`);
      features.set(name, descriptor.displayName);
    }
  }
  for (const descriptor of descriptors) for (const dependency of descriptor.requires ?? []) assert.ok(features.has(dependency.split(' ')[0]), `Missing provider for ${dependency}`);
  for (const name of ['litellm', 'mcphub']) assert.equal(existsSync(join(dir, 'contexts', name, `${name}.dockerfile`)), false);
  for (const descriptor of descriptors) for (const capability of descriptor.capabilities ?? []) {
    if (capability.type !== 'com.docker.sandbox/lifecycle@1') continue;
    for (const hook of capability.config.install ?? []) assert.doesNotMatch(hook.command, /tar\s+-|curl|npm install/, 'Install hooks initialize state; builds install tools');
  }
}));

test('workflow has a complete relative-import closure without Agent Office', () => temporary(dir => {
  stageKitSources({ destination: join(dir, 'contexts') });
  const ownership = new Map();
  assert.ok(!kitNames.includes('office'));
  const root = join(dir, 'contexts', 'workflow', 'assets/omp');
  for (const file of allFiles(root)) {
    const relative = file.slice(root.length + 1).replaceAll('\\', '/');
    ownership.set(relative, file);
  }
  assert.ok(ownership.has('skills/orca-multica-handoff/SKILL.md'));
  for (const file of ownership.keys()) assert.doesNotMatch(file, /office/i);
  for (const [relative, file] of ownership) {
    if (!/\.(mjs|ts)$/.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const match of text.matchAll(/(?:from\s+|import\s*\()['"](\.[^'"]+)['"]/g)) {
      const imported = join(dirname(relative), match[1]).replaceAll('\\', '/');
      assert.ok(ownership.has(imported), `Missing relative import ${imported} from ${relative}`);
    }
  }
  const config = JSON.parse(readFileSync(join(dir, 'contexts/workflow/assets/omp/mcp.json')));
  assert.equal(config.mcpServers.agentoffice, undefined);
  assert.equal(config.mcpServers['github-projects'].enabled, false);
  assert.equal(ownership.has('extensions/orca-orchestration.mjs'), false);
  assert.ok(config.mcpServers.github && config.mcpServers.firecrawl);
}));

test('tool images export selected artifacts instead of OS trees or retired archives', () => {
  for (const name of ['omp', 'devtools', 'browser', 'kubernetes', 'workflow']) {
    const text = readFileSync(join(source, 'kits', name, `${name}.dockerfile`), 'utf8');
    assert.match(text, /FROM scratch/);
    assert.doesNotMatch(text, /COPY --from=\S+ \/ \/|base-runtime\.tar|runtime\.tar\.gz|sandbox-templates/);
  }
  const base = readFileSync(join(source, 'kits/base/base.dockerfile'), 'utf8');
  assert.match(base, /sbx\/shell-docker-image@sha256:[a-f0-9]{64}/);
  assert.match(base, /install-deps chromium/);
  assert.match(base, /npm install --global --prefix \/tmp\/teck-playwright/);
  assert.doesNotMatch(base, /\bnpx\b/, 'The upstream image declares an initially absent global npm prefix; use an explicit build-only prefix');
  assert.match(base, /install -d -o agent -g agent -m 755 \/usr\/local\/share\/npm-global\/lib\/node_modules \/usr\/local\/share\/npm-global\/bin/);
  const browser = readFileSync(join(source, 'kits/browser/browser.dockerfile'), 'utf8');
  assert.match(browser, /npm install --global --prefix \/opt\/teck-browser/);
});

test('staging refuses a nonempty destination instead of deleting unrelated data', () => temporary(dir => {
  stageKitSources({ destination: join(dir, 'contexts') });
  assert.throws(() => stageKitSources({ destination: join(dir, 'contexts') }), /empty real directory/);
  assert.throws(() => stageKitSources({ destination: join(source, 'kits/base/generated-never-created') }), /inside an input tree/);
  assert.equal(existsSync(join(source, 'kits/base/generated-never-created')), false);
}));
