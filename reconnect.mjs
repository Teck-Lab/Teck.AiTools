import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'f9e117d9f19b740edc71de73a6658a1451d3c1ca98eed73d2f4077587d6dc1ca');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'2b1af61a9d47408373eb7f9427d48d791f4cac62185b01525513ef1b88a555e2','a268359714573a7afc1c2ceff234baf0e97597933229d49afac34089f97a1a3d');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
