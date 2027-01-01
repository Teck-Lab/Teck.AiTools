import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { kitNames, stageKitSources } from '../scripts/kit-source.mjs';
import { renderOmpConfig } from '../../../shared/runtime/omp-profile.mjs';

const require = createRequire(import.meta.url);
const YAML = require('../../../shared/runtime/kubernetes/vendor/yaml');

test('sandbox and worker run the same bounded first-use checks as agent', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const kit = YAML.parse(read('kits/multica/multica.yaml'));
  const steps = kit.capabilities.find(c => c.type.endsWith('/lifecycle@1')).config.install;
  const setup = steps.findIndex(step => step.user === 'agent' && step.command.includes('verify-tools.sh'));
  assert.ok(setup > 0);
  const permissions = steps.slice(0, setup).filter(step => step.user === '0').map(step => step.command).join('\n');
  assert.match(permissions, /chown agent:agent \/home\/agent\n/);
  assert.doesNotMatch(permissions, /chown -R agent:agent \/home\/agent(?:\s|$)/);
  assert.match(permissions, /chown -R agent:agent \/opt\/teck-aspire/);
  assert.match(read('kits/multica/multica.dockerfile'), /COPY verify-tools.sh \/usr\/local\/lib\/teck-multica\/verify-tools.sh/);
  const worker = read('container/Container.Dockerfile').split('FROM teck-base AS worker')[1];
  const [install, runtime] = worker.split('USER agent');
  assert.match(install, /chown .*agent:agent .*teck-aspire/);
  assert.ok(runtime.split('USER root')[0].includes('RUN --network=none ' + steps[setup].command));
  const script = read('kits/multica/verify-tools.sh');
  const tools = JSON.parse(read('../../shared/runtime/kits/workload/devtools.json'));
  assert.ok(script.includes(`test "$(dotnet --version)" = "${tools.dotnet.version}"`));
  assert.ok(script.includes("ef_version=$(dotnet ef --version 2>&1)"));
  assert.ok(script.includes(`"$ef_version" | tr -d '\\r' | grep -Fx ${tools.dotnetEf.version}`));
  assert.ok(script.includes(`--framework net${tools.dotnet.version.split('.').slice(0, 2).join('.')}`));
  assert.ok(script.includes(tools.dotnet10.version.replaceAll('.', '\\.')));
  assert.ok(script.includes(tools.aspire.version.replaceAll('.', '\\.')));
  for (const arch of ['x64', 'arm64']) {
    for (const sdk of [tools.dotnet, tools.dotnet10]) assert.match(sdk.sha512[arch], /^[0-9a-f]{128}$/);
    assert.match(tools.aspire.sha256[arch], /^[0-9a-f]{64}$/);
  }
  assert.match(script, /timeout .*aspire setup --non-interactive/);
  assert.match(script, /test -x .*dcp\/dcp/);
  assert.match(script, /dotnet build .*--no-restore/);
  assert.ok(script.includes('ChilliCream.Build.Cache: 1 hit'));
  assert.match(script, /bun install --offline/);
  assert.match(script, /kubectl kustomize/);
  assert.match(script, /terraform init -backend=false/);
});

test('workspace guidance delivers reviewed UI screenshots on the assigned issue', () => {
  const guide = readFileSync(new URL('../kits/multica/workspaces-AGENTS.md', import.meta.url), 'utf8');
  assert.match(guide, /multica issue comment add <issue> .*--attachment <screenshot\.png>/);
  assert.match(guide, /Verify the files appear in Deliverables/);
  assert.match(guide, /exclude credentials, MFA codes, tokens/);
  assert.deepEqual([...guide.matchAll(/multica env start (\S+?)`/g)].map(match => match[1]), ['<name>']);
  assert.match(guide, /Sidebar and WARP preview URLs are for human review only/);
  assert.match(guide, /worker-local app for testing and screenshots/);
  assert.doesNotMatch(guide, /verify the actual page before handing it over/);
  assert.match(guide, /smallest declared environment/);
});

test('documentation checks stay bounded from planning through implementation', () => {
  for (const file of ['workflow-product-plan.md', 'workflow-product-plan-review.md', 'kits/multica/workspaces-AGENTS.md']) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(text, /documentation-only.*links.*commands.*explicitly requires.*startup/i, file);
  }
});

test('routine package updates preserve planning approval and local security checks', () => {
  for (const file of [
    'kits/multica/workspaces-AGENTS.md', 'workflow-product-implementation.md',
    'runtime/omp/skills/multica-openspec/SKILL.md',
  ]) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(text, /packages and lockfiles.*without replanning/, file);
    assert.match(text, /explicit pins, exclusions and holds/, file);
    assert.match(text, /Gitleaks.*redacted.*Never bypass checks/, file);
    assert.match(text, /fresh review and required CI/, file);
  }
});

test('agent, squad and worker instructions require recovery before escalation', () => {
  for (const file of [
    'agents/planner.md', 'agents/reviewer.md', 'agents/coordinator.md',
    'agents/backend.md', 'agents/frontend.md', 'agents/generalist.md',
    'squad-instructions.md', 'kits/multica/workspaces-AGENTS.md',
  ]) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(text, /Diagnose tool errors before escalating/, file);
    assert.match(text, /Scope scratch exports and cleanup to one subshell/, file);
    assert.match(text, /Verify uncertain writes before retrying/, file);
    assert.doesNotMatch(text, /Send runtime faults to the runtime owner once/, file);
  }
});

test('implementation routing preserves the writer and checkout across handoffs', () => {
  for (const file of [
    'squad-instructions.md', 'workflow-product-implementation.md', 'agents/coordinator.md',
    'agents/backend.md', 'agents/frontend.md', 'agents/generalist.md', 'kits/multica/workspaces-AGENTS.md',
  ]) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /Implementation owner\b|Execution runtime|Working branch|issue property (list|set)/, file);
    assert.ok(text.includes('multica issue runs <issue> --output json'), file);
    assert.match(text, /physical parent Git root is inside the active Multica task workdir/, file);
    assert.match(text, /Never symlink to another task/, file);
    if (file === 'workflow-product-implementation.md') {
      assert.match(text, /CI fixes, conflicts and review corrections with the original writer and runtime/);
      assert.match(text, /Reuse only a verified checkout in the active task/);
      continue;
    }
    for (const key of ['agent_id', 'runtime_id', 'work_dir']) assert.ok(text.includes(key), file);
    assert.match(text, /actual Git worktree/, file);
    assert.match(text, /Never start a competing writer/, file);
    if (file === 'squad-instructions.md' || file === 'agents/coordinator.md') {
      assert.match(text, /current agent binding/, file);
      assert.match(text, /prior writer has stopped/, file);
      assert.match(text, /bounded wakeup or mark Blocked/, file);
      assert.match(text, /recoverable at a verified remote SHA/);
    }
  }
});

test('the cloud leader keeps writes on the assigned worker and integration behind review', () => {
  const guidance = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const squad = guidance('squad-instructions.md');
  assert.match(squad, /designated writer on the recorded runtime/);
  for (const instructions of [squad, guidance('agents/coordinator.md')]) {
    assert.match(instructions, /cloud leader delegates bulk work to a Multica worker on a separate runtime/);
    assert.match(instructions, /No parallel MCP file downloads, per-file fetch loops, tree reconstruction/);
    assert.match(instructions, /Keep publication with the authorized publisher/);
  }
  assert.match(squad, /Never write directly to integration through Git or MCP/);
  assert.match(guidance('agents/planner.md'), /reviewed squash PR/);
  assert.doesNotMatch(guidance('agents/coordinator.md'), /Name the approved helper in each/);
  for (const role of ['frontend', 'backend', 'generalist']) {
    const writer = guidance('agents/' + role + '.md');
    assert.match(writer, /documented dependency setup, package manager and Git hooks/);
    assert.match(writer, /git -C <checkout> push/);
    assert.match(writer, /verified checkout directory name/);
    assert.doesNotMatch(writer, /OMP keeps shell state across calls/);
  }
});

test('planning and publication distinguish the reviewed PR head from queue CI', () => {
  for (const path of [
    'runtime/omp/skills/multica-openspec/SKILL.md', 'kits/multica/workspaces-AGENTS.md',
  ]) {
    const text = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    assert.match(text, /newer main tip alone does not require/i, path);
    assert.match(text, /merge_group.*PR head and target branch/, path);
  }
});

test('shared instructions resolve repository policy and project from the assignment', () => {
  const root = new URL('../../../', import.meta.url);
  const forbidden = /\bteck[.][a-z][\w-]*|\bteck-lab\/[\w.-]+|PVT_\w+|generate:commerce-api|\bproject #\d+\b|docs\/delivery\/ci\.md#final-pr-recovery/i;
  for (const dir of ['providers', 'shared']) {
    for (const entry of readdirSync(new URL(dir + '/', root), { recursive: true })) {
      const path = entry.replaceAll('\\', '/');
      if (/(^|\/)(?:node_modules|dist|build|tests|docs)\//.test(path)) continue;
      if (!/(?:AGENTS|SKILL|context|instructions|workflow-[^/]+)\.md$|\/(?:agents|skills)\/.*\.md$/i.test(path)) continue;
      const instructions = readFileSync(new URL(dir + '/' + path, root), 'utf8');
      assert.doesNotMatch(instructions, forbidden, path);
      if (path.startsWith('multica/')) {
        assert.doesNotMatch(instructions, /managed-publication|coverage-preflight|(?:installed|publication|coverage|existing) preflight|--web\b|complete merged coverage baseline|bun run hooks:install|--projects=design-tokens/i, path);
      }
    }
  }
});

test('Product ancestry recovery keeps one completing PR without requiring one local commit', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  for (const path of [
    'agents/coordinator.md', 'squad-instructions.md', 'workflow-product-review.md',
    'workflow-product-implementation.md', 'kits/multica/workspaces-AGENTS.md',
    'runtime/omp/skills/multica-openspec/SKILL.md',
  ]) {
    const text = read(path);
    assert.ok(text.includes("the repository's final PR recovery policy"), path);
    assert.doesNotMatch(text, /only its final integration PR|exactly one integration PR/i, path);
  }
  for (const path of ['agents/coordinator.md', 'squad-instructions.md', 'workflow-product-review.md']) {
    const text = read(path);
    assert.match(text, /before unlinking and closing the obsolete PR/, path);
    assert.match(text, /fresh independent review, CI.*normal queue/, path);
  }
  for (const path of ['workflow-product-implementation.md', 'kits/multica/workspaces-AGENTS.md']) {
    const text = read(path);
    assert.match(text, /create_branch, push_files and delete_file/, path);
    assert.match(text, /Multiple commits.*base ancestry and exact tested tree/, path);
  }
});

test('integration publishers share the same review and cancellation safeguards', () => {
  const coordination = [
    'README.md', 'agents/coordinator.md', 'squad-instructions.md',
    'workflow-product-review.md', 'kits/multica/workspaces-AGENTS.md',
  ];
  for (const path of [...coordination, 'agents/backend.md', 'agents/frontend.md', 'agents/generalist.md']) {
    const text = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    const policy = text.split('\n').find(line => line.includes('For Product child and prerequisite PRs'));
    assert.ok(policy, path);
    assert.match(policy, /integration\/\*.*explicit authorization for this PR.*independent approval.*full head SHA/, path);
    assert.match(text, /only CI pending.*enable_pull_request_auto_merge.*merge_method: squash.*expected_head_sha/, path);
    assert.match(policy, /all required checks.*approval and stale approval dismissal/, path);
    assert.match(policy, /Cancel pending auto-merge and verify it is off.*fresh review and checks/, path);
  }
});

test('Product children retain one publisher through review and bounded CI recovery', () => {
  const guidance = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  for (const path of ['agents/backend.md', 'agents/frontend.md', 'agents/generalist.md',
    'workflow-product-implementation.md', 'kits/multica/workspaces-AGENTS.md']) {
    const text = guidance(path);
    assert.match(text, /same writer through In Progress, In Preview and In Review/, path);
    assert.match(text, /full security audit.*affected tool.*required hooks/, path);
    assert.match(text, /major upgrades.*Never suppress findings/, path);
    assert.doesNotMatch(text, /owned by Coordination\. A review|Coordination waits for required CI/, path);
  }
  assert.match(guidance('agents/reviewer.md'), /original writer by explicit mention/);
  assert.match(guidance('agents/coordinator.md'), /After all are closed.*cancellation also unblocks stages/);
  assert.match(guidance('workflow-product-plan-review.md'), /Coordination explicitly assigned/);
});

test('CI waits survive an early wakeup or review and retire on a terminal result', () => {
  for (const path of [
    'agents/backend.md', 'agents/frontend.md', 'agents/generalist.md',
    'README.md', 'agents/coordinator.md', 'squad-instructions.md',
    'workflow-product-review.md', 'kits/multica/workspaces-AGENTS.md',
  ]) {
    const text = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    assert.match(text, /--until-pr checks --expires-in 30m --on-timeout wake/, path);
    assert.match(text, /unlinked or ambiguous PRs.*--kind every --every 5m --max-fires 6 --expires-in 40m/, path);
    assert.doesNotMatch(text, /--kind at --after 5m|one timer of at most five minutes/, path);
    assert.match(text, /Reuse it across reviews.*Replace consumed one-shots/, path);
    assert.match(text, /before ending any run.*future trigger.*wakeup checkin/, path);
    assert.match(text, /last fire.*named recovery.*Disable obsolete rules.*Act on terminal results/, path);
  }
});

test('main queue entry requires both independent approvals on the live PR head', () => {
  for (const path of [
    'README.md', 'agents/coordinator.md', 'squad-instructions.md',
    'workflow-product-review.md', 'kits/multica/workspaces-AGENTS.md',
  ]) {
    const text = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    const gate = text.split('\n').find(line => line.includes('before each `main` queue submission or retry'));
    assert.ok(gate, path);
    assert.match(gate, /Multica `APPROVE`.*repository, PR, target and full head SHA/, path);
    assert.match(gate, /current `APPROVED` review.*independent GitHub App.*`commit_id` equal to that SHA/, path);
    assert.match(gate, /missing, stale or unverifiable.*blocking review.*unqueued/, path);
  }
});

test('authorized final delivery binds one independent verdict to each reviewed head', () => {
  const guidance = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  for (const path of ['agents/coordinator.md', 'squad-instructions.md', 'workflow-product-review.md', 'kits/multica/workspaces-AGENTS.md']) {
    const text = guidance(path);
    assert.match(text, /(?:Hopper|the assigned independent reviewer)'s latest Multica verdict/, path);
    assert.match(text, /full head SHA/, path);
    assert.match(text, /explicit holds/, path);
    assert.match(text, /never bypass the queue/i, path);
    assert.match(text, /targeting `main`.*Skip queue checks and submission for `integration\/\*`/, path);
    assert.match(text, /pull_request_read.*auto-merge.*search_pull_requests.*owner.*repo.*base:main is:queued.*exact PR number/, path);
    assert.match(text, /one bounded Multica PR wakeup.*Do not poll, resubmit or push/, path);
    assert.match(text, /enable_pull_request_auto_merge.*pull_number.*expected_head_sha/, path);
    assert.match(text, /out of the queue and auto-merge is off/, path);
    assert.match(text, /no further human approval/i, path);
  }
  const review = guidance('workflow-product-review.md');
  assert.match(review, /read-only reviewer .*security-reviewer .*quality-reviewer .*in parallel/);
  assert.match(review, /APPROVE or REQUEST_CHANGES/);
  assert.match(review, /independent reviewer mirrors the Multica verdict through github-review/);
  const reviewer = guidance('agents/reviewer.md');
  assert.match(reviewer, /create_pull_request_review with commitID set to the full reviewed head SHA/);
  assert.match(reviewer, /Reuse an existing matching review/);
  assert.match(reviewer, /read back the current APPROVED review.*reviewer App, target and commit_id.*Multica verdict/);
  assert.match(reviewer, /never Plan Review/);
  assert.match(reviewer, /Never approve your own work or use publisher credentials/);
});

test('one independent Product plan review authorizes implementation across all handoffs', () => {
  for (const path of [
    'README.md', 'agents/coordinator.md', 'agents/planner.md', 'agents/reviewer.md',
    'squad-instructions.md', 'workflow-product-plan-review.md', 'workflow-product-implementation.md',
    'kits/multica/workspaces-AGENTS.md', 'runtime/omp/skills/multica-openspec/SKILL.md',
    'runtime/omp/WATCHDOG.md',
  ]) {
    const text = readFileSync(new URL('../' + path, import.meta.url), 'utf8').replace(/\s+/g, ' ');
    assert.match(text, /Product parents and standalone work move directly to In Progress after independent Plan Review passes/, path);
    assert.doesNotMatch(text, /applicable plan approval|(?:obtain|record) (?:the )?project[- ]lead(?:'s)? (?:plan )?approval (?:once|on the reviewed scope)|if missing, use Plan Approval/i, path);
  }
  for (const path of ['runtime/omp/skills/multica-openspec/SKILL.md', 'kits/multica/workspaces-AGENTS.md', 'runtime/omp/WATCHDOG.md']) {
    const text = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    assert.match(text, /Platform.*human Plan Approval/, path);
    assert.doesNotMatch(text, /\b(?:Hopper|Dijkstra)\b/, path);
  }
});

test('Product templates delegate completion to Multica and retain Platform approval', () => {
  const guidance = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  assert.match(guidance('workflow-product-plan-review.md'), /directly to In Progress/);
  assert.match(guidance('workflow-platform-plan-review.md'), /Plan Approval/);
  const review = guidance('workflow-product-review.md');
  assert.match(review, /expectedHeadSha/);
  assert.match(review, /every linked PR merges/);
  for (const path of [
    'squad-instructions.md', 'agents/reviewer.md', 'agents/coordinator.md',
    'agents/planner.md', 'agents/backend.md', 'agents/frontend.md', 'agents/generalist.md',
    'workflow-product-review.md', 'workflow-product-implementation.md',
    'runtime/omp/skills/multica-openspec/SKILL.md',
    'runtime/omp/skills/dotnet-integration-testing/SKILL.md',
    'kits/multica/workspaces-AGENTS.md',
  ]) {
    assert.doesNotMatch(guidance(path), /Curie approves|Curie's Plan Approval|verify (?:the )?landing|confirm the GitHub push actor|Delivery owns pending CI/i, path);
  }
});

test('Multica sandbox keeps RTK in the runtime and Headroom in a separate service', () => {
  const dockerfile = readFileSync(new URL('../kits/multica/multica.dockerfile', import.meta.url), 'utf8');
  const finalStage = dockerfile.split(/^FROM /m).at(-1);
  assert.match(finalStage, /^scratch\s/);
  assert.match(finalStage, /^COPY --from=multica-runtime \/ \/\s*$/m);
  assert.doesNotMatch(dockerfile.split('FROM scratch AS multica-runtime')[1], /headroom/i);
  assert.match(dockerfile, /COPY --from=rtk \/out\/ \//);
  assert.match(dockerfile, /FROM headroom AS headroom-service/);
  assert.match(dockerfile, /sha256sum -c -;[^;]+tar -xzf \/tmp\/gitleaks\.tar\.gz -C \/out\/usr\/local\/bin gitleaks/);
  assert.match(dockerfile, /FROM scratch AS multica-runtime\s+[\s\S]*COPY --from=build \/out\/ \//);
});

test('Multica assigns each CDP task a pinned CLI session and preserves local launch settings', { skip: process.platform === 'win32' }, () => {
  const launcher = readFileSync(new URL('../container/agent-browser.sh', import.meta.url), 'utf8');
  const probe = launcher.replace('/usr/local/lib/teck-multica/agent-browser', '/usr/bin/env');
  const settings = env => Object.fromEntries(execFileSync('/bin/sh', ['-eu', '-c', probe], { env, encoding: 'utf8' })
    .trim().split('\n').map(line => line.split('=')));
  const local = { AGENT_BROWSER_EXECUTABLE_PATH: '/usr/local/bin/chromium', AGENT_BROWSER_CA_CERT: 'ca', AGENT_BROWSER_ARGS: '--no-sandbox' };
  const remote = { ...local, AGENT_BROWSER_CDP: '9222' };
  for (const id of ['one', 'two', 'one']) {
    const task = settings({ ...remote, MULTICA_TASK_ID: id });
    assert.equal(task.AGENT_BROWSER_SESSION, 'multica-' + id);
    assert.equal(task.AGENT_BROWSER_PIN_TAB, '1');
    assert.equal(task.AGENT_BROWSER_CDP, '9222');
    for (const key of Object.keys(local)) assert.equal(task[key], undefined);
  }
  assert.equal(settings({ ...remote, MULTICA_TASK_ID: 'one', AGENT_BROWSER_SESSION: 'child' }).AGENT_BROWSER_SESSION, 'child');
  assert.equal(settings(local).AGENT_BROWSER_SESSION, undefined);
  for (const [key, value] of Object.entries(local)) assert.equal(settings(local)[key], value);
});

test('Multica storage defaults are exported and allow operator overrides', { skip: process.platform === 'win32' }, () => {
  const load = overrides => {
    const output = execFileSync('/bin/sh', ['-eu', '-c', '. ./storage.sh; env'], {
      cwd: new URL('../kits/multica/', import.meta.url),
      env: { HOME: '/home/agent', TMPDIR: '/tmp/multica-task-example', ...overrides },
      encoding: 'utf8',
    });
    return Object.fromEntries(output.trim().split('\n').map(line => line.split('=')));
  };
  const defaults = load({});
  assert.equal(defaults.MULTICA_GC_ENABLED, 'true');
  assert.equal(defaults.MULTICA_GC_INTERVAL, '2h');
  assert.equal(defaults.MULTICA_GC_MAX_BYTES, '60GiB');
  assert.equal(defaults.MULTICA_GC_ARTIFACT_TTL, '6h');
  assert.equal(defaults.MULTICA_GC_UNCHANGED_CHECKOUT_TTL, '24h');
  assert.equal(defaults.MULTICA_GC_ARTIFACT_PATTERNS, undefined);
  assert.equal(defaults.TMPDIR, '/tmp/multica-task-example');
  assert.equal(defaults.NX_CACHE_DIRECTORY, '.nx/.cache');
  assert.equal(defaults.NUGET_PACKAGES, '/home/agent/.nuget/packages');
  assert.equal(defaults.TRIVY_CACHE_DIR, '/home/agent/.cache/trivy');
  assert.equal(defaults.PLAYWRIGHT_BROWSERS_PATH, '/opt/teck-browser/browsers');
  const overrides = {
    MULTICA_GC_INTERVAL: '30m',
    MULTICA_GC_MAX_BYTES: '20GiB',
    MULTICA_GC_ARTIFACT_TTL: '2h',
    MULTICA_GC_UNCHANGED_CHECKOUT_TTL: '6h',
    NUGET_PACKAGES: '/shared/packages',
  };
  const custom = load(overrides);
  for (const [key, value] of Object.entries(overrides)) assert.equal(custom[key], value, key);
});

test('Multica kit routes LiteLLM through Docker-managed credentials and stages reusable OMP skills', () => {
  const root = mkdtempSync(join(tmpdir(), 'teck-multica-mcp-kit-'));
  try {
    const manifest = stageKitSources({ destination: join(root, 'kits') });
    const readStaged = path => readFileSync(join(root, 'kits', path), 'utf8');
    const hosts = YAML.parse(readStaged('base/base.yaml')).capabilities.find(c => c.type.endsWith('/network-policy@1')).config.runtime.allow;
    for (const host of ['api.stripe.com', 'docs.stripe.com', 'stripecli-ws-nw.stripe.com', 'checkout.stripe.com']) {
      assert.ok(hosts.includes(host + ':443'), host);
    }
    const exports = readStaged('devtools/assets/export-devtools.mjs');
    assert.ok(exports.includes("'/opt/teck-ef'") && exports.includes("'dotnet-ef'"));
    const installer = readStaged('devtools/assets/install-devtools.mjs');
    const cache = JSON.parse(readStaged('devtools/assets/devtools.json')).dotnetBuildCache;
    assert.match(cache.sha256, /^[0-9a-f]{64}$/);
    assert.ok(installer.includes("'/opt/teck-ef', lock.dotnetEf"));
    assert.ok(installer.includes("'/opt/teck-build-cache', lock.dotnetBuildCache"));
    assert.ok(installer.includes("feed + '/' + pkg, sha256)"));
    assert.ok(exports.includes("'/opt/teck-build-cache'") && exports.includes("'dotnet-build-cache'"));
    assert.ok(readStaged('devtools/devtools.yaml').includes('dotnet-build-cache@' + cache.version));
    assert.ok(readStaged('devtools/devtools.dockerfile').includes('COPY agent.targets /opt/teck-build-cache/agent.targets'));
    assert.ok(readStaged('devtools/agent.targets').includes('ChilliCream.Build.Cache.UserLevel.targets'));
    assert.ok(readStaged('multica/verify-tools.sh').includes('$2 == "' + cache.version + '"'));
    assert.doesNotMatch(installer, /['"]build-cache['"],\s*['"](?:install|enable)['"]/);
    assert.ok(exports.includes("'stripe'"));
    assert.ok(readStaged('devtools/assets/install-devtools.mjs').includes('stripe.sha256[arch]'));
    assert.match(readStaged('multica/skills/stripe-best-practices/references/billing.md'), /[Bb]illing/);
    assert.match(readStaged('multica/skills/stripe-docs/SKILL.md'), /stripe docs/);
    const mcphub = YAML.parseDocument(readFileSync(join(root, 'kits', 'mcphub', 'mcphub.yaml'), 'utf8'));
    const litellm = YAML.parseDocument(readFileSync(join(root, 'kits', 'litellm', 'litellm.yaml'), 'utf8'));
    assert.deepEqual(mcphub.errors, []);
    assert.deepEqual(litellm.errors, []);
    const capabilities = [...mcphub.toJS().capabilities, ...litellm.toJS().capabilities];
    assert.ok(capabilities.some(capability => capability.type === 'com.docker.sandbox/network-policy@1' &&
      capability.config.runtime.allow.includes('mcp.tecklab.dk:443')));
    assert.ok(capabilities.some(capability => capability.type === 'com.docker.sandbox/network-policy@1' &&
      capability.config.runtime.allow.includes('hindsight-api.tecklab.dk:443')));
    assert.ok(capabilities.some(capability => capability.type === 'com.docker.sandbox/network-policy@1' &&
      capability.config.runtime.allow.includes('litellm.tecklab.dk:443')));
    const credentials = capabilities.filter(capability => capability.type === 'com.docker.sandbox/credential@1');
    assert.deepEqual(credentials.map(credential => credential.config.service).sort(), ['hindsight', 'litellm']);
    for (const [service, name, domain] of [['litellm', 'LITELLM_API_KEY', 'litellm.tecklab.dk'], ['hindsight', 'HINDSIGHT_API_TOKEN', 'hindsight-api.tecklab.dk']]) {
      const credential = credentials.find(item => item.config.service === service);
      assert.equal(credential.config.apiKey.name, name);
      assert.equal(credential.config.apiKey.proxyManaged, true);
      assert.equal(credential.config.apiKey.inject[0].domain, domain);
    }
    assert.deepEqual(credentials.find(item => item.config.service === 'litellm').config.apiKey.inject.map(item => item.header),
      ['Authorization', 'x-litellm-api-key']);
    for (const name of kitNames) {
      const descriptor = YAML.parseDocument(readFileSync(join(root, 'kits', name, `${name}.yaml`), 'utf8'));
      assert.deepEqual(descriptor.errors, []);
      if (!['litellm', 'mcphub'].includes(name)) assert.ok(!descriptor.toJS().capabilities?.some(capability => capability.type === 'com.docker.sandbox/credential@1'), `${name} unexpectedly requires a Docker host credential`);
    }
    assert.ok(manifest.provenance.some(row => row.destination === 'mcphub/mcphub.yaml' &&
      row.source === 'provider/kits/mcphub/mcphub.yaml'));
    assert.ok(manifest.provenance.some(row => row.destination === 'litellm/litellm.yaml' &&
      row.source === 'provider/kits/litellm/litellm.yaml'));
    assert.ok(!manifest.provenance.some(row => row.destination.startsWith('omniroute/')));
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/skills/dotnet-best-practices/SKILL.md'));
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/skills/multica-openspec/SKILL.md' &&
      row.source === 'provider/runtime/omp/skills/multica-openspec/SKILL.md'));
    assert.ok(manifest.provenance.some(row =>
      row.destination === 'multica/skills/multica-openspec/references/lifecycle.md'));
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/skills/dotnet-integration-testing/SKILL.md' &&
      row.source === 'provider/runtime/omp/skills/dotnet-integration-testing/SKILL.md'));
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/skills/omp-child-repo-delegation/SKILL.md' &&
      row.source === 'provider/runtime/omp/skills/omp-child-repo-delegation/SKILL.md'));
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/extensions/hide-secret-scanning-values.js'));
    for (const path of [
      'ui-sdk/SKILL.md', 'ui-sdk/references/testing.md', 'ui-sdk/LICENSE',
      'ui-ux-pro-max/SKILL.md', 'ui-ux-pro-max/scripts/search.py',
      'ui-ux-pro-max/data/ux-guidelines.csv', 'ui-ux-pro-max/LICENSE',
      'unslop/SKILL.md', 'unslop/scripts/snapshot.mjs',
      'unslop/references/visuals.md', 'unslop/references/refs/unslop-hero-after.webp', 'unslop/LICENSE',
      'diagram-design/SKILL.md', 'diagram-design/references/animation.md',
      'diagram-design/assets/template-motion.html', 'diagram-design/scripts/self_check.py', 'diagram-design/LICENSE',
      'i-have-adhd/SKILL.md', 'i-have-adhd/LICENSE',
      'csharp-wolverinefx/SKILL.md', 'csharp-wolverinefx/LICENSE',
      'efcore-patterns/SKILL.md', 'efcore-patterns/LICENSE',
      'http-client-resilience/SKILL.md', 'http-client-resilience/LICENSE',
      'background-services/SKILL.md', 'background-services/LICENSE',
      'dotnet-xunit/SKILL.md', 'dotnet-xunit/LICENSE',
      'dotnet-integration-testing/references/aspire-testing.md',
      'dotnet-integration-testing/references/aspire-kind-testing.md',
      'otel-dotnet/SKILL.md', 'otel-dotnet/LICENSE', 'otel-dotnet/references/setup.md',
      'otel-dotnet/references/api.md', 'otel-dotnet/references/performance.md',
    ]) {
      assert.ok(manifest.provenance.some(row => row.destination === `multica/skills/${path}` &&
        row.source === `shared/runtime/omp/skills/${path}`), path);
    }
    assert.ok(!manifest.provenance.some(row => row.destination === 'multica/agents/implementer.md'));
    for (const path of ['multica/WATCHDOG.md', 'multica/WATCHDOG.yml', 'multica/agents/quality-reviewer.md', 'multica/agents/implementation-planner.md', 'multica/agents/senior-implementer.md', 'multica/agents/architecture-analyst.md']) {
      assert.ok(manifest.provenance.some(row => row.destination === path && row.source.startsWith('provider/runtime/omp/')), path);
    }
    assert.ok(!manifest.provenance.some(row => row.destination.includes('coverage-preflight')));
    assert.deepEqual(manifest.provenance.map(row => row.destination)
      .filter(path => path.startsWith('multica/extensions/')).sort(), [
      'multica/extensions/hide-secret-scanning-values.js',
      'multica/extensions/protect-credentials.js',
    ]);
    for (const path of ['omp/.mcp.json', 'omp/agent-office.mjs', 'omp/resources.mjs', 'omp/lib/office-mcp-server.mjs', 'LICENSE']) {
      assert.ok(manifest.provenance.some(row => row.destination === `multica/agent-office/${path}`), path);
    }
    assert.ok(!manifest.provenance.some(row => row.destination.startsWith('multica/skills/agent-office/') ||
      row.source.startsWith('shared/runtime/omp/agents/')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('only the managed profile permits child pushes, independent of repository name', () => {
  const config = readFileSync(new URL('../../../shared/runtime/omp/config.yml', import.meta.url), 'utf8');
  const patterns = options => YAML.parse(renderOmpConfig(config, options)).bash.patterns;
  assert.ok(patterns().every(rule => rule.approval === 'deny'));
  const rules = patterns({ allowChildPush: true });
  assert.deepEqual(rules.filter(rule => rule.approval === 'allow').map(rule => rule.match), [
    'git push origin HEAD:refs/heads/agent/*',
    'git push --porcelain origin HEAD:refs/heads/agent/*',
    'git -C * push origin HEAD:refs/heads/agent/*',
    'git -C * push --porcelain origin HEAD:refs/heads/agent/*',
  ]);
});

test('Multica kit configures its URLs and bootstraps daemon auth from the Docker secret', () => {
  const root = mkdtempSync(join(tmpdir(), 'teck-multica-startup-kit-'));
  try {
    const manifest = stageKitSources({ destination: join(root, 'kits') });
    const descriptor = YAML.parseDocument(readFileSync(join(root, 'kits', 'multica', 'multica.yaml'), 'utf8'));
    assert.deepEqual(descriptor.errors, []);
    const mixin = descriptor.toJS();
    assert.equal(mixin.args.appHost.env, undefined);
    assert.equal(mixin.args.serverHost.env, undefined);
    const network = mixin.capabilities.find(capability => capability.type === 'com.docker.sandbox/network-policy@1');
    assert.deepEqual(
      network.config.runtime.allow.filter(rule => /^(?:[\w*-]+\.)*cloudflarestorage\.com(?::\d+)?$/i.test(rule)),
      ['*.eu.r2.cloudflarestorage.com:443'],
    );
    assert.ok(network.config.runtime.allow.every(host => host !== 'auth.openai.com:443'));
    const lifecycle = mixin.capabilities.find(capability => capability.type === 'com.docker.sandbox/lifecycle@1');
    assert.match(lifecycle.config.install[0].command, /install -d -o agent -g agent -m 700 .*\/home\/agent\/\.agents \/home\/agent\/\.agents\/skills/);
    assert.deepEqual(lifecycle.config.startup[0].env, [
      'TECK_MULTICA_SANDBOX_NAME', 'SANDBOX_NAME', 'MULTICA_DAEMON_ID', 'MULTICA_BOOTSTRAP_PAT',
    ]);
    assert.ok(lifecycle.config.startup.every(step => !step.command.join(' ').includes('cloudflared access tcp')));
    const staged = name => readFileSync(join(root, 'kits', 'multica', name), 'utf8');
    assert.ok(!YAML.parse(staged('config.yml')).browser?.cdpUrl);
    assert.match(staged('multica.dockerfile'), /COPY live-preview\//);
    assert.equal(staged('agent-browser.sh'), readFileSync(new URL('../container/agent-browser.sh', import.meta.url), 'utf8'));
    assert.match(staged('multica.dockerfile'), /COPY agent-browser.sh \/usr\/local\/share\/teck-multica\/agent-browser.sh/);
    const installBrowser = lifecycle.config.install.find(step => step.command.includes('agent-browser.sh'));
    assert.equal(installBrowser.user, '0');
    assert.match(installBrowser.command, /\/usr\/local\/bin\/agent-browser \/usr\/local\/lib\/teck-multica\/agent-browser/);
    assert.match(installBrowser.command, /agent-browser.sh \/usr\/local\/bin\/agent-browser/);
    assert.match(staged('live-preview/environments.toml'), /ttl = "8h"/);
    assert.equal(lifecycle.config.install[0].user, '0');
    // The sandbox home can be root-owned. The agent must own the cache.
    const cache = '/home/agent/.cache';
    const directories = lifecycle.config.install[0].command.split(/\s+/);
    assert.ok(directories.includes(cache));
    assert.doesNotMatch(JSON.stringify(lifecycle.config), /coverage-preflight/);
    assert.match(lifecycle.config.install[1].command, /models\.yml \/home\/agent\/\.omp\/agent\/models\.yml/);
    assert.match(lifecycle.config.install[2].command, /config\.yml \/home\/agent\/\.omp\/agent\/config\.yml/);
    assert.match(lifecycle.config.install[3].command, /WATCHDOG\.md.*WATCHDOG\.yml/);
    assert.match(lifecycle.config.install[4].command, /\/home\/agent\/\.omp\/agent\/agents/);
    assert.match(lifecycle.config.install[5].command, /\/home\/agent\/\.omp\/agent\/skills/);
    const claudeSkills = readFileSync(join(root, 'kits', 'multica', 'install-claude-skills.sh'), 'utf8');
    for (const skill of ['ui-sdk', 'ui-ux-pro-max', 'i-have-adhd', 'unslop', 'diagram-design', 'multica-openspec', 'csharp-wolverinefx', 'efcore-patterns', 'http-client-resilience', 'background-services', 'dotnet-best-practices', 'dotnet-xunit', 'dotnet-integration-testing', 'otel-dotnet', 'aspire', 'aspireify']) {
      assert.match(claudeSkills, new RegExp(`\\b${skill}\\b`));
    }
    assert.equal(lifecycle.config.install[6].user, 'agent');
    assert.match(lifecycle.config.install[7].command, /install-openspec\.sh/);
    assert.equal(lifecycle.config.install[7].user, 'agent');
    assert.match(lifecycle.config.install[8].command, /rtk init --agent omp --global --no-patch/);
    assert.match(lifecycle.config.install[9].command, /rtk-config\.toml/);
    assert.match(lifecycle.config.install[10].command, /multica config set app_url "https:\/\/\$\{\{ kit\.args\.appHost \}\}"/);
    assert.match(lifecycle.config.install[10].command, /multica config set server_url "https:\/\/\$\{\{ kit\.args\.serverHost \}\}"/);
    assert.equal(lifecycle.config.install[10].user, 'agent');
    assert.match(lifecycle.config.install.at(-1).command, /workspaces-AGENTS\.md \/home\/agent\/multica_workspaces\/AGENTS\.md/);
    assert.equal(lifecycle.config.install.at(-1).user, '0');
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/workspaces-AGENTS.md'));
    assert.match(readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8'), /COPY workspaces-AGENTS\.md \/usr\/local\/share\/teck-multica\/workspaces-AGENTS\.md/);
    const checkoutRules = readFileSync(join(root, 'kits', 'multica', 'workspaces-AGENTS.md'), 'utf8');
    assert.match(checkoutRules, /isolated: true/);
    assert.match(checkoutRules, /Never reapply an integrated patch/);
    assert.match(checkoutRules, /Never require a shared .*--git-common-dir/);
    assert.match(checkoutRules, /multica repo checkout <repository-url>/);
    assert.match(checkoutRules, /GitHub App MCP/);
    assert.match(checkoutRules, /Preserve Multica attribution and the configured hook path/);
    for (const command of ['gitleaks version', 'actionlint -version', 'terraform version']) {
      assert.ok(lifecycle.config.install.some(step => step.user === 'agent' && step.command.includes(command)), command);
    }
    assert.match(checkoutRules, /Never write directly to integration through Git or MCP/);
    assert.match(checkoutRules, /only the assigned coordination squad merges final and standalone PRs to main/);
    assert.match(checkoutRules, /merge_pull_request` with the approved head as `expectedHeadSha` and `merge_method: squash`/);
    assert.match(lifecycle.config.install[11].command, /\/home\/agent\/\.omp\/agent\/extensions\/hide-secret-scanning-values\.js/);
    assert.doesNotMatch(JSON.stringify(lifecycle.config.startup), /headroom/i);
    assert.equal(lifecycle.config.startup[0].background, true);
    assert.equal(lifecycle.config.startup[0].user, 'agent');
    assert.ok(lifecycle.config.startup[0].env.includes('MULTICA_DAEMON_ID'));
    assert.ok(lifecycle.config.startup[0].env.includes('MULTICA_BOOTSTRAP_PAT'));
    assert.deepEqual(lifecycle.config.startup[0].command, ['/bin/sh', '/usr/local/lib/teck-multica/start-daemon.sh', '${{ kit.args.appHost }}', '${{ kit.args.serverHost }}']);
    assert.match(lifecycle.config.install[12].command, /agent-office\/omp \/home\/agent\/\.local\/share\/agent-office/);
    const openspecDockerfile = readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8');
    assert.match(openspecDockerfile, /@fission-ai\/openspec@2\.2\.0/);
    assert.match(openspecDockerfile, /npm ls tar@8\.2\.1/);
    assert.match(openspecDockerfile, /COPY install-openspec\.sh/);
    const openspecInstall = readFileSync(join(root, 'kits', 'multica', 'install-openspec.sh'), 'utf8');
    assert.match(openspecInstall, /--scope global --tools claude,oh-my-pi/);
    assert.match(openspecInstall, /openspec config set profile custom/);
    const workflows = JSON.parse(openspecInstall.match(/config set workflows '([^']+)'/)[1]);
    assert.deepEqual(workflows.slice().sort(), [
      'apply', 'archive', 'bulk-archive', 'continue', 'explore', 'ff', 'new',
      'onboard', 'propose', 'sync', 'update', 'verify',
    ]);
    assert.match(openspecInstall, /\.agents\/skills \.claude\/skills \.omp\/agent\/skills/);
    assert.match(openspecInstall, /openspec-verify-change/);
    const ompDockerfile = readFileSync(join(root, 'kits', 'omp', 'omp.dockerfile'), 'utf8');
    assert.match(ompDockerfile, /^FROM docker\.io\/library\/node:24\.18\.0-bookworm-slim@sha256:[a-f0-9]{64} AS build$/m);
    assert.match(ompDockerfile, /^COPY --from=build \/usr\/local\/bin\/node \/usr\/local\/bin\/node$/m);
    assert.deepEqual(lifecycle.config.startup[1].command, ['node', '/home/agent/.local/share/agent-office/omp/resources.mjs']);
    assert.equal(lifecycle.config.startup[1].background, true);
    const script = readFileSync(join(root, 'kits', 'multica', 'start-daemon.sh'), 'utf8');
    const storage = '/usr/local/lib/teck-multica/storage.sh';
    const workerScript = readFileSync(new URL('../container/worker.sh', import.meta.url), 'utf8');
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/storage.sh'));
    assert.ok(readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8').includes('COPY storage.sh ' + storage));
    for (const launcher of [script, workerScript]) {
      assert.ok(launcher.includes('export PATH="/usr/local/lib/teck-multica/build-tools:$PATH"'));
      assert.doesNotMatch(launcher, /8787|headroom|kompress/i);
      assert.ok(launcher.split('multica daemon start')[0].includes('. ' + storage));
    }
    assert.match(script, /multica config set app_url "https:\/\/\$app_host"/);
    assert.match(script, /multica config set server_url "https:\/\/\$server_host"/);
    assert.match(script, /\. \/etc\/sandbox-persistent\.sh/);
    assert.match(script, /multica auth status/);
    assert.match(script, /multica login --token="\$\{MULTICA_BOOTSTRAP_PAT\}"/);
    assert.match(script, /env -u MULTICA_BOOTSTRAP_PAT multica daemon start/);
    assert.match(script, /multica daemon start/);
    const models = YAML.parseDocument(readFileSync(join(root, 'kits', 'multica', 'models.yml'), 'utf8'));
    assert.deepEqual(models.errors, []);
    const modelProvider = models.toJS().providers.litellm;
    assert.equal(models.toJS().providers.omniroute, undefined);
    assert.equal(modelProvider.baseUrl, 'https://litellm.tecklab.dk/v1');
    assert.equal(modelProvider.apiKey, 'LITELLM_API_KEY');
    assert.equal(models.toJS().providers['openai-codex'], undefined);
    assert.deepEqual(modelProvider.models.map(({ id }) => id), [
      'gpt-6.2-sol', 'gpt-6.3-astra', 'deepseek-v4.1-flash', 'gpt-6-luna', 'jev-1.14',
    ]);
    assert.ok(modelProvider.models.filter(({ id }) => id.startsWith('gpt-')).every(({ api }) => api === 'openai-responses'));
    assert.equal(modelProvider.models.find(({ id }) => id === 'deepseek-v4.1-flash').api, 'openai-completions');
    assert.equal(modelProvider.models.find(({ id }) => id === 'deepseek-v4.1-flash').compat.sessionHeader, 'x-litellm-session-id');
    assert.equal(modelProvider.models.find(({ id }) => id === 'deepseek-v4.1-flash').compat.supportsReasoningEffort, true);
    assert.deepEqual(modelProvider.models.find(({ id }) => id === 'deepseek-v4.1-flash').compat.extraBody.allowed_openai_params, ['reasoning_effort']);
    assert.equal(modelProvider.models.find(({ id }) => id === 'deepseek-v4.1-flash').thinking.defaultLevel, 'max');
    const judge = modelProvider.models.find(({ id }) => id === 'jev-1.14');
    assert.equal(judge.api, 'typesafe');
    assert.equal(judge.baseUrl, 'https://litellm.tecklab.dk');
    assert.deepEqual(judge.input, ['text']);
    assert.equal(modelProvider.headers?.['x-headroom-base-url'], undefined);
    const configText = readFileSync(join(root, 'kits', 'multica', 'config.yml'), 'utf8');
    const sharedText = readFileSync(join(import.meta.dirname, '../../../shared/runtime/omp/config.yml'), 'utf8');
    const config = YAML.parseDocument(configText);
    const shared = YAML.parseDocument(sharedText);
    assert.deepEqual(config.errors, []);
    assert.deepEqual(shared.errors, []);
    const configValues = config.toJS();
    assert.deepEqual(configValues.task.agentModelOverrides, {
      reviewer: 'litellm/gpt-6.2-sol',
      'security-reviewer': 'litellm/gpt-6.2-sol',
    });
    assert.equal(configValues.task.eager, 'preferred');
    assert.equal(configValues.task.isolation.enabled, true);
    assert.equal(configValues.github.enabled, true);
    assert.equal(configValues.git, undefined);
    assert.equal(configValues.commit, undefined);
    assert.equal(configValues.bash.gitGuard, undefined);
    assert.equal(configValues.secrets.enabled, 'on');
    assert.ok(manifest.provenance.some(row => row.destination === 'multica/extensions/protect-credentials.js'));
    assert.match(lifecycle.config.install[11].command, /extensions\/protect-credentials\.js/);
    assert.doesNotMatch(JSON.stringify(lifecycle.config.install), /managed-publication/);
    const { patterns } = configValues.bash;
    assert.deepEqual(patterns.slice(0, 3), [
      'git -C * * push*', 'git -C */* push*', 'git -C .. push*',
    ].map(match => ({ match, approval: 'deny' })));
    const allowed = patterns.filter(rule => rule.approval === 'allow');
    assert.equal(allowed.length, 4);
    for (const rule of allowed) {
      assert.deepEqual(patterns[patterns.indexOf(rule) - 1], { match: `${rule.match} *`, approval: 'deny' });
    }
    const denied = patterns.slice(3 + allowed.length * 2);
    assert.match(checkoutRules, /git -C <checkout> push origin HEAD:refs\/heads\/agent\//);
    assert.doesNotMatch(checkoutRules, /Set `cwd`/);
    assert.match(checkoutRules, /git push origin HEAD:refs\/heads\/agent\//);
    assert.match(checkoutRules, /Never.*`push_files`.*merge ancestry/);
    assert.deepEqual(denied, [
      'git push*', 'git -C * push*', 'git -c * push*', 'rtk git -C * push*', 'rtk git push*',
      'gh *', 'rtk gh *', 'rtk run*', 'rtk bypass*', 'rtk proxy*',
    ].map(match => ({ match, approval: 'deny' })));
    assert.equal(shared.toJS().github.enabled, true);
    assert.equal(configValues.modelRoles.default, 'litellm/gpt-6.2-sol');
    assert.equal(configValues.modelRoles.slow, 'litellm/gpt-6.3-astra');
    assert.equal(configValues.modelRoles.advisor, 'litellm/gpt-6.2-sol');
    assert.equal(configValues.modelRoles.task, 'litellm/deepseek-v4.1-flash:max');
    for (const [agent, model] of [
      ['senior-implementer', 'litellm/gpt-6.2-sol'],
      ['implementation-planner', 'litellm/gpt-6.2-sol'],
      ['architecture-analyst', 'litellm/gpt-6.3-astra'],
    ]) {
      const source = readFileSync(join(root, 'kits', 'multica', 'agents', agent + '.md'), 'utf8');
      const definition = YAML.parse(source.split(/^---\r?$/m)[1]);
      assert.equal(definition.name, agent);
      assert.equal(definition.model, model, agent);
      assert.equal(definition['thinking-level'], 'high', agent);
      assert.deepEqual(definition.spawns, [], agent);
      assert.equal(definition.advisor, false, agent);
      if (agent !== 'senior-implementer') {
        assert.deepEqual(definition.tools, ['read', 'grep', 'glob', 'lsp', 'ast_grep']);
        if (agent === 'implementation-planner') assert.match(source, /tasks\.md/);
      } else {
        assert.match(source, /Never require a shared .*--git-common-dir/);
      }
    }
    assert.equal(configValues.modelRoles.designer, 'litellm/deepseek-v4.1-flash:max');
    assert.equal(configValues.modelRoles.judge, 'litellm/jev-1.14');
    assert.equal(configValues.modelRoles.smol, 'litellm/gpt-6-luna');
    assert.deepEqual(configValues.enabledModels, modelProvider.models.filter(({ id }) => id !== 'jev-1.14').map(({ id }) => `litellm/${id}`));
    assert.equal(configValues.providers.openaiWebsockets, undefined);
    assert.equal(configValues.providers.maxInFlightRequests.omniroute, undefined);
    assert.equal(configValues.providers.maxInFlightRequests.litellm, 4);
    assert.equal(configValues.memory.backend, 'hindsight');
    assert.equal(configValues.hindsight.apiUrl, 'https://hindsight-api.tecklab.dk');
    assert.ok(!configValues.hindsight.apiToken);
    const worker = join(root, '.omp', 'agent');
    mkdirSync(worker, { recursive: true });
    const renderWorker = mode => execFileSync(process.execPath, [
      join(import.meta.dirname, '../container/configure-omp.mjs'), join(root, 'kits', 'multica'),
    ], { env: { ...process.env, HOME: root, USERPROFILE: root, MULTICA_WORKER_MODE: mode } });
    renderWorker('worker');
    const remoteConfig = YAML.parse(readFileSync(join(worker, 'config.yml'), 'utf8'));
    const remoteProvider = YAML.parse(readFileSync(join(worker, 'models.yml'), 'utf8')).providers.litellm;
    assert.deepEqual(remoteConfig.modelRoles, configValues.modelRoles);
    assert.equal(configValues.isolation?.backend ?? 'auto', 'auto');
    assert.equal(remoteConfig.task.isolation.enabled, true);
    assert.equal(remoteConfig.isolation.backend, 'rcopy');
    assert.equal(remoteConfig.hindsight.apiUrl, 'http://worker-credentials:8082');
    assert.equal(remoteConfig.browser.cdpUrl, 'http://127.0.0.1:9222');
    assert.equal(remoteProvider.baseUrl, 'http://worker-credentials:8081/v1');
    assert.equal(remoteProvider.headers?.['x-headroom-base-url'], undefined);
    assert.deepEqual(remoteProvider.models, modelProvider.models.map(model =>
      model === judge ? { ...model, baseUrl: 'http://worker-credentials:8081' } : model));
    renderWorker('leader');
    const leaderConfig = YAML.parse(readFileSync(join(worker, 'config.yml'), 'utf8'));
    assert.equal(leaderConfig.browser, undefined);
    assert.deepEqual({ ...leaderConfig, browser: remoteConfig.browser }, remoteConfig);
    assert.deepEqual(YAML.parse(readFileSync(join(worker, 'models.yml'), 'utf8')).providers.litellm, remoteProvider);
    assert.ok(!readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8').includes('mcp.json'));
    assert.match(readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8'), /COPY skills\/ /);
    assert.match(readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8'), /COPY WATCHDOG\.yml /);
    assert.match(readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8'), /COPY agents\/ /);
    assert.match(readFileSync(join(root, 'kits', 'multica', 'multica.dockerfile'), 'utf8'), /COPY extensions\/ /);
    assert.match(readFileSync(join(root, 'kits', 'multica', 'rtk-config.toml'), 'utf8'), /exclude_commands = \["git", "gh"\]/);
    const watchdog = YAML.parseDocument(readFileSync(join(root, 'kits', 'multica', 'WATCHDOG.yml'), 'utf8'));
    const reviewer = readFileSync(join(root, 'kits', 'multica', 'agents', 'quality-reviewer.md'), 'utf8');
    assert.deepEqual(watchdog.errors, []);
    const advisors = watchdog.toJS().advisors;
    assert.deepEqual(advisors.map(({ name }) => name), [
      'Implementation watchdog', 'Architecture', 'Security', 'Fixer', 'Final reviewer', 'Release',
    ]);
    assert.deepEqual(advisors.filter(({ enabled }) => enabled).map(({ name }) => name), ['Implementation watchdog', 'Architecture']);
    assert.equal(advisors.find(({ name }) => name === 'Architecture').reviewInterval, 1);
    assert.ok(advisors.every(({ model }) => !model || model.startsWith('litellm/gpt-6.2-sol')));
    assert.match(reviewer, /^---\nname: quality-reviewer/m);
    assert.match(reviewer, /^model: "@advisor"$/m);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
