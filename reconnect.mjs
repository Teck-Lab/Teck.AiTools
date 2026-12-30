import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'bc68439daff6adcfe6593e0fb9c896a01173ca9cccc9119f2712ff3b135cfca3');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'7a7d8dd6ad0b2e285f855232c6c5f6d5e31760b2d3e6c8021d06a7cd2ddcee9e','fbf8751f3c43320a3fd8f7016d067b4b98e3d3f4102d4acf5a266b2dd3aeb91f');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
