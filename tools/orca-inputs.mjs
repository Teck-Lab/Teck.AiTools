// Reuse only portable assets. Daemon credentials, Git publication and issue
// ownership belong to each provider's runtime.
export const orcaInputs = new Map([
  ['runtime/omp/skills/multica-openspec/references/lifecycle.md',
    ['runtime/omp/skills/orca-feature-workflow/references/lifecycle.md']],
  ['kits/litellm/litellm.yaml', ['kits/litellm/litellm.yaml', 'runtime/kits/litellm/litellm.yaml']],
  ...['install-openspec.sh', 'rtk-config.toml'].map(file => [
    'kits/multica/' + file, ['kits/workflow/' + file, 'runtime/kits/workload/' + file],
  ]),
  ...['models.yml', 'agents/implementation-planner.md', 'agents/senior-implementer.md',
    'extensions/protect-credentials.js', 'extensions/hide-secret-scanning-values.js']
    .map(file => ['runtime/omp/' + file, ['runtime/omp/' + file]]),
]);
