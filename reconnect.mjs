import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'f8509584bf2f4253354f5b789cb854dbf1408b00be6191148275868b03379979');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'590701621aef1e934b142720b850e9d7f910559044db9292cc7950a482c25dc0','e246c59917f4448ac9c390e77ff52d48258a0bd06f34e6dcd63baa8d2d869fa0');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
