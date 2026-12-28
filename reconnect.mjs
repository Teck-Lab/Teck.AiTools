import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'4d5c308b058463507af402b51d3e85bef671f9c3f210ccb19d95023bab683116');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'704a837548c864b2d30a351cc0cf9b6c930a634e65eb2a2950595892d51abeb9','6aa59762f9e592b1d192638da39413a2c4101fce1eaf0c20e7156546c9010577');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
