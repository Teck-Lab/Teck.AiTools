import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'f0861342d6eff08ed658fa798bdafb931d1d347ad794437cf9d47ab30189eb8f');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'69b6c4556e45f454a4d97888a10ccfb8c033e4759a5c07b26f2867dc9e6ffeae','86f0c3f003940fe2f4f03e3b30dfd6437cd696a67a94a270aebe6ae705738c3f');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
