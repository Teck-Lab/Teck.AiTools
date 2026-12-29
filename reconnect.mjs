import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'1a523546f0802ffe36f5b859e8be3f031a4b8290ed2685554844e94efba3a536');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'5a150ca2fb5f99e26aadda0a145e71a4022795370498a8c9cc8a6755d3004898','894d9aecf6b9bab378abe21978c4ff5d5bdfd504a517880d4cdc52434f7fe538');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
