import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'95636c54220e77fb500f7f8ba82e9caade44eedc5059a2a4480ebf40773270f5');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'d56deb9fddb94465e156de46e4f0957ce45163b93a363e0fbe2c725718327bb2','8870131ac1c252b166e49cb32cf9f132e06801b7c3a505d78949538962f2683c');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
