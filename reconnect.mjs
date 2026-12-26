import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'d87a0f2490826dbf6693bf57a1fd072ba098bef7463fe55557446f7821f0fa6f');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'e65bfb9c9983ed7ebf30767282787d959d045679a5258a3875885d659ab2e6e7','c6deb670237511c03d5965fc84345d797f984c7f37cb456d11cc1f5b4afbbdc2');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
