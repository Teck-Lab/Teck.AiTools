import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'ac374f723b1630f9f900f7096330aa0bdd61659d49ad95f82de89da2abcb4c93');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'1867c524a09db90daf8b4483fbd701370ea42bebce251cfd539229658952a240','bf4cd76eb6c909fb2964d4a89b4f3f1c1b4e0426fb52f6dea3ef8de89229055c');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
