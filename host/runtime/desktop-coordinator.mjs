// Opt in per desktop session with omp -e. Keep the desktop's own provider
// and credentials. Only the worker role names come from the packaged kit.
import { readFileSync } from 'node:fs';
import YAML from './kubernetes/vendor/yaml/dist/index.js';
import activate from './omp/extensions/orca-orchestration.mjs';

export default function desktopCoordinator(pi) {
  const { modelRoles } = YAML.parse(readFileSync(new URL('./omp/config.yml', import.meta.url), 'utf8'));
  if (!modelRoles?.task || !modelRoles.slow || !modelRoles.advisor)
    throw Error('Missing Orca sandbox model roles.');
  return activate(pi, { remoteModels: modelRoles });
}
