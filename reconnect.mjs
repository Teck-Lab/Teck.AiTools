import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'05354bfbe9cb75cfdf0432972c93fc3436adb19bc3c5f04cb1cbfd7d73bcefb9');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'2fcd9d4d0b571444810e22bad0c3c2970445d1efcd2357abcbc0f3645d30d7dc','8ba04b4d8255ee4302aa891e055ad1799b3e32a20f7b2befa4bcd6fd6c0f71aa');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
