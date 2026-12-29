import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { renderOmpConfig } from '../shared/runtime/omp-profile.mjs';
import { orcaInputs } from './orca-inputs.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const provider = process.argv[2];
if (!['orca', 'paseo'].includes(provider)) throw new Error('Usage: node tools/materialize.mjs <orca|paseo>');
const buildRoot = path.join(repo, 'build');
const target = path.join(buildRoot, provider);
if (path.dirname(target) !== buildRoot || !target.startsWith(`${repo}${path.sep}`)) throw new Error('Unsafe output path');

function walk(root, prefix = '') {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) return walk(path.join(root, entry.name), relative);
    if (!entry.isFile()) throw new Error(`Unsupported source entry: ${relative}`);
    return [relative];
  });
}

const shared = path.join(repo, 'shared');
const overlay = path.join(repo, 'providers', provider);
if (!existsSync(shared) || !existsSync(overlay)) throw new Error('Run npm run import first');
const commonFiles = walk(shared).filter(file => {
  if (provider !== 'orca') return true;
  const relative = file.split(path.sep).join('/');
  if (relative.startsWith('kits/office/') || relative.startsWith('kits/omniroute/')) return false;
  if (relative.startsWith('runtime/omp/skills/agent-office/')) return false;
  if (/^runtime\/omp\/extensions\/(?:agent-office\.|lib\/(?:office-|agent-office\.LICENSE))/.test(relative)) return false;
  return !/^runtime\/omp\/(?:compression-combos\.json|orchestration\.yml|models\.yml|agents\/(?:implementation-worker|technical-planner)\.md)$/.test(relative);
});
const overlayFiles = walk(overlay);
const commonSet = new Set(commonFiles.map((file) => file.toLowerCase()));
for (const file of overlayFiles) {
  if (commonSet.has(file.toLowerCase())) throw new Error(`Shared/provider collision: ${file}`);
}
if (existsSync(target)) rmSync(target, { recursive: true, force: true });
for (const [root, files] of [[shared, commonFiles], [overlay, overlayFiles]]) {
  for (const file of files) {
    const from = path.join(root, file);
    if (!statSync(from).isFile()) throw new Error(`Not a file: ${from}`);
    const to = path.join(target, file);
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}
if (provider === 'orca') {
  for (const [file, outputs] of orcaInputs) {
    for (const output of outputs) {
      const dest = path.join(target, output);
      if (existsSync(dest)) throw Error('Orca asset collision: ' + output);
      mkdirSync(path.dirname(dest), { recursive: true });
      copyFileSync(path.join(repo, 'providers/multica', file), dest);
    }
  }
  const read = file => readFileSync(path.join(target, file), 'utf8').replaceAll('\r\n', '\n');
  const update = (file, render) => writeFileSync(path.join(target, file), render(read(file)));
  update('runtime/omp/config.yml', text => renderOmpConfig(text).replace('  eager: preferred', '  eager: default'));
  update('runtime/omp/mcp.json', text => {
    const config = JSON.parse(text);
    delete config.mcpServers.agentoffice;
    config.mcpServers['github-projects'].enabled = false;
    return JSON.stringify(config, null, 2) + '\n';
  });
  update('runtime/kits/workload/context.md', text => text.replace('## Browser automation',
    '## Interactive previews\n\nUse the Orca browser for interactive checks in the assigned worktree. Read skill://orca-cli/references/browser.md.\n\n## Separate headless browser checks'));
  update('runtime/omp/agents/security-auditor.md', text => text.replaceAll('OmniRoute', 'LiteLLM'));

  // The local source recipe installs one workload instead of the published
  // mixins. Give it the same build stages and installation commands.
  const workflow = read('kits/workflow/workflow.dockerfile');
  const [stages, copies] = workflow.split('FROM scratch\n');
  const [install, startup] = read('kits/workflow/workflow.yaml').split('      install:\n')[1].split('      startup:\n');
  if (!copies?.includes('COPY --chown=') || !install.includes('rtk init') || !startup?.includes('swap.sh')) throw Error('Review Orca workload composition');
  for (const file of ['swap.sh', 'dotnet.sh']) {
    copyFileSync(path.join(target, 'kits/workflow', file), path.join(target, 'runtime/kits/workload', file));
  }
  copyFileSync(path.join(target, 'kits/devtools/agent.targets'), path.join(target, 'runtime/kits/workload/agent.targets'));
  update('runtime/kits/workload/workload.dockerfile', text => text
    .replace('FROM scratch\nCOPY --from=full-build / /', stages.slice(stages.indexOf('FROM ')) +
      'FROM scratch\nCOPY --from=full-build / /\nCOPY agent.targets /opt/teck-build-cache/agent.targets\n' + copies.split('COPY --chown=')[0])
    .replace('ca-certificates curl libnss3-tools', 'ca-certificates curl fuse3 libnss3-tools'));
  update('runtime/kits/workload/workload.yaml', text => text
    .replace('          - api.nuget.org:443', read('kits/base/base.yaml').match(/^          - (?:multica\.tecklab\.dk|[^\s]+\.stripe\.(?:com|network)|b\.stripecdn\.com):443$/gm).join('\n') + '\n          - api.nuget.org:443')
    .replace('      startup:\n', install + '      startup:\n')
    .replace('\n\n  - type: com.docker.sandbox/agent-context@1', '\n' + startup + '\n  - type: com.docker.sandbox/agent-context@1'));
}
console.log(`Built ${provider}: ${commonFiles.length} shared + ${overlayFiles.length} provider files in ${target}`);
