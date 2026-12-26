import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'ab13a99df13d7c51cfced563f303727ec64f19dd918840d6366e30a888f23872');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'b9ac72484cbba4d77fd1c79dde0eb8fc8eb2adb20d637e32e1b7a363a4b17fe0','a7309b05f2ae0d3c40790459ab40e08f002b2e7becdff0289fb5348c6e21fd78');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
