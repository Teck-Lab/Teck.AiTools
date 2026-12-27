import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'fb1900deef2ea43ade4dd3297e07e3139bc3380ec62f8ee23381936e37dc149e');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'ce47fd793d91d02f461355369b8d4dceb28b8211bbe1e5aa7c7224657ac331e5','e41988788d81711ff8d86581031c1fbf3609180a380fdaad3045cab3f6730f41');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
