import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'8dc892a9111e60db7445e0fb153ff6d82755ab79cc4c8c1b8b6f192c285bfe1b');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'a781f6c5f151700976967743a4810e56751708d4fb3550192f531c72beafd7ab','8c8f7c754841bd0829cc17d9bf5b24c81f07f0ed31382d1ca0c9cfd366d640e0');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
