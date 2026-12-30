import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'ad0f0aed96c6dd9a37e1a0bfafd07e7975ee196b0ec64b20f8eefaf33075fe1d');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'430ed91886ee5a6184a4412cc7ff6994abcb80177522faaf48f45ce0429dd40f','360a8810536e3e500ea88a29ab3bf6d2b391c5c1d68965f82877d1dc5a7b0d84');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
