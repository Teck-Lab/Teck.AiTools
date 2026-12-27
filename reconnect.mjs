import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'05354bfbe9cb75cfdf0432972c93fc3436adb19bc3c5f04cb1cbfd7d73bcefb9');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'1048e189c2c80041330d42386cedc58cc53ebc439bc2fb9370e8e44571ae5c0c','b65001e169e980b6f86b96fa30100aadad7d535f1d60bfd702913366a94eee48');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
