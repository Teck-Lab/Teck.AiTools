import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'c6d2f28552f6495e078e59c1e13702676fb582114a0812b905b21fb57873b007');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'72d95c0d715ebcd175dc060505b25cbe48d37c9f7d994659b988e03803d7d4f5','0bb99c1830648713bd63397f23b270d916fab93f6bdecdf4fa1eea1934a9e063');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
