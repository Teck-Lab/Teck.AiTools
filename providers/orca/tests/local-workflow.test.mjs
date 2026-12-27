import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { updatePayload } from '../runtime/sandbox-update.mjs';
import { upgradeMcp } from '../runtime/workflow-assets.mjs';
import { validManagedPath } from '../runtime/sandbox-update-guest.mjs';

const read = path => readFileSync(path, 'utf8');
test('the managed profile keeps direct work, native workers and optional delivery separate', () => {
  const files = new Map(updatePayload().files.map(file => [file.path, Buffer.from(file.data, 'base64').toString()]));
  for (const name of ['orca-cli','orchestration','orca-prototype','orca-deliver','orca-multica-handoff','stripe-best-practices','stripe-docs']) {
    assert.ok(files.has('skills/' + name + '/SKILL.md'), name);
  }
  for (const path of files.keys()) if (path.startsWith('skills/stripe-')) assert.ok(validManagedPath(path), path);
  for (const old of ['extensions/orca-orchestration.mjs', 'extensions/lib/orca-policy.mjs',
    'extensions/lib/github-plan-scope.mjs', 'extensions/lib/issue-worktree.mjs', 'orchestration.yml']) {
    assert.equal(files.has(old), false);
    assert.equal(validManagedPath(old), false);
    assert.equal(existsSync('runtime/omp/' + old), false);
  }
  const launcher = files.get('runtime/omp-launch.mjs');
  assert.match(launcher, /omp-session-extension\.ts/);
  assert.doesNotMatch(launcher, /orchestrationLaunchArgs|orca-orchestration|orchestration\.yml/);
  assert.match(files.get('skills/orca-prototype/SKILL.md'), /Use Bash and editing tools directly/);
  assert.match(files.get('skills/github-execution-planning/SKILL.md'), /Omit all parent fields/);
  assert.match(files.get('skills/orca-workers/SKILL.md'), /--agent omp/);
  for (const [path, text] of files) {
    if (path.endsWith('.md')) assert.doesNotMatch(text, /orca_dispatch|browser_preview|TECK_ORCA_GOAL_TOKEN_BUDGET/, path);
  }
});

test('Orca handoff uses the existing Docker placeholder only for the CLI process', () => {
  const skill = read('runtime/omp/skills/orca-multica-handoff/SKILL.md');
  const prefix = 'MULTICA_TOKEN="${MULTICA_BOOTSTRAP_PAT:?Missing Docker Multica binding}" MULTICA_SERVER_URL=https://multica.tecklab.dk multica ';
  const check = prefix + 'workspace list --output json';
  assert.ok(skill.includes(check));
  assert.ok(skill.includes(prefix + 'issue create '));
  assert.doesNotMatch(skill, /export MULTICA_TOKEN|multica login/);
  const guide = read('README.md').split('### Multica handoff setup')[1].split('### ')[0];
  assert.ok(guide.includes(check));
  assert.doesNotMatch(guide, /sbx secret set|Read-Host|export MULTICA_TOKEN/);
});

test('the supplementary MCP is opt-in without replacing private settings or explicit choices', () => {
  const url = 'https://mcp.tecklab.dk/mcp/github-projects';
  const github = { type: 'http', url: 'https://mcp.tecklab.dk/mcp/github' };
  const servers = { github, 'github-projects': { url }, custom: { command: 'internal' } };
  const config = upgradeMcp({ mcpServers: servers });
  assert.equal(servers['github-projects'].enabled, false);
  assert.equal(servers.github, github);
  assert.equal(servers.custom.command, 'internal');
  assert.equal(JSON.stringify(upgradeMcp(structuredClone(config))), JSON.stringify(config));
  for (const server of [{ url, enabled: true }, { url: 'https://example.test/other' }]) {
    const existing = structuredClone(server);
    upgradeMcp({ mcpServers: { 'github-projects': server } });
    assert.deepEqual(server, existing);
  }
});

test('remove only the bundled Office binding on upgrade', () => {
  const bundled = { type: 'stdio', command: 'node', args: ['/home/agent/.omp/agent/extensions/lib/office-mcp.mjs'] };
  const custom = { type: 'http', url: 'https://example.test/office' };
  assert.equal(upgradeMcp({mcpServers:{agentoffice:bundled}}).mcpServers.agentoffice, undefined);
  assert.equal(upgradeMcp({mcpServers:{agentoffice:custom}}).mcpServers.agentoffice, custom);
});

test('both image paths ship the client and network route without a daemon or token', () => {
  for (const base of ['kits/workflow/workflow', 'runtime/kits/workload/workload']) {
    const dockerfile = read(base + '.dockerfile');
    assert.match(dockerfile, /ARG MULTICA_VERSION=0\.17\.4/);
    assert.match(dockerfile, /multica\.tar\.gz \| sha256sum -c/);
    assert.match(dockerfile, /\/out\/usr\/local\/bin\/multica version/);
    assert.match(dockerfile, /COPY --from=checks \/out\//);
    const yaml = read(base + '.yaml');
    assert.match(yaml, /multica version/);
    assert.doesNotMatch(yaml + dockerfile, /multica (?:daemon|setup|login)|MULTICA_(?:TOKEN|BOOTSTRAP_PAT)/);
  }
  for (const file of ['kits/base/base.yaml', 'runtime/kits/workload/workload.yaml'])
    assert.match(read(file), /multica\.tecklab\.dk:443/);
});

test('both Orca provisioning routes include Stripe API, documentation and listener hosts', () => {
  for (const file of ['kits/base/base.yaml', 'runtime/kits/workload/workload.yaml']) {
    const kit = read(file);
    for (const host of ['api.stripe.com', 'docs.stripe.com', 'stripecli-ws-nw.stripe.com', 'checkout.stripe.com']) {
      assert.ok(kit.includes(host + ':443'), file + ': ' + host);
    }
  }
});
