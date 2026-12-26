import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { aiToolsIdentity, issuer, validateKitRelease } from '../native-ssh/src/kit-release.mjs';
import { kitNames } from './kit-source.mjs';
import { setDescriptor } from './oci-release.mjs';
import { buildPortablePlugin } from './package-portable-plugin.mjs';

// Consume the exact files from the signed set job, including reused components.
export function releaseLock({ image, descriptor, sourceCommit, componentCommit, version }) {
  const [ref, digest, ...extra] = image.trim().split('@');
  if (extra.length) throw Error('Invalid image reference');
  const text = descriptor.replaceAll('\r\n', '\n');
  const { kits } = JSON.parse(text.slice(text.indexOf('\n') + 1));
  const components = kits.map(({ ref, digest }, i) => ({ name: kitNames[i], ref, digest }));
  if (text !== setDescriptor('sha-' + componentCommit, components)) throw Error('Unexpected Orca set descriptor');
  return validateKitRelease({
    schemaVersion: 2, version, sourceCommit, componentCommit,
    set: { ref, digest }, components, verification: { issuer, identity: aiToolsIdentity },
  });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [folder, destination, sourceCommit, componentCommit = sourceCommit] = process.argv.slice(2);
  if (!sourceCommit) throw Error('Expected SET_DIR OUTPUT_DIR SOURCE_SHA [COMPONENT_SHA]');
  const { version } = JSON.parse(readFileSync(new URL('../orca-plugin.json', import.meta.url), 'utf8'));
  const kitRelease = releaseLock({
    image: readFileSync(join(folder, 'image-ref.txt'), 'utf8'),
    descriptor: readFileSync(join(folder, 'teck-aitools-orca.yaml'), 'utf8'),
    version, sourceCommit, componentCommit,
  });
  console.log(buildPortablePlugin({ destination, kitRelease }));
}
