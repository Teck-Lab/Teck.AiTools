import {fileURLToPath} from 'node:url';
import {verifyBundledRuntime,ensureNativeRuntime} from './portable-bootstrap.mjs';
let implementation;
export default async function activate(orca){
  const root=fileURLToPath(new URL('./host/',import.meta.url));
  verifyBundledRuntime(root,'2ee79aa4ec506457bc0591ed7c301cddd7ab04d4b60674273ff6ca6ece7e6a77');
  ensureNativeRuntime(fileURLToPath(new URL('./native-runtime.json.gz',import.meta.url)),'985c0ca1b4accc25555996fa466f28585305c25e164c6806c6388d68d8c001b3','94f2a413ec8a7e2dbebfe21a546f79216a7581017282e12aabb49757996c89d4');
  implementation=await import(new URL('./host/runtime/plugin-entry.mjs',import.meta.url).href);
  return implementation.default(orca);
}
export function deactivate(){return implementation?.deactivate?.();}
