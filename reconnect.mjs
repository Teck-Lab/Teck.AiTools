import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'55e50481029c9b2884728d5232581c3ee3b576d7b26b1c70dd7624291a50e647');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'5601dcb4e8c78da1905bf0eccf042b172cb2c3c176d56c9d416737484427a034','a30d40ac0ef2c20a6ea989fec198ed0602a86b3b3ea0ab0e240f59ae158927e0');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
