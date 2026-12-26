import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const digestPattern = /^sha256:[a-f0-9]{64}$/;
const versionPattern = /^[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.-]+)?$/;
const components = ['base', 'omp', 'devtools', 'browser', 'kubernetes', 'workflow', 'office', 'litellm', 'mcphub'];
const commitPattern = /^[a-f0-9]{40}$/;
export const aiToolsIdentity = 'https://github.com/Teck-Lab/Teck.AiTools/.github/workflows/publish-kits.yml@refs/heads/main';
export const issuer = 'https://token.actions.githubusercontent.com';

// This lock is release output, not a mutable tag lookup. The approved plugin
// pins both the composition digest and the CI identity that signed it.
export function validateKitRelease(lock) {
  const aiTools = lock?.schemaVersion === 2;
  const registry = aiTools ? 'ghcr.io/teck-lab/teck-aitools-orca' : 'ghcr.io/teck-lab/teck-orca';
  const tag = aiTools ? `sha-${lock.sourceCommit}` : lock?.version;
  const componentTag = aiTools ? `sha-${lock.componentCommit}` : tag;
  if ((!aiTools && lock?.schemaVersion !== 1) || !versionPattern.test(lock.version ?? '') ||
      !commitPattern.test(lock.sourceCommit ?? '') || (aiTools && !commitPattern.test(lock.componentCommit ?? '')) ||
      lock.set?.ref !== `${registry}:${tag}` || !digestPattern.test(lock.set?.digest ?? '')) {
    throw Error('Invalid published Teck kit release; install a complete released plugin');
  }
  if (!Array.isArray(lock.components) || lock.components.length !== components.length ||
      new Set(lock.components.map(c => c.name)).size !== components.length ||
      lock.components.some(c => !components.includes(c.name) || c.ref !== `${registry}/${c.name}:${componentTag}` || !digestPattern.test(c.digest ?? ''))) {
    throw Error('Published Teck kit release has an incomplete or conflicting component set');
  }
  const identity = aiTools ? aiToolsIdentity : `https://github.com/Teck-Lab/Teck.Orca/.github/workflows/release-kits.yml@refs/tags/v${lock.version}`;
  if (lock.verification?.issuer !== issuer || lock.verification?.identity !== identity) {
    throw Error('Published Teck kit release has an unexpected signing identity');
  }
  return lock;
}

export function selectKitRelease(assetRoot, { sourceDevelopment = false } = {}) {
  const path = join(assetRoot, 'assets/kit-release.json');
  if (existsSync(path)) {
    const lock = validateKitRelease(JSON.parse(readFileSync(path, 'utf8')));
    const reference = `${lock.set.ref}@${lock.set.digest}`;
    const cosign = lock.schemaVersion === 2;
    return { kind: 'published', reference, verifier: cosign ? 'cosign' : 'sbx',
      version: lock.version, digest: lock.set.digest,
      verifyArgs: [...(cosign ? [] : ['kit']), 'verify', reference,
        '--certificate-identity', lock.verification.identity, '--certificate-oidc-issuer', lock.verification.issuer] };
  }
  // Retained for explicit source development of the pre-modular image only.
  // Distributed packages require a release lock and cannot silently fall back
  // to a large local build or a mutable registry tag.
  if (sourceDevelopment && existsSync(join(assetRoot, 'assets/kits/workload/workload.yaml'))) {
    return { kind: 'source-development', args: [join(assetRoot, 'assets/kits/workload'),
      '--kit', join(assetRoot, 'assets/kits/litellm'), '--kit', join(assetRoot, 'assets/kits/mcphub')] };
  }
  throw Error('This plugin has no published sandbox kit release. Install a released Teck plugin; no sandbox was created.');
}
