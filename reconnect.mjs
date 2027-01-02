import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'3d188a4c33a98a0531bdae3da71a16e2b8171504e9e320b2683efd24da7a5fed');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'6986aa1548a643cd7ac3e72b7fddc1fdc378598632ebcb884c60e323c211d2bf','0658f0c9eef11f7d02d9014984ca71311aaee823d85934136766be3ad2c2fca0');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
