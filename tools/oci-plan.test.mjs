import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { planKits } from './oci-plan.mjs';

const YAML = createRequire(import.meta.url)('../shared/runtime/kubernetes/vendor/yaml');

test('each published base allows DHI pulls over HTTPS without embedding registry credentials', () => {
  for (const { provider } of planKits().providers.include) {
    const file = new URL(`../providers/${provider}/kits/base/base.yaml`, import.meta.url);
    const source = readFileSync(file, 'utf8');
    const { capabilities } = YAML.parse(source);
    const network = capabilities.find(item => item.type === 'com.docker.sandbox/network-policy@1');
    const registryRules = network.config.runtime.allow.filter(rule => {
      const [host] = rule.split(':', 1);
      return host === 'dhi.io' || host === '*.dhi.io';
    });
    assert.deepEqual(registryRules, ['dhi.io:443'], provider);
    assert.doesNotMatch(source, /DHI_(?:USERNAME|PASSWORD|TOKEN)|DOCKER_AUTH_CONFIG/, provider);
  }
});

test('publishing plan covers each provider and its complete component list', () => {
  const plan = planKits();
  assert.deepEqual(plan.providers.include.map(row => row.provider), ['orca', 'paseo', 'multica']);
  assert.equal(plan.components.include.length, 27);
  assert.equal(new Set(plan.components.include.map(row => `${row.provider}/${row.name}`)).size, 27);
  for (const { provider } of plan.providers.include) {
    assert.ok(plan.components.include.some(row => row.provider === provider && row.name === 'base'));
  }
});

test('plugin-only changes publish the Orca kit and its matching plugin', () => {
  const workflow = YAML.parse(readFileSync(new URL('../.github/workflows/publish-kits.yml', import.meta.url), 'utf8'));
  for (const path of ['native-ssh/src/provider.mjs','scripts/package-aitools-plugin.mjs','orca-plugin.json','ui/sandbox-status.tsx']) {
    const file = 'providers/orca/' + path;
    assert.deepEqual(planKits('all', [file]).providers.include, [{provider:'orca'}]);
    assert.ok(workflow.on.push.paths.some(pattern => pattern === file || pattern.endsWith('/**') && file.startsWith(pattern.slice(0,-2))));
  }
});

test('manual publication can select one provider', () => {
  const plan = planKits('multica');
  assert.deepEqual(plan.providers.include, [{ provider: 'multica' }]);
  assert.ok(plan.components.include.every(row => row.provider === 'multica'));
  assert.throws(() => planKits('other'), /Select all/);
});

test('a provider-only push publishes only its affected provider', () => {
  const plan = planKits('all', ['providers/multica/kits/multica/multica.yaml', 'providers/multica/runtime/omp/WATCHDOG.yml']);
  assert.deepEqual(plan.providers.include, [{ provider: 'multica' }]);
  assert.equal(plan.components.include.length, 8);
  assert.ok(plan.components.include.every(row => row.provider === 'multica'));
});

test('Orca and Multica pin the same local tools', () => {
  const versions = file => {
    const text = readFileSync(new URL('../providers/' + file, import.meta.url), 'utf8');
    return Object.fromEntries([...text.matchAll(/(?:ARG (RTK|OVNFS|GITLEAKS|TERRAFORM|ACTIONLINT)_VERSION=|@fission-ai\/(openspec)@)([\d.]+)/g)]
      .map(([, binary, pkg, version]) => [binary ?? pkg, version]));
  };
  const orca = versions('orca/kits/workflow/workflow.dockerfile');
  assert.equal(Object.keys(orca).length, 6);
  assert.deepEqual(orca, versions('multica/kits/multica/multica.dockerfile'));
});

test('portable Multica inputs also refresh Orca but leave Paseo unchanged', () => {
  for (const path of ['runtime/omp/models.yml', 'kits/litellm/litellm.yaml', 'runtime/omp/extensions/protect-credentials.js']) {
    const plan = planKits('all', ['providers/multica/' + path]);
    assert.deepEqual(plan.providers.include.map(row => row.provider), ['orca', 'multica']);
  }
});

test('shared kit changes publish all providers', () => {
  const plan = planKits('all', ['providers/multica/kits/multica/multica.yaml', 'shared/kits/omp/omp.yaml']);
  assert.equal(plan.providers.include.length, 3);
  assert.equal(plan.components.include.length, 27);
});

test('manual provider selection remains explicit', () => {
  const plan = planKits('orca', ['providers/multica/kits/multica/multica.yaml']);
  assert.deepEqual(plan.providers.include, [{ provider: 'orca' }]);
});
