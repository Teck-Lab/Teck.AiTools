import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'c1ac952ef6379d42b697135140d172eb0898bb3a3ec902e4bd02ca59f4b73ec6');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'e24fd331b6b5e3ab11ef7dfd27b89da17f1bbea943efb1decc62621f3b1976e9','927773e1ea5aa64223932206d6549953f9b1ff9e400398cd225ccc133f2c0ba2');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
