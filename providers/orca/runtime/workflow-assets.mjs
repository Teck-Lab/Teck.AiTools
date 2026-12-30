// Canonical managed update set; build mirrors this module into native-ssh/.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
export function workflowFiles(ompRoot, launchRoot) {
  const roots = ['extensions/protect-credentials.js', 'extensions/hide-secret-scanning-values.js',
    'extensions/omniroute-research.ts', 'extensions/lib/mcphub-client.mjs', 'extensions/lib/mcphub-search.mjs', 'extensions/lib/mcphub-firecrawl.mjs',
    'RULES.md', 'WATCHDOG.yml', 'agents/technical-planner.md',
    'agents/implementation-worker.md', 'agents/implementation-planner.md', 'agents/senior-implementer.md', 'agents/correctness-reviewer.md', 'agents/security-auditor.md',
    'skills/orca-feature-workflow', 'skills/orca-workers', 'skills/orca-prototype', 'skills/orca-deliver', 'skills/orca-multica-handoff', 'skills/github-execution-planning', 'skills/github-publication',
    'skills/stripe-best-practices', 'skills/stripe-docs', 'skills/orca-cli', 'skills/orchestration', 'skills/orca-per-workspace-env', 'orca-guides.json',
    'skills/dotnet-unit-testing', 'skills/dotnet-integration-testing', 'skills/dotnet-test-execution', 'skills/dotnet-test-quality',
    'skills/browser-end-to-end-testing', 'skills/nx-run-tasks', 'skills/nx-workspace', 'skills/aspire', 'skills/aspire-init', 'skills/aspireify',
    'skills/aspire-orchestration', 'skills/aspire-monitoring', 'skills/aspire-deployment',
    'skills/aspire-project-v2-migration', 'skills/aspire-terminals', 'aspire-skills.json', 'aspire-skills.LICENSE', 'skills/keycloak-auth-services', 'skills/keycloak-administration', 'keycloak-skills.json', 'keycloak-skills.LICENSE'];
  const files = [];
  function walk(path, relative) {
    for (const child of readdirSync(path, { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name))) {
      if (child.isSymbolicLink()) throw Error('Workflow asset symlink refused');
      if (child.isDirectory()) walk(join(path, child.name), `${relative}/${child.name}`);
      else files.push([`${relative}/${child.name}`, readFileSync(join(path, child.name))]);
    }
  }
  for (const relative of roots) {
    const path = join(ompRoot, relative);
    if (/\.(?:mjs|js|ts|yml|md|json|LICENSE)$/.test(relative)) files.push([relative, readFileSync(path)]);
    else walk(path, relative);
  }
  for (const name of ['omp-launch.mjs', 'omp-launch-policy.mjs']) files.push([`runtime/${name}`, readFileSync(join(launchRoot, name))]);
  return files;
}
export const workflowDigest = files => createHash('sha256').update(Buffer.concat(files.flatMap(([path, bytes]) => [Buffer.from(path), bytes]))).digest('hex');

export const retiredEntrypoints = [
  'agents/implementer.md',
  'extensions/orca-orchestration.mjs', 'extensions/agent-office.ts',
  'extensions/agent-office.mjs', 'skills/agent-office/SKILL.md',
];

// Used by both the native SSH recipe and the panel updater. Only migrate
// the old Teck default. Preserve user-defined servers and explicit choices.
export function upgradeMcp(config) {
  const servers = config.mcpServers ??= {};
  const office = servers.agentoffice;
  if (office?.type === 'stdio' && office.command === 'node' && office.args?.length === 1 &&
      office.args[0] === '/home/agent/.omp/agent/extensions/lib/office-mcp.mjs') delete servers.agentoffice;
  const legacy = servers['github-projects'];
  if (legacy?.url === 'https://mcp.tecklab.dk/mcp/github-projects' && legacy.enabled === undefined)
    legacy.enabled = false;
  servers.firecrawl ??= { type: 'http', url: 'https://mcp.tecklab.dk/mcp/firecrawl',
    headers: { Authorization: 'Bearer ${MCPHUB_API_KEY}' }, timeout: 120000 };
  return config;
}
