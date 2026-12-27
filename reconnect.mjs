import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'05354bfbe9cb75cfdf0432972c93fc3436adb19bc3c5f04cb1cbfd7d73bcefb9');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'5b4c0e8ee50788b6eae3ce49d263f42df5a6999bbbbc7f2eedc6233de8b1bf58','7ddc4019991ac731d780b2b9a572317f4b7ef1569ed5b1effd22a6f2a3416e25');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
