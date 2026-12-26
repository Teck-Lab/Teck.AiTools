var __orcadModuleUrl = require("node:url").pathToFileURL(__filename).href;
var Ee=Object.defineProperty;var sr=Object.getOwnPropertyDescriptor;var ar=Object.getOwnPropertyNames;var dr=Object.prototype.hasOwnProperty;var cr=(e,t)=>{for(var n in t)Ee(e,n,{get:t[n],enumerable:!0})},lr=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of ar(t))!dr.call(e,o)&&o!==n&&Ee(e,o,{get:()=>t[o],enumerable:!(r=sr(t,o))||r.enumerable});return e};var ur=e=>lr(Ee({},"__esModule",{value:!0}),e);var ms={};cr(ms,{closeOrchestrationReader:()=>Se,handleOrchestrationRead:()=>or});module.exports=ur(ms);var rr=require("node:worker_threads");var Ne=require("node:fs"),Lt=require("node:path");function Y(e){return e instanceof Error?e.message:String(e)}var pr=5,fr=6;var _r=14;var mr=/SQLITE_(?:BUSY|LOCKED)|database (?:is )?(?:busy|locked)/i;function ct(e){if(!e||typeof e!="object")return null;let t="errcode"in e?e.errcode:void 0;return typeof t=="number"&&Number.isFinite(t)?t&255:null}function hr(e){let t=ct(e);return t===pr||t===fr?!0:mr.test(Y(e))}function lt(e){return hr(e.error)?"contended":ct(e.error)===_r&&e.databaseFileExists?"wal-index-unavailable":"unreadable"}var V=class{readBigInts;constructor(t=!1){this.readBigInts=t}row(t){if(!this.readBigInts)for(let n in t){if(!Object.hasOwn(t,n))continue;let r=t[n];typeof r=="bigint"&&(t[n]=this.integer(r))}return t}result(t){return{changes:this.integer(t.changes,!1),lastInsertRowid:this.integer(t.lastInsertRowid,!1)}}integer(t,n=!0){if(this.readBigInts)return BigInt(t);let r=Number(t);if(!Number.isSafeInteger(r)){if(!n)return BigInt(t);throw new RangeError("SQLite integer cannot be represented safely as a JavaScript number")}return r}};function ut(e){let t=0;for(let n of e)typeof n=="string"?t+=Buffer.byteLength(n):ArrayBuffer.isView(n)&&(t+=n.byteLength);return t}var Z=0,ht=8,gt=16,St=32,Et=gt+St,Rt=224,ks=Et+Rt,B,pt,ft,_t,ee=0;function mt(e,t,n,r,o){let s=Math.min(r.length,n-1),i=o?r.length-s:0;for(let l=0;l<s;l+=1){let a=r.charCodeAt(i+l);e[t+l]=a>126||a<32?63:a}e[t+s]=0}function At(){return B!==void 0}function Re(e,t,n,r){if(!B)return;let{sequence:o,view:s,bytes:i}=B;Atomics.store(o,Z,++ee),s.setFloat64(ht,n,!0),e!==pt&&(mt(i,gt,St,e,!1),pt=e),(t!==ft||r!==_t)&&(mt(i,Et,Rt,t,r),ft=t,_t=r),Atomics.store(o,Z,++ee)}function kt(){if(!B)return;let{sequence:e,view:t}=B;Atomics.store(e,Z,++ee),t.setFloat64(ht,0,!0),Atomics.store(e,Z,++ee)}var gr=performance.timeOrigin,Ae=!1,N=8,ke=Array.from({length:N},()=>""),Te=Array.from({length:N},()=>""),Tt=Array.from({length:N},()=>0),wt=Array.from({length:N},()=>-1),k=0,Sr="",Er="",Rr=0,Ar=-1,we=0,kr,bt=0;function yt(){if(typeof process.threadCpuUsage!="function")return-1;let{user:e,system:t}=process.threadCpuUsage();return(e+t)/1e3}var Ot=-2,Tr="fd";function x(e,t){if(!Ae&&!At())return Ot;let n=performance.now();if(k<N){let r=k-1,o=t===Tr&&r>=0&&be(ke[r])?Te[r]:t,s=gr+n;ke[k]=e,Te[k]=o,Tt[k]=s,wt[k]=Ae?yt():-1,Re(e,o,s,be(e))}return k+=1,n}function L(e,t,n){if(e===Ot)return;k-=1;let r=k>=0&&k<N?wt[k]:-1;if(k===0)kt();else if(k<N){let o=k-1,s=ke[o];Re(s,Te[o],Tt[o],be(s))}if(Ae){let o=performance.now(),s=o-Math.max(e,bt);if(s>0&&s>we){let i=r>=0?yt():-1,l=r>=0&&i>=0?Math.max(0,i-r):void 0;wr(t,n,e,o,l)}}}function wr(e,t,n,r,o){let s=r-Math.max(n,bt);s>0&&s>we&&(Sr=e,Er=t,Rr=n,Ar=r-n,we=s,kr=o)}function be(e){return e==="fsync"||e.startsWith("fs.")||e.startsWith("child_process.")}var ye=64*1024;function te(e){let t=0,n=0;for(let r=0;r<e.length;r+=1){let o=e[r];if(typeof o=="string"?t+=o.length:ArrayBuffer.isView(o)&&(n+=o.byteLength),n+t>ye)return!0}return n+3*t>ye&&ut(e)>ye}function It(e){return!!(e&&typeof e=="object"&&"code"in e&&e.code==="ERR_INVALID_STATE")}function C(e){try{e?.close?.()}catch(t){if(!It(t))throw t}}function br(e){try{e?.return?.()}catch(t){if(!It(t))throw t}}var ne=class{constructor(t,n="",r="",o=!1,s){this.prepare=t;this.database=n;this.sql=r;this.onActivity=s;this.integers=new V(o),this.statement=this.prepareStatement()}prepare;database;sql;onActivity;integers;statement;activeIterators=0;pendingClose;prepareStatement(){let t=this.prepare();return t.setReadBigInts(!0),t}activeStatement(){return this.statement??=this.prepareStatement()}all(...t){this.onActivity?.();let n=x(this.database,this.sql),r,o;try{r=(te(t)||this.activeIterators>0?o=this.prepareStatement():this.activeStatement()).all(...t)}finally{C(o),L(n,this.database,this.sql)}if(!this.integers.readBigInts)for(let s=0;s<r.length;s+=1)this.integers.row(r[s]);return r}get(...t){this.onActivity?.();let n=x(this.database,this.sql),r,o;try{r=(te(t)||this.activeIterators>0?o=this.prepareStatement():this.activeStatement()).get(...t)}finally{C(o),L(n,this.database,this.sql)}return r===void 0?void 0:this.integers.row(r)}run(...t){this.onActivity?.();let n=x(this.database,this.sql),r;try{let o=te(t)||this.activeIterators>0?r=this.prepareStatement():this.activeStatement();return this.integers.result(o.run(...t))}finally{C(r),L(n,this.database,this.sql)}}*iterate(...t){this.onActivity?.();let n,r,o,s=!1;try{let i=te(t)||this.activeIterators>0?r=this.prepareStatement():o=this.activeStatement();for(o&&(this.activeIterators+=1),n=i.iterate(...t),t.length=0;;){let l=x(this.database,this.sql),a;try{a=n.next()}finally{L(l,this.database,this.sql)}if(a.done){s=!0;break}yield this.integers.row(a.value)}}finally{try{s||br(n)}finally{if(n=void 0,C(r),o&&(this.activeIterators-=1,this.activeIterators===0&&this.pendingClose)){let i=this.pendingClose;this.pendingClose=void 0;for(let l of i)C(l)}t.length=0}}}setReadBigInts(t){this.integers.readBigInts=t}close(t=!1){let n=this.statement;if(this.statement=void 0,t){if(C(n),this.pendingClose){let r=this.pendingClose;this.pendingClose=void 0;for(let o of r)C(o)}return}if(n){if(this.activeIterators>0){(this.pendingClose??=[]).push(n);return}C(n)}}};var yr=/\(\s*\*\s*\)/g,Or=/^\s*PRAGMA\b/i,Ir=/^\s*PRAGMA\s+(?:[A-Za-z_][A-Za-z0-9_]*\.)?(?:data_version|schema_version|user_version|freelist_count|page_count|journal_mode)\s*;?\s*$/i;function Oe(e){return Or.test(e)?Ir.test(e):!e.replace(yr,"").includes("*")}function Ie(){return typeof process.getBuiltinModule=="function"?process.getBuiltinModule("node:sqlite"):void 0}function Ce(e,t){return typeof e=="object"&&e!==null&&typeof Reflect.get(e,t)=="function"}function Cr(e){return Ce(e,"DatabaseSync")}function Ct(){let e=Ie();if(!Cr(e))throw new Error("node:sqlite is unavailable in this Node.js runtime");return e.DatabaseSync}function Nt(e){return Ce(e,"backup")}function Nr(e){return typeof e=="object"&&e!==null&&"Bun"in e&&Ce(e.Bun,"gc")}function xt(){let e=globalThis;Nr(e)&&e.Bun.gc(!0)}var xr=256,Lr=/^\s*shrink_memory\b/i,Dr=/\b(?:ALTER|CREATE|DROP|REINDEX|VACUUM|ATTACH|DETACH)\b/i,xe=class{db;readOnly;readBigInts;statementCache=new Map;lastPreparedSql;lastPreparedStmt;lastQueryAt=0;activityTrackingSuppressedDepth=0;activityListener=null;label;noteQueryActivity=()=>{this.activityTrackingSuppressedDepth===0&&(this.lastQueryAt=Date.now(),this.activityListener?.())};constructor(t,n={}){this.label=(0,Lt.basename)(String(t));let r=n.readonly===!0||n.foreignReadOnly===!0;if(this.readOnly=r,this.readBigInts=n.readBigInts===!0,n.fileMustExist&&t!==":memory:"&&!(0,Ne.existsSync)(t))throw new Error(`SQLite database does not exist: ${String(t)}`);let o=Ct(),s=i=>new o(t,n.foreignReadOnly?{readOnly:i,...n.readBigInts?{readBigInts:!0}:{},timeout:n.timeout,defensive:!0,limits:{attach:0}}:{readOnly:i,...n.readBigInts?{readBigInts:!0}:{},timeout:n.timeout});if(this.db=s(r||n.readonly),n.foreignReadOnly)try{this.applyPragma("query_only = ON"),this.applyPragma("trusted_schema = OFF")}catch(i){throw this.db.close(),i}if("bun"in process.versions&&r&&this.isWalIndexMissing()&&(0,Ne.existsSync)(t)){let i;try{i=s(!1),i.exec(n.foreignReadOnly?"PRAGMA trusted_schema = OFF; PRAGMA schema_version":"PRAGMA schema_version"),this.readHeader()}catch{}finally{i?.close()}}}readHeader(){this.applyPragma("schema_version")}isWalIndexMissing(){try{return this.readHeader(),!1}catch(t){return lt({error:t,databaseFileExists:!0})==="wal-index-unavailable"}}clearStatementCache(t=!1){for(let n of this.statementCache.values())try{n.close?.(t)}catch{}this.statementCache.clear(),this.lastPreparedSql=void 0,this.lastPreparedStmt=void 0}get lastActivityAt(){return this.lastQueryAt}onActivity(t){this.activityListener=t}withoutActivityTracking(t){this.activityTrackingSuppressedDepth+=1;try{return t()}finally{this.activityTrackingSuppressedDepth-=1}}exec(t){this.noteQueryActivity(),Dr.test(t)&&this.clearStatementCache();let n=x(this.label,t);try{this.db.exec(t)}finally{L(n,this.label,t)}}function(t,n){this.db.function(t,n)}prepare(t){if(t===this.lastPreparedSql&&this.lastPreparedStmt!==void 0)return this.lastPreparedStmt;let n=this.statementCache.get(t);if(n)return this.statementCache.delete(t),this.statementCache.set(t,n),this.lastPreparedSql=t,this.lastPreparedStmt=n,n;let r=new ne(()=>this.db.prepare(t),this.label,t,this.readBigInts,this.noteQueryActivity);if(Oe(t)){if(this.statementCache.size>=xr){let o=this.statementCache.keys().next().value;if(o!==void 0){let s=this.statementCache.get(o);this.statementCache.delete(o),this.lastPreparedSql===o&&(this.lastPreparedSql=void 0,this.lastPreparedStmt=void 0);try{s?.close?.()}catch{}}}this.statementCache.set(t,r),this.lastPreparedSql=t,this.lastPreparedStmt=r}return r}pragma(t,n){return Lr.test(t)?this.withoutActivityTracking(()=>this.applyPragma(t,n)):this.applyPragma(t,n)}applyPragma(t,n){let r=`PRAGMA ${t}`,o=Oe(r),s=this.prepare(r);try{if(n?.simple){let i=s.get();return i?Object.values(i)[0]:void 0}return s.all()}finally{o||s.close?.()}}get isTransaction(){return this.db.isTransaction}async backup(t,n){if(this.db.isTransaction)throw new Error("SQLite backup requires an idle database connection");let r=Ie();if(!Nt(r))throw new Error("Asynchronous SQLite backup is unavailable in this Node.js runtime");await r.backup(this.db,t,n??{})}close(){if(this.activityListener=null,this.clearStatementCache(!0),"bun"in process.versions&&!this.readOnly)try{this.applyPragma("busy_timeout = 0"),this.applyPragma("wal_checkpoint(TRUNCATE)")}catch{}"bun"in process.versions&&xt(),this.db.close()}},Dt=xe;function Wr(e){typeof e!="number"&&e.unref?.()}var re=class{constructor(t=3e4){this.delayMs=t;this.quietWindowMs=t}delayMs;timer=null;lastActivityAt=0;scheduledFireAt=0;quietWindowMs;getDb=null;clear(){this.getDb=null,this.scheduledFireAt=0,this.timer!==null&&(clearTimeout(this.timer),this.timer=null)}noteActivity(t){this.timer===null&&this.schedule(t)}schedule(t,n=this.delayMs){let r=Date.now();this.getDb=t,this.lastActivityAt=r;let o=Math.max(0,n),s=this.timer===null||o<=0||this.quietWindowMs<=0&&o>0||r+o<this.scheduledFireAt;this.quietWindowMs=o,s&&(this.timer!==null&&(clearTimeout(this.timer),this.timer=null),this.arm(o,r))}arm(t,n=Date.now()){this.scheduledFireAt=n+t,this.timer=setTimeout(()=>{this.timer=null,this.scheduledFireAt=0;let r=this.getDb;if(!r)return;let o=r();if(!o){this.getDb=null;return}let s=Date.now(),i=Math.max(this.lastActivityAt,o.lastActivityAt??0),l=this.quietWindowMs-(s-i);if(l>0){this.arm(Math.min(l,this.quietWindowMs),s);return}if(this.getDb=null,!o.isTransaction)try{o.pragma("shrink_memory")}catch{}},t),Wr(this.timer)}};var We=require("node:v8"),R=require("node:worker_threads");var v=require("node:fs"),vr=256*1024;function Wt(e,t){((0,v.statSync)(e,{throwIfNoEntry:!1})?.size??0)>vr&&(0,v.renameSync)(e,`${e}.1`),(0,v.appendFileSync)(e,`${JSON.stringify(t)}
`)}var Mr=Object.getOwnPropertyDescriptor(Map.prototype,"size")?.get,Fr=Object.getOwnPropertyDescriptor(Set.prototype,"size")?.get,Pr=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,"byteLength")?.get,Hr=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),"byteLength")?.get,Ur=Object.getOwnPropertyDescriptor(DataView.prototype,"byteLength")?.get,Br=Map.prototype.entries,$r=Set.prototype.values;function vt(e){let t=0,n=0,r=0,o=0,s=0,i=!1,l=new Set,a=[[e,1]],u=(d,c)=>a.length>=2048||++s>16384?(i=!0,!1):(a.push([d,c]),!0);for(;a.length>0;){if(o>=2048){i=!0;break}o+=1;let[d,c]=a.pop();if(r=Math.max(r,c),typeof d=="string"){n+=d.length;continue}if(d===null||typeof d!="object"){n+=8;continue}if(l.has(d))continue;if(l.add(d),d instanceof ArrayBuffer){n+=Number(Pr?.call(d)??0);continue}if(ArrayBuffer.isView(d)){n+=Number((d instanceof DataView?Ur:Hr)?.call(d)??0);continue}if(d instanceof Map){t+=Number(Mr?.call(d)??0);for(let[m,_]of Br.call(d))if(!u(m,c+1)||!u(_,c+1))break;continue}if(d instanceof Set){t+=Number(Fr?.call(d)??0);for(let m of $r.call(d))if(!u(m,c+1))break;continue}if(Array.isArray(d)){t+=d.length,i||=d.length>2048;for(let m=0;m<Math.min(d.length,2048);m+=1){let _=Object.getOwnPropertyDescriptor(d,m);if(_&&"value"in _&&!u(_.value,c+1))break}continue}let f=Object.keys(d);f.length>64&&(t+=f.length,i||=f.length>2048);for(let m of f){let _=Object.getOwnPropertyDescriptor(d,m);if(_&&"value"in _&&(n+=m.length,!u(_.value,c+1)))break}}return{kind:jr(e),items:t,bytes:n,depth:r,truncated:i}}function Mt(e){return e.bytes>=16777216||e.items>=5e4||e.depth>=100||e.truncated&&(e.bytes>=4194304||e.items>=1e4)}function jr(e){if(e===null||typeof e!="object")return typeof e;for(let t of["type","kind","command","op"]){let n=Object.getOwnPropertyDescriptor(e,t)?.value;if(typeof n=="string")return n.slice(0,64)}return"object"}var qr="orca.worker-send-ledger.v1",Kr="orca.worker-large-send-log.v1";var Gr=48,Le=192,$=40,Jr=0,Xr=4,Ft=8,zr=16,Qr=24,Yr=32,Pt=40,Vr=48,Zr=56,Ut=64,Bt=Ut+$,$t=Bt+$,Ht=$t+$,jt=process.versions.bun!==void 0;function eo(){let e=(0,R.getEnvironmentData)(qr);return e instanceof SharedArrayBuffer?e:void 0}function to(e){return(e*Le+Jr)/4}function De(e,t,n){for(let r=0;r<$;r+=1){let o=r<$-1&&r<n.length?n.charCodeAt(r):0;e.setUint8(t+r,o>126||o<32&&o!==0?63:o)}}function no(e,t){let n=new Int32Array(e);for(let r=0;r<Gr;r+=1)if(Atomics.compareExchange(n,to(r),0,t)===0)return r}function qt(e){let t=R.parentPort,n=eo();if(R.isMainThread||!t||!n)return;let r=no(n,R.threadId);if(r===void 0)return;let o=new DataView(n,r*Le,Le),s=ro(e);De(o,Ut,s);let i=(0,R.getEnvironmentData)(Kr),l=t.postMessage;Object.defineProperty(t,"postMessage",{configurable:!0,writable:!0,value:(...a)=>{try{let u=vt(a[0]);oo(o,u),typeof i=="string"&&Mt(u)&&io(i,s,u)}catch{}l.call(t,...a)}})}function ro(e){return typeof R.threadName=="string"&&R.threadName.startsWith("orca")?R.threadName:e}function oo(e,t){e.setFloat64(Ft,e.getFloat64(Ft,!0)+1,!0),e.setFloat64(zr,Date.now(),!0),e.setFloat64(Qr,t.bytes,!0),e.setFloat64(Ht,e.getFloat64(Ht,!0)+t.bytes,!0),e.setFloat64(Yr,t.items,!0),e.setInt32(Xr,t.depth,!0),e.setInt32(Zr,t.truncated?1:0,!0),De(e,Bt,t.kind),t.bytes>e.getFloat64(Pt,!0)&&(e.setFloat64(Pt,t.bytes,!0),De(e,$t,t.kind)),jt||e.setFloat64(Vr,(0,We.getHeapStatistics)().used_heap_size,!0)}function io(e,t,n){Wt(e,{at:new Date().toISOString(),pid:process.pid,role:t,threadId:R.threadId,...n,heapUsedMB:jt?0:Math.round((0,We.getHeapStatistics)().used_heap_size/2**20)})}var so=`
  SELECT u.dispatch_id, u.message_id, pr.conversation_id, pr.home_run_id, pr.run_id, relay.sequence
    FROM page u
    LEFT JOIN dispatch_contexts d ON unlikely(d.id = u.dispatch_id)
    LEFT JOIN peer_runs pr ON unlikely(pr.run_id = d.run_id)
      AND pr.peer_fingerprint = ? AND pr.state = 'open'
    LEFT JOIN peer_mail_conversations c ON unlikely(c.conversation_id = pr.conversation_id)
      AND +c.peer_fingerprint = pr.peer_fingerprint AND c.role = 'peer'
    LEFT JOIN messages m ON unlikely(m.id = u.message_id)
      AND m.type = 'worker_done' AND m.to_handle = 'run:' || pr.run_id
    LEFT JOIN federation_relay_items relay ON unlikely(relay.dispatch_id = c.conversation_id)
      AND relay.direction = 'to_home' AND unlikely(relay.message_id = m.id)
      AND relay.kind = 'worker_mail' AND relay.acked_at IS NOT NULL
   ORDER BY u.dispatch_id, u.message_id`;function Kt(e,{peer:t,cursor:n,limit:r}){let o=e.db.prepare(`WITH page AS (
        SELECT dispatch_id, message_id FROM unread_worker_report_dispatches
         WHERE (dispatch_id, message_id) > (?, ?)
         ORDER BY dispatch_id, message_id LIMIT ?
      ) ${so}`).all(n?.dispatchId??"",n?.messageId??"",r,t),s=[];for(let a of o)a.sequence!==null&&s.push({dispatchId:String(a.dispatch_id),messageId:String(a.message_id),conversationId:String(a.conversation_id),homeRunId:String(a.home_run_id),peerRunId:String(a.run_id),sequence:Number(a.sequence)});let i=o.at(-1),l=i&&o.length===r?{dispatchId:String(i.dispatch_id),messageId:String(i.message_id)}:void 0;return{reports:s,next:l}}function Gt(e,{pin:t,reports:n}){let r=e.db.prepare(`SELECT 1 FROM messages m
       JOIN message_dispatch_provenance p ON unlikely(p.message_id = m.id)
       JOIN remote_dispatches d ON unlikely(d.dispatch_id = p.dispatch_id)
       JOIN remote_run_links l ON unlikely(l.conversation_id = d.conversation_id)
      WHERE unlikely(m.id = ?) AND +p.dispatch_id = ?
        AND d.conversation_id = ? AND d.run_id = ?
        AND d.environment_id = ? AND m.run_id = d.run_id AND m.to_handle = 'run:' || d.run_id
        AND m.read = 1 AND m.type = 'worker_done' AND m.delivery_contract <> 'audit_only'
        AND l.run_id = d.run_id AND l.environment_id = d.environment_id AND l.state = 'open'
        AND l.peer_run_id = ? AND l.last_imported_sequence >= ?
        AND l.peer_fingerprint = ? AND l.home_fingerprint = ? AND l.pairing_revision IS ?`);return n.filter(o=>r.get(o.messageId,o.dispatchId,o.conversationId,o.homeRunId,t.environment_id,o.peerRunId,o.sequence,t.peer_fingerprint,t.home_fingerprint,t.pairing_revision))}function M(e,t){if(t<=0)return"";if(e.length<=t)return e;let n=ao(e.charCodeAt(t-1))?t-1:t;return e.slice(0,n)}function ao(e){return e>=55296&&e<=56319}var lo=280,oe=50;function Jt(e){let t=e;try{let r=JSON.parse(e);if(r&&typeof r=="object"){let o="subject"in r?r.subject:null,s="body"in r?r.body:null;t=typeof s=="string"&&s.trim()?s:typeof o=="string"?o:""}}catch{}return M(t.trim(),lo)||null}function uo(e){return e==null||e==="unsupervised"}function ve(e){let{attemptOutcome:t,workerState:n,dispatchStatus:r}=e;return n==="stopped"&&t!=="succeeded"&&t!=="failed"?"stopped":t&&t!=="outcome_unknown"?t:n==="succeeded"?"succeeded":n==="failed"||r==="failed"||r==="circuit_broken"?"failed":r==="completed"&&uo(n)?"succeeded":r==="pending"||r==="dispatched"?"in_progress":t??"in_progress"}function po(e){let t=new Map;for(let n of e){let r=t.get(n.facet);(!r||r.sequence<n.sequence)&&t.set(n.facet,n)}return t}function fo(e){return e.authorityClock==="execution"?e.executionReceivedAt??null:e.homeReceivedAt}function _o(e,t,n){if(!e)return{status:"never"};let r=fo(e),o=e.authorityClock==="execution"?t.execution:t.home;if(r===null||o===void 0)return{status:"unverifiable",clock:e.authorityClock};if(r-o>5e3)return{status:"future",clock:e.authorityClock,observedAt:r};let s=Math.max(0,o-r);return{status:s<=n?"fresh":"stale",clock:e.authorityClock,observedAt:r,ageMs:s}}function mo(e,t,n){let r=_o(e,t,n);if(!e)return{status:"unverifiable",reason:"never observed",freshness:r};let o=e.payload;return o.status==="exited"?{status:"exited",freshness:r}:o.status==="unverifiable"?{...o,freshness:r}:r.status!=="fresh"?{status:"unverifiable",reason:`live observation is ${r.status}`,freshness:r}:{...o,freshness:r}}function ho(e){return e.processTurn?.turn==="finished"||e.processTurn?.process==="stopped"||e.liveness.status==="exited"?{outcome:"finished_unverified",source:"observation",reason:"execution finished without an accepted worker report"}:e.liveness.status==="live"?{outcome:"in_progress",source:"observation",reason:null}:{outcome:"outcome_unknown",source:"none",reason:"execution outcome is unverified"}}function go(e){return e?.status==="accepted"?e.outcome:null}function Xt(e){let t=po(e.facts),n=t.get("process_turn")?.payload,r=t.get("artifact_git")?.payload,o=t.get("worker_report")?.payload,s=t.get("coordinator_ack")?.payload,i=mo(t.get("liveness"),e.authorityNow,e.freshAfterMs??6e4),l=go(o??null),a=t.get("outcome")?.payload,u=ho({processTurn:n??null,liveness:i}),d=l??a?.outcome??u.outcome,c=l?"worker_report":a?"additive_fact":u.source,f=l?null:a?.reason??u.reason,m=e.activeSibling??!1;return{dispatchId:e.dispatchId,taskId:e.taskId,outcome:d,taskOutcome:m&&d!=="in_progress"?"outcome_unknown":d,outcomeSource:c,outcomeReason:f,activeSibling:m,processTurn:n??null,artifactGit:r??null,workerReport:o??null,coordinatorAcknowledgment:s??null,liveness:i}}var b=class extends Error{code;data;constructor(t,n,r){super(n),this.name="OrchestrationError",this.code=t,this.data=r}};var So=["id","objective","home_database","coordinator_handle","coordinator_pane_key","coordinator_orca_session_id","coordinator_orca_session_id_generation","consumer_generation","legacy","created_at","updated_at"],Me=["id","run_id","parent_id","created_by_terminal_handle","created_by_pane_key","created_by_process_incarnation","created_by_run_generation","task_title","display_name","spec","status","deps","result","created_at","completed_at"],Fe=["id","run_id","task_id","contract_version","launch_token_hash","assignee_handle","assignee_pane_key","assignee_orca_session_id","capability_hash","process_incarnation","capability_revoked_at","retry_of_dispatch_id","creator_dispatch_id","creator_handle","creator_pane_key","creator_orca_session_id","host_scope","status","failure_count","last_failure","termination_reason","depth","consumer_generation","dispatched_at","completed_at","created_at","last_heartbeat_at","progress_note","progress_updated_at","follow_up_of_dispatch_id","follow_up_mail_at","creator_turn_source","creator_answer_delivery_id","origin_ref","for_message_id","chat_lineage","brief_fetched_at","brief_context","acts_for","starter_person"],Pe=["dispatch_id","runtime_epoch","state","stage","worktree_id","agent_terminal_handle","setup_state","effects","residual_resources","start_options","last_error","created_at","updated_at"],j=["id","origin_dispatch_id","owner_dispatch_id","prior_owner_dispatch_ids","worktree_id","terminal_handle","pane_key","process_incarnation","endpoint_id","endpoint_incarnation","host_scope","ownership_state","release_state","retained_reason","release_requested_at","release_completed_at","release_error","recovery_attempt_count","last_recovery_at","archive_source","archive_status","auto_release_at","auto_release_dispatch_id","created_at","updated_at","resume_session"],Eo=["id","dispatch_id","task_id","sequence","authority_id","authority_clock","facet","payload","source_observed_at","execution_received_at","home_received_at","created_at"],Ro=["home_run_id","dispatch_id","task_id","home_peer_fingerprint","protocol_version","runtime_epoch","capability_hash","pane_key","process_incarnation","state","stage","worktree_id","terminal_handle","setup_state","effects","residual_resources","to_worker_imported_sequence","depth","consumer_generation","last_error","created_at","updated_at"];function T(e,t){return e.map(n=>t?`${t}.${n}`:n).join(", ")}var Vs=T(So),He=T(Fe),zt=T(Pe),y=T(j),Ue=T(Eo),Zs=T(Ro);function q(){return e=>T(e)}var Qt=q()(["id","run_id","delivery_contract","from_handle","to_handle","subject","body","type","priority","thread_id","payload","read","sequence","created_at","delivered_at","sender_pane_key","answer_sender_snapshot","reply_to","whole_offer_operation_id","pointer_enter_pending","pointer_pty_id","pointer_process_incarnation"]),ea=q()(["id","run_id","mailbox_handle","consumer_generation","message_ids","status","created_at","acknowledged_at"]),ta=q()(["caller_fingerprint","request_id","method","payload_hash","state","receipt","created_at","updated_at"]),na=q()(["source_run_id","adopted_run_id","scheduler_state_lost","adopted_at"]),Be=q()(["dispatch_id","environment_id","environment_name","peer_fingerprint","remote_runtime_epoch","protocol_version","remote_worktree_id","remote_terminal_handle","to_home_imported_sequence","to_home_acknowledged_sequence","home_auto_release_at","home_auto_release_state","created_at","updated_at"]);function Yt(e){return{id:e.id,dispatchId:e.dispatch_id,taskId:e.task_id,sequence:e.sequence,authorityId:e.authority_id,authorityClock:e.authority_clock,facet:e.facet,payload:JSON.parse(e.payload),sourceObservedAt:e.source_observed_at,executionReceivedAt:e.execution_received_at,homeReceivedAt:e.home_received_at,createdAt:e.created_at}}function Vt(e,t){return`SELECT 1 FROM dispatch_contexts active
     JOIN worker_dispatches sibling ON sibling.dispatch_id = active.id
     WHERE active.task_id = ${e} AND active.id != ${t}
       AND active.status IN ('pending', 'dispatched')
       AND sibling.state NOT IN ('failed', 'succeeded', 'stopped', 'abandoned')`}function F(e,t){let n=[...new Set(t)];if(n.length===0)return new Map;let r=JSON.stringify(n),o=e.db.prepare(`SELECT d.id AS dispatch_id, d.task_id, d.status AS dispatch_status,
              d.termination_reason, w.state AS worker_state, w.stage AS worker_stage,
              t.parent_id AS parent_task_id,
              r.id AS resource_id, r.host_scope, r.release_state,
              EXISTS (
                SELECT 1 FROM question_threads q
                 WHERE q.dispatch_id = d.id AND q.status = 'pending'
              ) AS pending_input,
              EXISTS (
                SELECT 1 FROM decision_gates g
                 WHERE g.task_id = d.task_id AND g.status = 'pending'
              ) AS pending_approval,
              EXISTS (
                SELECT 1 FROM messages m
                 WHERE m.run_id = d.run_id AND m.to_handle = 'dispatch:' || d.id
                   AND m.read = 0 AND m.delivery_contract = 'current_delivery'
              ) AS pending_guidance,
              EXISTS (${Vt("d.task_id","d.id")}) AS active_sibling
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN tasks t ON t.id = d.task_id AND t.run_id = d.run_id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        WHERE d.id IN (SELECT value FROM json_each(?))`).all(r),s=e.db.prepare(`SELECT ${Ue} FROM attempt_observation_facts
        WHERE rowid IN (
          SELECT (SELECT rowid FROM attempt_observation_facts
            WHERE dispatch_id = requested.value AND facet = facets.value
            ORDER BY sequence DESC LIMIT 1)
          FROM json_each(?) requested, json_each('["process_turn","artifact_git","worker_report","coordinator_ack","liveness","outcome"]') facets
        )
        ORDER BY dispatch_id, sequence, rowid`).all(r),i=new Map;for(let l of s){let a=i.get(l.dispatch_id)??[];a.push(Yt(l)),i.set(l.dispatch_id,a)}return new Map(o.map(l=>{let a=new Map;for(let u of i.get(l.dispatch_id)??[]){let d=a.get(u.facet);(!d||d.sequence<u.sequence)&&a.set(u.facet,u)}return[l.dispatch_id,{row:l,observations:[...a.values()]}]}))}function $e(e,t){let{row:n,observations:r}=e;return{outcome:Xt({dispatchId:n.dispatch_id,taskId:n.task_id,facts:r,activeSibling:n.active_sibling===1,authorityNow:{home:t}}).taskOutcome,pendingInput:n.pending_input===1,pendingGuidance:n.pending_guidance===1,pendingApproval:n.pending_approval===1,terminationReason:n.termination_reason,isRoot:n.parent_task_id===null,workerState:n.worker_state,workerStage:n.worker_stage,dispatchStatus:n.dispatch_status,...n.resource_id===null?{}:{hostScope:n.host_scope,releaseState:n.release_state}}}function Zt(e,t){return new Map([...e].map(([n,r])=>[n,$e(r,t)]))}var Ao=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/;function K(e){return!e||!Ao.test(e)?e:`${e.replace(" ","T")}Z`}function en(e){return{...e,created_at:K(e.created_at)??e.created_at,delivered_at:K(e.delivered_at)}}var G=["succeeded","failed","stopped","abandoned"],je=new Set(G),qe=new Set(["completed","failed","circuit_broken"]),Ke=["succeeded","failed"];function tn(e){let{resource:t}=e;return t?t.release_state==="released"?"released":t.release_state==="unknown"?"release_unknown":t.release_state==="requested"||t.release_state==="releasing"?"release_pending":t.ownership_state!=="owned"||t.release_state==="retained"?"retained":e.workerState!=="unsupervised"&&Ke.includes(e.workerState)?"reclaimable":e.workerState!=="unsupervised"&&G.includes(e.workerState)?"retained":"active":e.agentTerminalHandle?"retained":null}var Ge="release_state = 'retained' AND retained_reason = 'user_kept'";var nn="auto_release_at IS NOT NULL AND auto_release_dispatch_id = owner_dispatch_id AND ownership_state = 'owned' AND release_state = 'not_requested'";function ko(e){let t="COALESCE(w.created_at, d.created_at)",n=[],r=[];return e.runId&&(n.push("d.run_id = ?"),r.push(e.runId)),e.snapshot&&("databaseId"in e.snapshot?(n.push("d.rowid <= ?"),r.push(e.snapshot.databaseId)):(n.push(`(${t} < ? OR (${t} = ? AND d.id <= ?))`),r.push(e.snapshot.createdAt,e.snapshot.createdAt,e.snapshot.dispatchId))),{where:n,values:r}}var Je=`(SELECT f.id FROM dispatch_contexts f
   WHERE r.id IS NULL AND f.follow_up_of_dispatch_id = d.id
     AND f.process_incarnation = d.process_incarnation AND f.host_scope IS d.host_scope)`,J=`${Je} IS NOT NULL`,To=`CASE
  WHEN r.id IS NULL THEN
    CASE
      WHEN NULLIF(COALESCE(w.agent_terminal_handle, d.assignee_handle), '') IS NOT NULL
        AND NOT (${J})
      THEN 'retained'
      ELSE NULL
    END
  WHEN r.release_state = 'released' THEN 'released'
  WHEN r.release_state = 'unknown' THEN 'release_unknown'
  WHEN r.release_state IN ('requested', 'releasing') THEN 'release_pending'
  WHEN r.ownership_state <> 'owned' OR r.release_state = 'retained' THEN 'retained'
  WHEN w.state IN ('succeeded', 'failed') THEN 'reclaimable'
  WHEN w.state IN ('stopped', 'abandoned') THEN 'retained'
  ELSE 'active'
END`,wo={released:"r.release_state = 'released'",release_unknown:"r.release_state = 'unknown'",release_pending:"r.release_state IN ('requested', 'releasing')",reclaimable:"r.release_state = 'not_requested' AND r.ownership_state = 'owned' AND w.state IN ('succeeded', 'failed')",active:"r.release_state = 'not_requested' AND r.ownership_state = 'owned' AND COALESCE(w.state, 'unsupervised') NOT IN ('succeeded', 'failed', 'stopped', 'abandoned')"},bo=`(
  (r.id IS NULL AND NULLIF(COALESCE(w.agent_terminal_handle, d.assignee_handle), '') IS NOT NULL AND NOT (${J}))
  OR (
    r.id IS NOT NULL
    AND r.release_state NOT IN ('released', 'unknown', 'requested', 'releasing')
    AND (
      r.ownership_state <> 'owned'
      OR r.release_state = 'retained'
      OR w.state IN ('stopped', 'abandoned')
    )
  )
)`;function rn(e,t,n,r){let o=r===void 0?"":" LIMIT ?",s=r===void 0?t:[...t,r];if(n!=="retained"){let a=[wo[n],...e];return this.db.prepare(`SELECT d.rowid AS database_id
           FROM worker_terminal_resources r
           JOIN dispatch_contexts d ON d.id = r.owner_dispatch_id
           LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
          WHERE ${a.join(" AND ")}
          ORDER BY d.rowid DESC${o}`).all(...s).map(d=>d.database_id)}let i=[bo,...e];return this.db.prepare(`SELECT d.rowid AS database_id
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        WHERE ${i.join(" AND ")}
        ORDER BY d.rowid DESC${o}`).all(...s).map(a=>a.database_id)}function ie(e={}){let{where:t,values:n}=ko(e),r=this.db.prepare(`SELECT ${To} AS terminal_state, COUNT(*) AS row_count
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        ${t.length>0?`WHERE ${t.join(" AND ")}`:""}
        GROUP BY terminal_state`).all(...n),o={},s=0;for(let i of r)s+=i.row_count,i.terminal_state&&(o[i.terminal_state]=i.row_count);return{total:e.terminalState?o[e.terminalState]??0:s,counts:o}}function on(e){if(e.length===0)return new Map;let t=this.db.prepare(`SELECT p.dispatch_id, p.resource_id FROM worker_terminal_resource_prior_owners p
         JOIN worker_terminal_resources r ON r.id = p.resource_id
        WHERE p.dispatch_id IN (SELECT value FROM json_each(?))
        ORDER BY r.updated_at ASC`).all(JSON.stringify(e)),n=[...new Set(t.map(i=>i.resource_id))];if(n.length===0)return new Map;let r=this.db.prepare(`SELECT ${y} FROM worker_terminal_resources
        WHERE id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(n)),o=new Map(r.map(i=>[i.id,i])),s=new Map;for(let i of t){let l=o.get(i.resource_id);l&&s.set(i.dispatch_id,l)}return s}function sn(e){if(e.length===0)return new Map;let t=this.db.prepare(`SELECT ${y} FROM worker_terminal_resources
         WHERE owner_dispatch_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(e));return new Map(t.map(n=>[n.owner_dispatch_id,n]))}function se(e){let t=this.db.prepare(`SELECT MAX(d.rowid) AS database_id
         FROM dispatch_contexts d
        ${e?"WHERE d.run_id = ?":""}`).get(...e?[e]:[]);return t.database_id===null?null:{databaseId:t.database_id}}function Xe(e){let t=this.db.prepare(`SELECT d.id AS dispatch_id, d.rowid AS database_id,
              COALESCE(w.created_at, d.created_at) AS created_at
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
        WHERE d.id = ?`).get(e);return t?{createdAt:t.created_at,dispatchId:t.dispatch_id,databaseId:t.database_id}:null}var yo=`CREATE TABLE IF NOT EXISTS worker_terminal_release_attempts (
  resource_id TEXT PRIMARY KEY,
  attempt     INTEGER NOT NULL
)`,an="trg_worker_terminal_release_attempts_delete",Oo=`CREATE TRIGGER ${an}
AFTER DELETE ON worker_terminal_resources
BEGIN
  DELETE FROM worker_terminal_release_attempts WHERE resource_id = OLD.id;
END`,ga=`
${yo};
DROP TRIGGER IF EXISTS ${an};
${Oo};
DELETE FROM worker_terminal_release_attempts
 WHERE resource_id NOT IN (SELECT id FROM worker_terminal_resources);
`;var dn=2*6e4;function cn(e){try{let t=JSON.parse(e);return Array.isArray(t)&&t.every(n=>typeof n=="string")?t:null}catch{return null}}var ln=Ke.map(e=>`'${e}'`).join(", "),xo=`(
  EXISTS (
    SELECT 1 FROM worker_dispatches w
     WHERE w.dispatch_id = worker_terminal_resources.owner_dispatch_id
       AND w.state IN (${ln})
  )
  OR EXISTS (
    SELECT 1 FROM remote_dispatch_attachments a
     WHERE a.dispatch_id = worker_terminal_resources.owner_dispatch_id
       AND a.state IN (${ln})
  )
)`;var Ha=`SELECT MIN(at) AS at FROM (
  SELECT MIN(auto_release_at) AS at FROM worker_terminal_resources INDEXED BY idx_worker_terminal_resources_auto_release
   WHERE ${nn}
  UNION ALL
  SELECT MIN(home_auto_release_at) FROM federated_dispatches
   WHERE home_auto_release_state = 'armed' AND home_auto_release_at IS NOT NULL
)`;var Qa=`ownership_state = 'owned' AND ${Ge}`;var pn=["pairing-code","environment"],td=["help","json",...pn];var Lo=/"(?:[^"\\]|\\\\|\\"(?!\s*(?:&&|;))|\\(?!["\\]))*\\?"/.source,Do=/(?:[^\s;&|\\"']|"[^"]*"|'[^']*'|\\\S|\\ (?![\s;&|]))+(?:\\(?=\s|(?:;|&&)\s))?/.source,Wo=new RegExp(`^\\s*cd[ \\t]+(?:${Lo}|${Do})\\s*(?:&&|;|\\n)\\s*`);var fd=new TextDecoder("utf-8",{ignoreBOM:!0});var Mo="*** End Patch",Md=`
${Mo}`,Fo=/^\*\*\* (Add|Update|Delete) File: (.+)$/,Fd=new RegExp(Fo.source,"m");function fn(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}var Bo='"${ORCA_CLI_COMMAND:-orca}"',_n=String.raw`/(?:[\w./:=@,+-]*/)?orca(?:-dev|-ide)?`,gc=new RegExp(`^${_n}$`);var $o=String.raw`(?:^|[;&|(\n])(?:[ \t]*(?:(?:if|then|elif|else|do|while|until|!|\{)(?=[ \t])|[A-Za-z_]\w*=(?:[^\s;&|()'"\\]|\\.|'[^']*'|"(?:\\[\s\S]|[^"\\])*")*(?=[ \t])|timeout[ \t]+[^\s;&|()'"]+(?=[ \t])))*[ \t]*`,jo=String.raw`(?=[\s;&|()<>]|\\\r?\n|$)`;function mn(e){return new RegExp(String.raw`(${$o})(?:${e})${jo}|'[^']*(?:'|$)|"(?:\\[\s\S]|[^"\\])*(?:"|$)|\\[\s\S]`,"g")}var hn=fn(Bo),Sc=mn(hn),Ec=mn(`${hn}|${_n}`);var gn=String.raw`(?:\\(?:\r\n|[\s\S])|'[^']*(?:'|$)|"(?:\\[\s\S]|[^"\\])*(?:"|\\?$)|[^\s;&|<>'"\\])+`,Ic=new RegExp(String.raw`\\\r?\n|(?:\d+|&)?(?:<<<|<<-?|<>|>>|>\||[<>])&?[ \t]*(?:${gn})?|(${gn})|([;&|\n])`,"g");var qo=/(["'`])\/\/wsl(?:\$|\.localhost)?[\\/](?:(?!\1)[^<>\n\r])+\1/.source,Ko=/(?<![A-Za-z0-9._/-])\/\/wsl(?:\$|\.localhost)?[\\/](?:\\ |[^\s"'`<>)])*/.source,tl=[/file:\/\/[^\s"'`<>)]+/gi,/(["'`])(?:\/[A-Za-z0-9._-]+\/|~[\\/])(?:(?!\1)[^<>\n\r])+\1/gi,new RegExp(qo,"gi"),/(["'`])[A-Za-z]:[\\/](?:(?!\1)[^<>\n\r])+\1/gi,/(["'`])\\\\[^\\\s"'`<>\n\r)]+\\(?:(?!\1)[^<>\n\r])+\1/gi,new RegExp(Ko,"gi"),/(?<![A-Za-z0-9._/-])~[\\/](?:\\ |[^\s"'`<>)])+/g,/(?<![A-Za-z0-9./])\/[A-Za-z0-9._-]+\/(?:\\ |[^\s"'`<>)]*)/g,/(?<![A-Za-z0-9])[A-Za-z]:[\\/](?:\\ |[^\s"'`<>\n\r)]*)/gi,/\\\\[^\\\s"'`<>\n\r)]+\\(?:\\ |[^\s"'`<>\n\r)]*)/gi,/%(?:USERPROFILE|APPDATA|LOCALAPPDATA|HOMEDRIVE|HOMEPATH)%[^\s"'`<>)]*/gi];var Go=["success","failure","cancellation","superseded"],ul=[...Go,"interruption","unconfirmed"];function ze(e){return e.agentTerminalHandle?e.paneKey?{kind:"pane_and_terminal",paneKey:e.paneKey,terminalHandle:e.agentTerminalHandle}:{kind:"terminal_only",terminalHandle:e.agentTerminalHandle}:{kind:"unidentifiable"}}function D(e){if(!e)return{kind:"absent"};let t;try{t=JSON.parse(e)}catch{return e.startsWith("local:")?{kind:"local",id:"local",scope:null}:{kind:"unreadable"}}if(!t||typeof t!="object")return{kind:"unreadable"};let n=t,r=typeof n.hostId=="string"?n.hostId:null,o=typeof n.targetId=="string"&&n.targetId.length>0?n.targetId:null;if(n.kind==="local")return{kind:"local",id:r??"local",scope:r==="local"?{kind:"local",hostId:"local"}:null};if(n.kind==="wsl"&&r==="local"){let s=typeof n.distro=="string"&&n.distro.length>0?n.distro:null;return{kind:"local",id:"local",scope:s?{kind:"wsl",hostId:"local",distro:s}:null}}return n.kind==="ssh"&&o?{kind:"remote",id:o,targetId:o,scope:{kind:"ssh",targetId:o}}:typeof n.kind=="string"?{kind:"remote",id:o??r??n.kind,targetId:o,scope:null}:{kind:"unreadable"}}var Qe=new Set(["succeeded","failed","stopped","abandoned"]);var X=100;var zo=[...Qe].map(e=>`'${e}'`).join(", "),Sn=`d.id AS dispatch_id, d.rowid AS database_id,
    CASE WHEN ${J} THEN NULL
      ELSE COALESCE(w.agent_terminal_handle, d.assignee_handle) END AS agent_terminal_handle,
    CASE WHEN ${J} THEN NULL
      ELSE COALESCE(r.pane_key, d.assignee_pane_key) END AS pane_key,
    (d.status IN ('pending', 'dispatched')
      OR EXISTS (SELECT 1 FROM attempt_observation_facts f
                  WHERE f.dispatch_id = d.id AND f.facet = 'liveness')) AS may_run,
    ((COALESCE(w.state, 'unsupervised') NOT IN (${zo})
       AND w.stage IS NOT 'released' AND r.release_state IS NOT 'released'
       AND NOT (d.status = 'completed' AND w.dispatch_id IS NULL AND r.id IS NULL))
     OR (r.ownership_state = 'owned' AND r.release_state IS NOT 'released'
         AND r.release_state IS NOT 'retained')) AS may_owe_action`,En=`LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
    LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id`,Qo=`WITH seed(id) AS (
    SELECT id FROM dispatch_contexts
     WHERE run_id = ?1 AND status IN ('pending', 'dispatched', 'failed', 'circuit_broken')
    UNION ALL SELECT dispatch_id FROM worker_dispatches
     WHERE state IN ('starting', 'ready', 'start_unknown', 'stopping', 'stop_unknown')
    UNION ALL SELECT owner_dispatch_id FROM worker_terminal_resources
     WHERE release_state IN ('not_requested', 'requested', 'releasing', 'unknown')
       AND ownership_state = 'owned'
    UNION ALL SELECT r.owner_dispatch_id FROM worker_terminal_resources r
     WHERE r.release_state IN ('not_requested', 'requested', 'releasing', 'unknown', 'retained')
       AND NOT EXISTS (SELECT 1 FROM worker_dispatches w WHERE w.dispatch_id = r.owner_dispatch_id)
    UNION ALL SELECT dispatch_id FROM attempt_observation_facts WHERE facet = 'liveness')
  SELECT ${Sn}
    FROM seed CROSS JOIN dispatch_contexts d ON d.id = seed.id AND d.run_id = ?1
    ${En}`,Yo=`WITH ranked AS (
    SELECT rowid AS database_id, ROW_NUMBER() OVER (ORDER BY rowid DESC) - 1 AS position
      FROM dispatch_contexts WHERE run_id = ?2 AND rowid >= ?3)
  SELECT database_id, position FROM ranked
   WHERE database_id IN (SELECT value FROM json_each(?1))`,Vo=`SELECT rowid AS database_id FROM dispatch_contexts
  WHERE run_id = ? AND rowid >= ? ORDER BY rowid ASC LIMIT 1 OFFSET ?`,Zo=`SELECT rowid AS database_id FROM dispatch_contexts
  WHERE run_id = ? AND rowid <= ? ORDER BY rowid DESC LIMIT 1 OFFSET ?`,ei=`WITH seed(id) AS (
    SELECT id FROM dispatch_contexts
     WHERE assignee_handle IN (SELECT value FROM json_each(?1)) AND rowid BETWEEN ?4 AND ?5
    UNION SELECT dispatch_id FROM worker_dispatches
     WHERE agent_terminal_handle IN (SELECT value FROM json_each(?1))
    UNION SELECT owner_dispatch_id FROM worker_terminal_resources
     WHERE pane_key IN (SELECT value FROM json_each(?2))
    UNION SELECT id FROM dispatch_contexts
     WHERE assignee_pane_key IN (SELECT value FROM json_each(?2)) AND rowid BETWEEN ?4 AND ?5)
  SELECT ${Sn}
    FROM seed CROSS JOIN dispatch_contexts d
      ON d.id = seed.id AND d.run_id = ?3 AND d.rowid BETWEEN ?4 AND ?5
    ${En}`;function ae(e){let t=ze({agentTerminalHandle:e.agent_terminal_handle,paneKey:e.pane_key});if(t.kind==="unidentifiable")return[];let n=`handle:${t.terminalHandle}`;return t.kind==="pane_and_terminal"?[n,`pane:${t.paneKey}`]:[n]}var Ye=e=>e.may_run===1||e.may_owe_action===1;function Ve(e){let t=this.db.prepare(Qo).all(e),n=[...new Map(t.map(a=>[a.dispatch_id,a])).values()];if(!n.some(a=>a.may_run===1))return[];let r=n.filter(Ye),o=this.db.prepare(Yo).all(JSON.stringify(r.map(a=>a.database_id)),e,r.reduce((a,u)=>Math.min(a,u.database_id),1/0)),s=new Map(o.map(a=>[a.database_id,a.position])),i=new Map;for(let a of r){let u=s.get(a.database_id)??0,d=Math.floor(u/X),c=i.get(d)??{anchor:a,position:u,rows:[]};c.rows.push(a),i.set(d,c)}let l=[...i.entries()].map(([a,{anchor:u,position:d,rows:c}])=>{let f=new Set(c.flatMap(ae));if(f.size===0)return c;let m=(E,A,W)=>this.db.prepare(E).get(e,A,W)?.database_id,_=m(Vo,u.database_id,d-a*X),S=_===void 0?void 0:m(Zo,_,X-1),p=E=>JSON.stringify([...f].flatMap(A=>A.startsWith(E)?[A.slice(E.length)]:[])),h=this.db.prepare(ei).all(p("handle:"),p("pane:"),e,S??0,_??u.database_id),g=new Set(c.map(E=>E.dispatch_id));return ni([...c,...h.filter(E=>!g.has(E.dispatch_id))])});return ti(l)}function ti(e){let t=[];for(let n of e){let r=new Set(n.flatMap(ae)),o=t.find(s=>s.rows.length+n.length<=X&&![...r].some(i=>s.keys.has(i)));o?(o.rows.push(...n),r.forEach(s=>o.keys.add(s))):t.push({rows:n,keys:r})}return t.map(n=>n.rows.map(r=>r.dispatch_id))}function ni(e){let t=e.filter(Ye),n=new Set(t.flatMap(ae));for(let r of e){let o=Ye(r)?[]:ae(r).filter(s=>n.has(s));o.length>0&&(o.forEach(s=>n.delete(s)),t.push(r))}return t}var Ze="The worker inventory changed destructively while paging. Restart without --cursor.";function ri(e,t){let n=["id = ?"],r=[e.dispatchId];t&&(n.push("run_id = ?"),r.push(t)),e.databaseId!==void 0&&(n.push("rowid = ?"),r.push(e.databaseId));let o=this.db.prepare(`SELECT rowid AS rowid FROM dispatch_contexts WHERE ${n.join(" AND ")}`).get(...r);if(!o)throw new b("worker_list_cursor_expired",Ze);return o.rowid}function w(e={}){let t="COALESCE(w.created_at, d.created_at)",n=[],r=[];if(e.runId&&(n.push("d.run_id = ?"),r.push(e.runId)),e.dispatchIds){if(e.dispatchIds.length===0)return[];n.push("d.id IN (SELECT value FROM json_each(?))"),r.push(JSON.stringify(e.dispatchIds))}e.snapshot&&("databaseId"in e.snapshot?(n.push("d.rowid <= ?"),r.push(e.snapshot.databaseId)):(n.push(`(${t} < ? OR (${t} = ? AND d.id <= ?))`),r.push(e.snapshot.createdAt,e.snapshot.createdAt,e.snapshot.dispatchId))),e.after&&(n.push("d.rowid < ?"),r.push(ri.call(this,e.after,e.runId)));let o=n,s=r,i=e.limit;if(e.terminalState){let c=rn.call(this,n,r,e.terminalState,i);if(c.length===0)return[];o=["d.rowid IN (SELECT value FROM json_each(?))"],s=[JSON.stringify(c)],i=void 0}let l=i===void 0?"":" LIMIT ?";i!==void 0&&s.push(i);let a=this.db.prepare(`SELECT d.id AS dispatch_id,
              d.rowid AS database_id,
              ${t} AS created_at,
              COALESCE(w.state, 'unsupervised') AS worker_state,
              COALESCE(w.agent_terminal_handle, d.assignee_handle) AS raw_agent_terminal_handle,
              COALESCE(r.pane_key, d.assignee_pane_key) AS raw_pane_key,
              COALESCE(w.worktree_id, r.worktree_id) AS worktree_id,
              w.stage AS worker_stage,
              ${Je} AS handed_on_to,
              t.parent_id AS parent_task_id,
              d.task_id, d.run_id, d.status AS dispatch_status,
              d.termination_reason,
              (SELECT home_label FROM peer_runs WHERE run_id = d.run_id) AS coordinated_from,
              EXISTS (
                SELECT 1 FROM question_threads q
                 WHERE q.dispatch_id = d.id AND q.status = 'pending'
              ) AS pending_input,
              EXISTS (
                SELECT 1 FROM decision_gates g
                 WHERE g.task_id = d.task_id AND g.status = 'pending'
              ) AS pending_approval
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN tasks t ON t.id = d.task_id AND t.run_id = d.run_id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        ${o.length>0?`WHERE ${o.join(" AND ")}`:""}
        ORDER BY d.rowid DESC${l}`).all(...s),u=sn.call(this,a.map(c=>c.dispatch_id)),d=on.call(this,a.filter(c=>c.handed_on_to).map(c=>c.dispatch_id));return a.map(c=>{let f=u.get(c.dispatch_id)??null,m=c.handed_on_to?null:c.raw_agent_terminal_handle,_=c.handed_on_to?null:c.raw_pane_key;return{dispatchId:c.dispatch_id,taskId:c.task_id,runId:c.run_id,parentTaskId:c.parent_task_id,workerState:c.worker_state,dispatchStatus:c.dispatch_status,workerStage:c.worker_stage,agentTerminalHandle:m,paneKey:_,worktreeId:c.worktree_id,terminalState:tn({workerState:c.worker_state,agentTerminalHandle:m,resource:f}),pendingInput:c.pending_input===1,pendingApproval:c.pending_approval===1,terminationReason:c.termination_reason,resource:f,handedOn:c.handed_on_to?{toDispatchId:c.handed_on_to,resource:d.get(c.dispatch_id)??null}:null,coordinatedFrom:c.coordinated_from,createdAt:c.created_at,databaseId:c.database_id}})}function de(e){return e.length===0?[]:this.db.prepare(`SELECT * FROM federated_dispatches
        WHERE dispatch_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify([...e]))}var et="(ownership_state = 'released' OR release_state = 'released')",ce=`ORDER BY ${et}, updated_at DESC, rowid DESC LIMIT 1`,ku=`
    CREATE INDEX IF NOT EXISTS idx_worker_terminal_resources_handle_current
      ON worker_terminal_resources(terminal_handle, ${et} DESC, updated_at);
    CREATE INDEX IF NOT EXISTS idx_worker_terminal_resources_incarnation_current
      ON worker_terminal_resources(process_incarnation, ${et} DESC, updated_at)
      WHERE process_incarnation IS NOT NULL`;var oi="structured:";function Rn(e){return`${oi}${e}`}var ii=`
  SELECT json_extract(s.value, '$[0]') AS session_id, ${T(j,"r")},
    EXISTS (
      SELECT 1 FROM dispatch_contexts d
      WHERE d.assignee_orca_session_id = json_extract(s.value, '$[0]')
        AND d.process_incarnation = json_extract(s.value, '$[1]')
    ) AS recorded_worker
  FROM json_each(?1) AS s
  LEFT JOIN worker_terminal_resources r ON r.rowid = (
    SELECT rowid FROM worker_terminal_resources
    WHERE process_incarnation = json_extract(s.value, '$[1]')
    ${ce}
  )`;function le(e){let t=[...new Set(e)];if(t.length===0)return[];let n=t.map(o=>[o,Rn(o)]);return this.db.prepare(ii).all(JSON.stringify(n)).map(({session_id:o,recorded_worker:s,...i})=>({sessionId:o,resource:i.id===null?null:i,recordedWorker:s===1}))}var si=/^[A-Za-z0-9_-]{8,128}$/,An=e=>typeof e=="string"&&si.test(e);var kn="structworker_";var ai=["term_",kn];function Tn(e){return ai.some(t=>e.startsWith(t))}var ue="orca_session_id:";function tt(e){return An(e)&&!Tn(e)}function wn(e){let t=`${ue}${e}`;if(!di(t))throw new Error(`Not an Orca session id: ${e}`);return t}function z(e){if(!e?.startsWith(ue))return null;let t=e.slice(ue.length);return tt(t)?t:null}function di(e){return z(e)!==null}var bn=500,ci=`
  SELECT s.value AS session_id, d.id AS dispatch_id
    FROM json_each(?1) s
    JOIN dispatch_contexts d ON d.rowid IN (
      SELECT rowid FROM dispatch_contexts
       WHERE creator_orca_session_id = s.value
       ORDER BY rowid DESC LIMIT ?2
    )
   WHERE d.creator_turn_source = 'connector'`;function yn(e,t,n){let r={candidates:[],federated:[],chatParties:[]};if(t.length===0)return r;let o=new Map;for(let u of e.db.prepare(ci).all(JSON.stringify([...new Set(t)]),oe))typeof u.session_id=="string"&&typeof u.dispatch_id=="string"&&o.set(u.dispatch_id,u.session_id);if(o.size===0)return r;let s=[...o.keys()],i=[];for(let u=0;u<s.length;u+=bn)i.push(...w.call(e,{dispatchIds:s.slice(u,u+bn)}));let l=F(e,i.map(u=>u.dispatchId)),a=i.flatMap(u=>{let d=l.get(u.dispatchId),c=o.get(u.dispatchId);return!d||!c||ui(u,d,n)?[]:[{sessionId:c,row:u,attention:d}]});return{candidates:a,federated:de.call(e,a.map(u=>u.row.dispatchId)),chatParties:li(e,a)}}function li(e,t){return le.call(e,t.flatMap(({row:n})=>{let r=n.agentTerminalHandle?z(n.agentTerminalHandle):null;return r?[r]:[]}))}function ui(e,t,n){if(e.workerState==="stopped"||e.workerState==="abandoned")return!0;let r=ve({attemptOutcome:$e(t,n).outcome,workerState:e.workerState,dispatchStatus:e.dispatchStatus});return r==="succeeded"||r==="failed"}function On(e){let t={};for(let n of e)n.terminalState&&(t[n.terminalState]=(t[n.terminalState]??0)+1);return{total:e.length,counts:t}}function In(e,t){if(t.mode==="unpaged"){let d=w.call(e,{runId:t.runId,terminalState:t.terminalState,limit:t.maxSnapshotRows+1});if(d.length>t.maxSnapshotRows)return{kind:"error",code:"worker_list_snapshot_too_large",message:`Legacy worker-list results support at most ${t.maxSnapshotRows} rows; update the client to use pagination.`};let c=t.terminalState?ie.call(e,{runId:t.runId,terminalState:t.terminalState}):On(d);return{kind:"ok",rows:d,inventory:c}}if(t.mode==="v3_snapshot"){let d=w.call(e,{dispatchIds:t.dispatchIds});return d.length!==t.dispatchIds.length||d.some((c,f)=>c.dispatchId!==t.dispatchIds[f])?{kind:"error",code:"worker_list_cursor_expired",message:Ze}:{kind:"ok",rows:d}}let n=t.snapshot,r=t.after,o;if(t.legacyCursor){let d=Xe.call(e,t.legacyCursor);if(!d)return{kind:"error",code:"invalid_argument",message:`Unknown worker-list cursor ${t.legacyCursor}.`};let c=se.call(e,t.runId);if(!c)return{kind:"empty"};n=c,r=d,o=d}else if(!n){let d=se.call(e,t.runId);if(!d)return{kind:"empty"};n=d}let s=!t.hasCursor&&t.terminalState?t.maxSnapshotRows+1:t.limit+1,i;try{i=w.call(e,{runId:t.runId,terminalState:t.terminalState,snapshot:n,after:r,limit:s})}catch(d){if(d instanceof b)return{kind:"error",code:d.code,message:d.message};throw d}let l=!t.hasCursor&&!!t.terminalState&&"databaseId"in n;if(l&&i.length>t.maxSnapshotRows)return{kind:"error",code:"worker_list_snapshot_too_large",message:`Filtered worker-list snapshots support at most ${t.maxSnapshotRows} rows.`};let a=l&&i.length>t.limit,u;return t.needsInventory&&!a&&(u=!t.hasCursor&&!t.terminalState&&i.length<=t.limit?On(i):ie.call(e,{runId:t.runId,terminalState:t.terminalState,snapshot:n})),{kind:"ok",rows:i,snapshot:n,...o?{resolvedLegacyAfter:o}:{},...u?{inventory:u}:{}}}function Cn(e,t){return Ve.call(e,t).map(n=>w.call(e,{runId:t,dispatchIds:n}))}function P(e){if(typeof e!="string")return null;let t=Date.parse(e.includes("T")?e:`${e.replace(" ","T")}Z`);return Number.isFinite(t)?t:null}var pi="local";var ep=Object.freeze({kind:"local",id:pi});var fi=3e4;function Nn(e,t,n){if(n.origins.has(e.dispatch_id))return n.startedAtByOrigin.get(e.dispatch_id);let r=D(t.hostScope??e.host_scope).kind;if(r!=="absent"&&r!=="local")return;if(t.createdAt!==null)return t.createdAt;let o=P(e.created_at)??P(e.fallback_created_at??null),s=P(e.completed_at);return e.state==="failed"&&o!==null&&s!==null&&s>=o&&s-o<=fi?s:o??void 0}function xn(e,t){try{let n=JSON.parse(e);if(!Array.isArray(n))return null;for(let r of n)if(typeof r=="object"&&r!==null&&"kind"in r&&r.kind==="worktree"&&"id"in r&&r.id===t&&"action"in r&&(r.action==="created_child"||r.action==="created_top_level")){let o="createdAt"in r&&typeof r.createdAt=="number"&&Number.isFinite(r.createdAt)?r.createdAt:null,s="hostScope"in r&&typeof r.hostScope=="string"?r.hostScope:null;return{createdAt:o,hostScope:s}}return null}catch{return null}}function _i(e){return e.ownership_state==="external"&&e.release_state==="not_requested"&&e.retained_reason==="external_terminal"}function mi(e){return(e.worker_state!==null||e.remote_state!==null)&&(e.worker_state===null||je.has(e.worker_state))&&(e.remote_state===null||je.has(e.remote_state))&&(e.context_status===null||qe.has(e.context_status))}function pe(e,t){let n=t.filter(_i);if(n.length===0)return new Set;let r=[...new Set(n.map(i=>i.owner_dispatch_id))],o=e.db.prepare(`SELECT target.value AS owner, w.state AS worker_state, r.state AS remote_state,
              d.status AS context_status
         FROM json_each(?) AS target
         LEFT JOIN worker_dispatches AS w ON w.dispatch_id = target.value
         LEFT JOIN remote_dispatch_attachments AS r ON r.dispatch_id = target.value
         LEFT JOIN dispatch_contexts AS d ON d.id = target.value`).all(JSON.stringify(r)),s=new Set(o.filter(mi).map(i=>i.owner));return new Set(n.filter(i=>s.has(i.owner_dispatch_id)).map(i=>i.id))}var I=`COALESCE(worktree_id, CASE WHEN json_valid(start_options)
  THEN json_extract(start_options, '$.resolvedWorktreeId') END)`,O=`t.id, t.origin_dispatch_id, t.owner_dispatch_id,
  t.prior_owner_dispatch_ids, t.created_at, t.host_scope, t.worktree_id, t.ownership_state,
  t.release_state, t.retained_reason, t.process_incarnation, t.release_completed_at`,Ep=`
  CREATE INDEX IF NOT EXISTS idx_worker_dispatches_worktree
    ON worker_dispatches((${I}))
    WHERE (${I}) IS NOT NULL`;function Ln(e,t){let n=t?[...new Set(t)]:null;if(n&&n.length===0)return new Map;let r=hi(e,n);if(r.length===0)return new Map;let o=Si(e,n,r),s=new Map;for(let l of r){let a=o.owners.has(l.dispatch_id),u=xn(l.effects,l.worktree_id);if(!a&&!o.origins.has(l.dispatch_id)){let f=D(u?.hostScope??l.host_scope).kind;if(f!=="absent"&&f!=="local")continue}let d=s.get(l.worktree_id)??{startedAt:null,held:!1,releasedWithoutTerminal:!1},c=u!==null;if(u){let f=Nn(l,u,o);f!==void 0&&(d.startedAt=Math.max(d.startedAt??0,f))}if(a)d.held||=o.heldOwners.has(l.dispatch_id);else{let f=o.handedOff.has(l.dispatch_id),m=G.includes(l.state);c&&l.stage==="released"&&l.terminal_handle===null&&m&&(d.releasedWithoutTerminal=!0),d.held||=!f&&(l.terminal_handle!==null||!m||c&&l.stage!=="released")}s.set(l.worktree_id,d)}let i=new Map;for(let[l,a]of s)a.startedAt!==null&&i.set(l,{workerStartedAt:a.startedAt,released:!a.held&&(o.releasedWorktreeIds.has(l)||a.releasedWithoutTerminal)&&!o.heldWorktreeIds.has(l)});return i}function hi(e,t){if(t===null)return e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, d.completed_at, d.host_scope,
                w.effects, w.agent_terminal_handle AS terminal_handle,
                (${I}) AS worktree_id
           FROM worker_dispatches AS w
           LEFT JOIN dispatch_contexts AS d ON d.id = w.dispatch_id
          WHERE (${I}) IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)
         UNION ALL
         SELECT dispatch_id, state, stage, created_at, NULL AS completed_at, NULL AS host_scope,
                effects, terminal_handle, worktree_id
           FROM remote_dispatch_attachments WHERE worktree_id IS NOT NULL`).all();let n=JSON.stringify(t);return e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, d.completed_at, d.host_scope,
              w.effects, w.agent_terminal_handle AS terminal_handle,
              (${I}) AS worktree_id
         FROM json_each(?) AS target
         CROSS JOIN worker_dispatches AS w
           ON (${I}) = target.value
         LEFT JOIN dispatch_contexts AS d ON d.id = w.dispatch_id
        WHERE NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)
       UNION ALL
       SELECT r.dispatch_id, r.state, r.stage, r.created_at, NULL AS completed_at, NULL AS host_scope,
              r.effects, r.terminal_handle, r.worktree_id
         FROM json_each(?) AS target
         CROSS JOIN remote_dispatch_attachments AS r
           ON r.worktree_id = target.value`).all(n,n)}function gi(e,t,n){if(t===null)return e.db.prepare(`SELECT ${O} FROM worker_terminal_resources AS t`).all();let r=[...new Set(n.map(d=>d.dispatch_id))],o=[...new Set(n.map(d=>d.terminal_handle).filter(d=>!!d))],s=JSON.stringify(t),i=JSON.stringify(r),l=o.length>0?`
       UNION
       SELECT ${O}
         FROM json_each(?) AS target
         CROSS JOIN worker_terminal_resources AS t
           ON t.terminal_handle = target.value`:"",a=`SELECT ${O}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.worktree_id = target.value
               UNION
               SELECT ${O}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.origin_dispatch_id = target.value
               UNION
               SELECT ${O}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.owner_dispatch_id = target.value${l}`,u=o.length>0?[s,i,i,JSON.stringify(o)]:[s,i,i];return e.db.prepare(a).all(...u)}function Si(e,t,n){let r=gi(e,t,n),o=pe(e,r),s={origins:new Set,startedAtByOrigin:new Map,owners:new Set,heldOwners:new Set,handedOff:new Set,releasedWorktreeIds:new Set,heldWorktreeIds:new Set};for(let i of r){s.origins.add(i.origin_dispatch_id);let l=P(i.created_at),a=D(i.host_scope).kind;l!==null&&(a==="absent"||a==="local")&&s.startedAtByOrigin.set(i.origin_dispatch_id,Math.max(s.startedAtByOrigin.get(i.origin_dispatch_id)??0,l)),s.owners.add(i.owner_dispatch_id);let u=i.release_state!=="released"&&!o.has(i.id);u&&s.heldOwners.add(i.owner_dispatch_id);for(let d of cn(i.prior_owner_dispatch_ids)??[])s.handedOff.add(d);i.worktree_id!==null&&i.release_state==="released"?s.releasedWorktreeIds.add(i.worktree_id):i.worktree_id!==null&&u&&s.heldWorktreeIds.add(i.worktree_id)}return s}var Ei="('worker_done', 'escalation', 'merge_ready', 'handoff', 'decision_gate', 'question')";function Dn(e,t){let n=JSON.stringify(t),r=e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, w.effects,
              w.agent_terminal_handle AS terminal_handle,
              (${I}) AS worktree_id
         FROM json_each(?) AS target
         CROSS JOIN worker_dispatches AS w
           ON (${I}) = target.value
        WHERE NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)`).all(n),o=e.db.prepare(`SELECT r.dispatch_id, r.state, r.stage, r.created_at, r.effects, r.terminal_handle, r.worktree_id
         FROM json_each(?) AS target
         CROSS JOIN remote_dispatch_attachments AS r
           ON r.worktree_id = target.value`).all(n),s=e.db.prepare(`SELECT ${O}
         FROM json_each(?) AS target
         CROSS JOIN worker_terminal_resources AS t
           ON t.worktree_id = target.value`).all(n);if(r.length===0&&o.length===0&&s.length===0)return null;let i=new Map,l=new Set,a=(p,h)=>{l.add(h);let g=i.get(p);g||(g=new Set,i.set(p,g)),g.add(h)};for(let p of r)a(p.worktree_id,p.dispatch_id);for(let p of o)a(p.worktree_id,p.dispatch_id);for(let p of s)p.worktree_id&&(a(p.worktree_id,p.origin_dispatch_id),a(p.worktree_id,p.owner_dispatch_id));let u=JSON.stringify([...l]),d=[];l.size>0&&(d=e.db.prepare(`SELECT ${O}
           FROM json_each(?) AS target
           CROSS JOIN worker_terminal_resources AS t
             ON t.owner_dispatch_id = target.value
         UNION
         SELECT ${O}
           FROM json_each(?) AS target
           CROSS JOIN worker_terminal_resources AS t
             ON t.origin_dispatch_id = target.value`).all(u,u));let c=new Map,f=new Set,m=new Set,_=new Set;if(l.size>0){let p=e.db.prepare(`SELECT d.id, d.run_id, d.status, d.assignee_handle, d.assignee_orca_session_id,
                d.creator_orca_session_id, d.origin_ref, d.host_scope, d.created_at, d.completed_at,
                r.coordinator_orca_session_id
           FROM json_each(?) AS target
           CROSS JOIN dispatch_contexts AS d ON d.id = target.value
           LEFT JOIN runs AS r ON r.id = d.run_id`).all(u);for(let g of p)c.set(g.id,g);for(let g of e.db.prepare(`SELECT DISTINCT q.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN question_threads AS q INDEXED BY idx_questions_dispatch_status
             ON q.dispatch_id = target.value AND q.status = 'pending'`).all(u))f.add(String(g.dispatch_id));for(let g of e.db.prepare(`SELECT DISTINCT q.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN remote_questions AS q INDEXED BY idx_remote_questions_dispatch_status
             ON q.dispatch_id = target.value AND q.status = 'pending'`).all(u))f.add(String(g.dispatch_id));for(let g of e.db.prepare(`SELECT DISTINCT r.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN federation_relay_items AS r INDEXED BY idx_federation_relay_unacked
             ON r.direction = 'to_home' AND r.dispatch_id = target.value
          WHERE r.acked_at IS NULL`).all(u))m.add(String(g.dispatch_id));for(let g of e.db.prepare(`SELECT DISTINCT u.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN unread_worker_report_dispatches AS u
             ON u.dispatch_id = target.value`).all(u))m.add(String(g.dispatch_id));let h=Ri(l,c,r,o);if(h.size>0)for(let g of e.db.prepare(`SELECT DISTINCT m.from_handle
             FROM json_each(?) AS target
             CROSS JOIN messages AS m INDEXED BY idx_messages_unread_worker_reports
               ON m.from_handle = target.value
            WHERE m.read = 0
              AND m.delivery_contract <> 'audit_only'
              AND m.type IN ${Ei}`).all(JSON.stringify([...h])))_.add(String(g.from_handle))}let S=pe(e,[...s,...d]);return{localDispatches:r,remoteAttachments:o,worktreeTerminals:s,dispatchTerminals:d,dispatchMetaById:c,dispatchIdsByWorktree:i,pendingQuestionDispatches:f,unreadReportDispatches:m,unreadReportHandles:_,unheldExternalTerminalIds:S}}function Ri(e,t,n,r){let o=new Set;for(let s of e){o.add(`dispatch:${s}`);let i=t.get(s);i?.assignee_handle&&o.add(i.assignee_handle),i?.assignee_orca_session_id&&tt(i.assignee_orca_session_id)&&o.add(wn(i.assignee_orca_session_id))}for(let s of[...n,...r])s.terminal_handle&&o.add(s.terminal_handle);return o}function Wn(e,t,n){let r=n?.get(t);if(r)return r;let o=e.dispatch(t);if(!o)return;let s=o,i=d=>e.ownedResource(d)??e.formerResource(d),l=new Set([s.id]),a=d=>{for(let c of l)n?.set(c,d);return d},u=i(s.id);for(let d=o;!u&&d.follow_up_of_dispatch_id;){let c=e.dispatch(d.follow_up_of_dispatch_id);if(!c||l.has(c.id))break;l.add(c.id),d=c,u=i(c.id)}for(;;){let d=n?.get(s.id);if(d)return a({latest:d.latest,resource:d.resource??u});let c=u&&u.owner_dispatch_id!==s.id?u:void 0,f=e.followUp(s.id)??(c?e.dispatch(c.owner_dispatch_id):void 0);if(!f||l.has(f.id))return a({latest:s,resource:u});l.add(f.id),s=f,u=i(f.id)??u}}var Ai="turn_failure",nt=`{"provenance":"${Ai}",`;function vn(e){return e?.startsWith(nt)===!0}function Mn(e){return`substr(${e}, 1, ${nt.length}) = '${nt}'`}function rt(e){return`CASE WHEN ${Mn(e)} THEN NULL ELSE ${e} END`}var Fn=`COALESCE(
  ${rt("t.result")},
  CASE WHEN ${Mn("d.last_failure")} THEN d.last_failure END)`;var fe=String.raw`(?<=[/\\])\*\*(?=[/\\]|\.\w)`;var ki="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",ot="#{1,6}(?:\\s|$)|(?:-[\\t ]*){3,}$|(?:_[ \\t]*){3,}$|(?:\\*[ \\t]*){3,}$",Pn=[`</?(?:${ki})(?: +|/?>|$)`,"<(?:script|pre|style|textarea|!--)"].join("|"),Mp=new RegExp(`^ {0,3}(?:${ot})`),Fp=new RegExp(`^ {0,3}(?:${ot}|(?:=+|-+)[ \\t]*$)`),Pp=new RegExp(`^ {0,3}(?:(?:[*+-]|\\d{1,9}[.)])(?:[ \\t]|$)|${Pn})`,"i"),Hp=new RegExp(`^ {0,3}(?:${ot}|(?:[*+-]|1[.)])[ \\t]|${Pn})`,"i");function Hn(e,t){let n=t;for(;e[n]==="`";)n+=1;return n}function Ti(e,t){let n=0;for(let r=t-1;r>=0&&e.charCodeAt(r)===92;r-=1)n+=1;return n%2===1}function Un(e,t){if(!e.includes("`"))return e;let n=[],r=[];for(let a=e.indexOf("`");a!==-1;a=e.indexOf("`",a))n.push(a),a=Hn(e,a),r.push(a);let o=new Int32Array(n.length),s=new Map;for(let a=n.length-1;a>=0;a--){let u=r[a]-n[a];o[a]=s.get(u)??-1,s.set(u,a)}let i=[],l=0;for(let a=0;a<n.length;){let u=o[a];if(u===-1||Ti(e,n[a])){a+=1;continue}let d=e.slice(r[a],n[u]);d.startsWith(" ")&&d.endsWith(" ")&&/[^ ]/.test(d)&&(d=d.slice(1,-1)),i.push(e.slice(l,n[a]),t(d,e.slice(n[a],r[u]))),l=r[u],a=u+1}return i.push(e.slice(l)),i.join("")}var it="",st="",wi=new RegExp(`${it}(\\d+)${st}`,"g"),bi=new RegExp(`[${it}${st}]`,"g"),Bn=String.raw`[/\\](?=\*(?![/\\]|\.\w))`,yi=new RegExp(String.raw`(^|[^\w*/\\]|${Bn})\*((?:[^\s*][^*]*?)?(?:[^\s*/\\]|${Bn}))\*(?=[^\w*]|$)`,"g"),Oi=String.raw`(?<=\d)\*\*(?=[A-Za-z0-9])|(?<=[A-Za-z])\*\*(?=\d)`,Ii=new RegExp(String.raw`(?!${fe}|${Oi})\*\*(?=\S)((?:${fe}|(?!\*\*).)+?)(?<=\S)(?!${fe})\*\*`,"g"),Ci=8,Ni=/(?<![\p{L}\p{M}\p{N}_])_([^\s_](?:[^_]*?[^\s_])?)_(?![\p{L}\p{M}\p{N}_])/gu,xi=/(?<![\p{L}\p{N}_])__(?=\S)((?:(?!__).)+?)(?<=\S)__(?!_*[\p{L}\p{N}])/gu,Li=/\s/;function H(e,t,n){let r=e.indexOf(t,n);return r===-1?e.length:r}function Di(e){if(!e.includes("]("))return e;let t=[],n=[],r=[],o=[],s=0,i=H(e,"[",0),l=H(e,"]",0),a=H(e,"\\",0);for(let c=0;;){i<c&&(i=H(e,"[",c)),l<c&&(l=H(e,"]",c)),a<c&&(a=H(e,"\\",c));let f=Math.min(i,l,a);if(f===e.length)break;if(c=f+1,f===a){(e[f+1]==="["||e[f+1]==="]")&&(o.push(t.length),t.push(-1),n.push(f+1)),c=f+2;continue}if(f===i){r.push(t.length),t.push(-1),n.push(f+1);continue}let m=r.pop(),_=f+1;if(m===void 0||e[_]!=="(")continue;let S=-1;if(_>=s){let h=0,g="",E=_+1;for(;E<e.length;E++){let A=e[E];if(A==="\\")E++;else if(g)A===g&&(g="");else if(A==="("){if(h!==0)break;h=1}else if(A===")"){if(h===0){S=E;break}h=0}else(A==='"'||A==="'")&&h===0&&Li.test(e[E-1])&&(g=A)}s=E}if(S===-1&&(S=e.indexOf(")",_+1)),S===-1)break;let p=n[m]-1;t[m]=e[p-1]==="!"?p-1:p;for(let h=o.at(-1);h!==void 0&&h>m;h=o.at(-1))t[h]=n[h]-1,o.pop();t.push(f),n.push(S+1),c=S+1}let u="",d=0;for(let c=0;c<t.length;c++)t[c]!==-1&&(u+=e.slice(d,t[c]),d=n[c]);return u+e.slice(d)}function Wi(e){let t=e;for(let n=0;n<Ci;n++){let r=t.replace(Ii,"$1");if(r===t)break;t=r}return t}function vi(e){return Wi(Di(e)).replace(xi,"$1").replace(Ni,"$1").replace(yi,"$1$2")}function Mi(e,t,n){let r=[],o=n(e.replace(bi,""),s=>`${it}${r.push(s)-1}${st}`).trim().replace(/^(#{1,6}|>|[-*+]|\d+[.)])(?:\s+|$)/,"");return t(o).replace(wi,(s,i)=>r[Number(i)]??"").trim()}function $n(e,{lineLimit:t,skipLine:n,inline:r=vi,codeSpans:o=Un}={}){for(let s of e.split(`
`)){let i=n?.test(s)?"":Mi(s.slice(0,t),r,o);if(i)return i}return""}var jn=80,Fi=160,Pi=4e3;function qn(e){let t=at(e.taskTitle,jn)||Hi(e.spec),n=at(e.displayName,Fi)||t;return{taskTitle:t,displayName:n}}function Hi(e){return at($n(e,{lineLimit:Pi})||e,jn)}function at(e,t){if(!e)return"";let n=e.trim().replace(/\s+/g," ");return n?n.length<=t?n:`${Ui(n.slice(0,t-3)).trimEnd()}...`:""}function Ui(e){if(e.length===0)return e;let t=e.charCodeAt(e.length-1);return t>=55296&&t<=56319?e.slice(0,-1):e}var Bi=T(Me),$i=Me.map(e=>e==="result"?"NULL AS result":e).join(", "),ji=`WITH RECURSIVE chain(id) AS (
  SELECT value FROM json_each(?)
  UNION
  SELECT d.follow_up_of_dispatch_id
    FROM dispatch_contexts d
    JOIN chain c ON d.id = c.id
   WHERE d.follow_up_of_dispatch_id IS NOT NULL
  UNION
  SELECT f.id
    FROM dispatch_contexts f
    JOIN chain c ON f.follow_up_of_dispatch_id = c.id
)
SELECT ${He}
  FROM dispatch_contexts
 WHERE id IN (SELECT id FROM chain)`,qi=`SELECT ${y}
  FROM worker_terminal_resources
 WHERE owner_dispatch_id IN (SELECT value FROM json_each(?))`,Ki=`SELECT p.dispatch_id, p.resource_id
  FROM worker_terminal_resource_prior_owners p
  JOIN worker_terminal_resources r ON r.id = p.resource_id
 WHERE p.dispatch_id IN (SELECT value FROM json_each(?))
 ORDER BY r.updated_at DESC`,Gi=`SELECT ${y}
  FROM worker_terminal_resources
 WHERE id IN (SELECT value FROM json_each(?))`,Ji=`SELECT ${He}
  FROM dispatch_contexts
 WHERE id IN (SELECT value FROM json_each(?))`,Xi=`SELECT ${Bi}
  FROM tasks
 WHERE id IN (SELECT value FROM json_each(?))`,zi=`SELECT ${$i}
  FROM tasks
 WHERE id IN (SELECT value FROM json_each(?))`,Qi=`SELECT ${zt}
  FROM worker_dispatches
 WHERE dispatch_id IN (SELECT value FROM json_each(?))`,Yi=`SELECT ${Be}
  FROM federated_dispatches
 WHERE dispatch_id IN (SELECT value FROM json_each(?))`,Vi=`SELECT ${T(y.split(", "),"r")}
  FROM json_each(?) AS h
  JOIN worker_terminal_resources r ON r.rowid = (
    SELECT rowid FROM worker_terminal_resources
     WHERE terminal_handle = h.value
     ${ce}
  )`,Zi=`SELECT d.id, ${Fn} AS result
  FROM dispatch_contexts d LEFT JOIN tasks t ON t.id = d.task_id
  WHERE d.id IN (SELECT value FROM json_each(?))`;function Kn(e,t,n){let r=n??new Map,o=new Map,s=new Map,i=new Map,l=new Map,a=new Set,u=[...new Set(t)].filter(c=>!r.has(c));for(;u.length>0;){let c=e.db.prepare(ji).all(JSON.stringify(u));for(let p of u)a.add(p);let f=[];for(let p of c)o.has(p.id)||(o.set(p.id,p),f.push(p.id)),a.add(p.id),p.follow_up_of_dispatch_id&&s.set(p.follow_up_of_dispatch_id,p);if(f.length===0)break;let m=e.db.prepare(qi).all(JSON.stringify(f));for(let p of m)i.set(p.owner_dispatch_id,p);let _=f.filter(p=>!i.has(p)),S=new Set;if(_.length>0){let p=e.db.prepare(Ki).all(JSON.stringify(_)),h=new Map;for(let E of p)h.has(E.dispatch_id)||h.set(E.dispatch_id,E.resource_id);let g=[...new Set(h.values())];if(g.length>0){let E=e.db.prepare(Gi).all(JSON.stringify(g)),A=new Map(E.map(W=>[W.id,W]));for(let[W,ir]of h){let Q=A.get(ir);Q&&(l.set(W,Q),a.has(Q.owner_dispatch_id)||S.add(Q.owner_dispatch_id))}}}u=[...S]}let d={dispatch:c=>o.get(c),ownedResource:c=>i.get(c),formerResource:c=>l.get(c),followUp:c=>s.get(c)};for(let c of t)Wn(d,c,r);return{lineages:r,dispatches:o}}function _e(e,t,n={}){let r=[...new Set(t)],o=new Map(n.existingDispatches),s=r.filter(_=>!o.has(_));if(s.length>0){let _=e.db.prepare(Ji).all(JSON.stringify(s));for(let S of _)o.set(S.id,S)}let i=new Set(n.extraTaskIds??[]);for(let _ of r){let S=o.get(_)?.task_id;S&&i.add(S)}let l=new Map,a=n.compactTasks?new Map:void 0,u=n.compactTasks&&n.includeTaskResults!==!1?new Map:void 0;if(i.size>0){let _=n.includeTaskResults===!1?zi:Xi,S=e.db.prepare(_).all(JSON.stringify([...i]));for(let p of S)if(n.compactTasks){let h=qn({spec:p.spec,taskTitle:p.task_title,displayName:p.display_name});a.set(p.id,h.taskTitle||h.displayName||null),u&&p.result!==null&&!vn(p.result)&&u.set(p.id,p.result?Jt(p.result):null),l.set(p.id,{...p,spec:"",result:null})}else l.set(p.id,p)}let d=new Map,c=new Map;if(r.length>0){let _=e.db.prepare(Qi).all(JSON.stringify(r));for(let p of _)d.set(p.dispatch_id,p);let S=e.db.prepare(Yi).all(JSON.stringify(r));for(let p of S)c.set(p.dispatch_id,p)}let f=new Map,m=[...new Set(n.structuredHandlesToFetch??[])];if(m.length>0){let _=e.db.prepare(Vi).all(JSON.stringify(m));for(let S of _)f.set(S.terminal_handle,S)}return{dispatches:o,tasks:l,...a?{taskTitles:a}:{},...u?{taskSummaries:u}:{},workerDispatches:d,federatedDispatches:c,resourcesByHandle:f}}function Gn(e,t){let n=[...new Set(t)],r=new Map;if(n.length===0)return r;let o=e.db.prepare(Zi).all(JSON.stringify(n));for(let s of o)r.set(s.id,s.result);return r}var es=`
  WITH sessions AS (
    SELECT rowid AS seq FROM dispatch_contexts INDEXED BY idx_dispatch_creator_orca_session_id
    WHERE creator_orca_session_id IN (SELECT value FROM json_each(?1))
    ORDER BY seq DESC LIMIT ?3
  ), panes AS (
    SELECT rowid AS seq FROM dispatch_contexts INDEXED BY idx_dispatch_creator_pane_key
    WHERE creator_pane_key IN (SELECT value FROM json_each(?2))
    ORDER BY seq DESC LIMIT ?3
  ), recent AS (
    SELECT seq FROM sessions UNION SELECT seq FROM panes
    ORDER BY seq DESC LIMIT ?3
  )
  SELECT id, creator_orca_session_id, creator_pane_key, creator_turn_source FROM dispatch_contexts
  WHERE rowid IN (
    SELECT seq FROM recent
    UNION ALL
    SELECT rowid FROM dispatch_contexts INDEXED BY idx_dispatch_active_creator_orca_session
    WHERE status IN ('pending', 'dispatched')
      AND creator_orca_session_id IN (SELECT value FROM json_each(?1))
    UNION ALL
    SELECT rowid FROM dispatch_contexts INDEXED BY idx_dispatch_creator_pane_key
    WHERE status IN ('pending', 'dispatched')
      AND creator_pane_key IN (SELECT value FROM json_each(?2))
  )
  ORDER BY rowid DESC`;function me(e,t){return e.orcaSessionIds.length===0&&e.paneKeys.length===0?[]:this.db.prepare(es).all(JSON.stringify(e.orcaSessionIds),JSON.stringify(e.paneKeys),t).flatMap(r=>typeof r=="object"&&r!==null&&"id"in r&&typeof r.id=="string"?[{id:r.id,creatorOrcaSessionId:"creator_orca_session_id"in r&&typeof r.creator_orca_session_id=="string"?r.creator_orca_session_id:null,creatorPaneKey:"creator_pane_key"in r&&typeof r.creator_pane_key=="string"?r.creator_pane_key:null,creatorTurnSource:"creator_turn_source"in r&&r.creator_turn_source==="connector"?"connector":null}]:[])}function ts(e,t,n){return me.call(e,{orcaSessionIds:[t],paneKeys:[]},oe).flatMap(r=>!n||r.creatorTurnSource==="connector"?[r.id]:[])}function Jn(e,t){let n="dispatchIds"in t?t.dispatchIds:ts(e,t.session,t.connectorOnly),r=n.length>0?w.call(e,{dispatchIds:[...n]}):[];if(r.length===0)return{rows:[],attentionFacts:new Map,federatedDispatches:[],chatParties:[]};let o=r.map(i=>i.dispatchId),s=r.flatMap(i=>{let l=i.agentTerminalHandle?z(i.agentTerminalHandle):null;return l?[l]:[]});return{rows:r,attentionFacts:Zt(F(e,o),t.now),federatedDispatches:de.call(e,o),chatParties:s.length>0?le.call(e,s):[]}}function Xn(e,t){let n=Kn(e,t),r=new Map,o=new Map;for(let i of t){let l=n.lineages.get(i);l&&(r.set(i,l),o.set(l.latest.id,l.latest))}let s=_e(e,[...o.keys()],{existingDispatches:o,includeTaskResults:!1,compactTasks:!0});return{lineages:r,rows:s}}var ns=new Set(["last_failure","origin_ref","chat_lineage","effects","residual_resources","start_options","last_error","prior_owner_dispatch_ids","resume_session","spec","result","progress_note"]);function he(e,t){return t.map(n=>{let r=e==="t"&&n==="result"?`(${rt("t.result")})`:`${e}.${n}`;return ns.has(n)?`ifnull(length(${r}) || substr(${r}, 1, 24) || substr(${r}, -24), '~')`:`ifnull(${r}, '~')`}).join(" || char(31) || ")}var rs=`SELECT j.key AS i,
  (SELECT ${he("d",Fe)} FROM dispatch_contexts d WHERE d.id = json_extract(j.value, '$.d'))
  || char(30) || ifnull((SELECT ${he("w",Pe)} FROM worker_dispatches w WHERE w.dispatch_id = json_extract(j.value, '$.d')), '-')
  || char(30) || ifnull((SELECT ${he("r",j)} FROM worker_terminal_resources r WHERE r.id = json_extract(j.value, '$.r')), '-')
  || char(30) || ifnull((SELECT group_concat(o.id) FROM worker_terminal_resources o WHERE o.owner_dispatch_id = json_extract(j.value, '$.d')), '-')
  || char(30) || ifnull((SELECT ${he("t",["spec","task_title","display_name","result"])} FROM dispatch_contexts td JOIN tasks t ON t.id = td.task_id WHERE td.id = json_extract(j.value, '$.d')), '-')
  || char(30) || EXISTS(SELECT 1 FROM dispatch_contexts f WHERE f.follow_up_of_dispatch_id = json_extract(j.value, '$.d'))
  || char(30) || EXISTS(SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = json_extract(j.value, '$.d')) AS print,
  EXISTS(SELECT 1 FROM dispatch_contexts f WHERE f.follow_up_of_dispatch_id = json_extract(j.value, '$.d')) AS has_follow_up,
  (SELECT reason FROM worker_dock_facts WHERE dispatch_id = json_extract(j.value, '$.d')) AS reason
  FROM json_each(?) j`;function os(e){return`${e.dispatchId}\0${e.resourceId??""}`}function zn(e,t){let n=[...new Set(t.map(os))];if(n.length===0)return new Map;let r=n.map(o=>{let[s,i]=o.split("\0");return{d:s,r:i||null}});try{let o=e.db.prepare(rs).all(JSON.stringify(r)),s=new Map;for(let i of o)typeof i.print=="string"&&s.set(n[Number(i.i)],{print:is(i.print),reason:typeof i.reason=="string"?i.reason:null,hasFollowUp:Number(i.has_follow_up)===1});return s}catch{return new Map}}function is(e){let t=3735928559,n=1103547991;for(let r=0;r<e.length;r++){let o=e.charCodeAt(r);t=Math.imul(t^o,2654435761),n=Math.imul(n^o,1597334677)}return t=Math.imul(t^t>>>16,2246822507)^Math.imul(n^n>>>13,3266489909),n=Math.imul(n^n>>>16,2246822507)^Math.imul(t^t>>>13,3266489909),4294967296*(2097151&n)+(t>>>0)}function Qn(e,t){let n=new Map;try{let r=Gn(e,t);for(let o of t)n.set(o,ss(r.get(o)??null))}catch{}return n}function ss(e){if(!e?.trim())return null;try{let t=JSON.parse(e);if(t&&typeof t=="object"&&"subject"in t){let n="body"in t&&typeof t.body=="string"?t.body:null;return{subject:String(t.subject??""),body:n}}}catch{}return{subject:e.trim(),body:null}}var as=`SELECT r.dispatch_id, r.environment_id, r.task_id, r.status,
  r.worker_state, r.agent, r.task_settled_here, r.progress_note, r.progress_updated_at,
  r.created_at, r.updated_at, t.spec, t.task_title, t.display_name,
  l.state AS link_state, l.server_name
  FROM remote_dispatches r JOIN tasks t ON t.id = r.task_id
  LEFT JOIN remote_run_links l ON l.conversation_id = r.conversation_id
  WHERE r.dispatch_id IN (SELECT value FROM json_each(?))`;function Yn(e,t){return e.db.prepare(as).all(JSON.stringify(t))}function Vn(e,t){let n=t.length?e.db.prepare(`SELECT f.dispatch_id, f.reason FROM json_each(?) selected
      CROSS JOIN worker_dock_facts f ON f.dispatch_id = selected.value WHERE f.reason IS NOT NULL`).all(JSON.stringify(t)):[];return new Map(n.map(r=>[String(r.dispatch_id),String(r.reason)]))}var Zn=`
  SELECT message_id, status, told FROM question_threads
  UNION ALL
  SELECT q.message_id,
    CASE WHEN q.ended = 'answered' THEN 'answered'
      WHEN rd.worker_state IN ('succeeded', 'failed', 'stopped', 'abandoned')
        OR (rd.worker_state IS NULL AND rd.status NOT IN ('pending', 'dispatched')) THEN 'closed'
      ELSE 'pending' END AS status,
    NULLIF(q.ended, 'answered') AS told
  FROM remote_owned_questions q LEFT JOIN remote_dispatches rd ON rd.dispatch_id = q.dispatch_id`,er=`SELECT message_id FROM (${Zn}) WHERE status = 'pending'`;function tr(e){let t=e.db.prepare(`SELECT status, told FROM (${Zn}) WHERE message_id = ?`);return n=>t.get(n)}var ds=500,cs=1024*1024;function nr(e,{mailbox:t,runId:n,pendingQuestions:r,limit:o,beforeSequence:s}){let i=[],l=[];n!==void 0&&(i.push("run_id = ?"),l.push(n)),t!==void 0&&(i.push("to_handle = ?"),l.push(t)),s!==void 0&&(i.push("sequence < ?"),l.push(s));let a=i.length?`WHERE ${i.join(" AND ")}`:"",u=r?`(${er}) CROSS JOIN messages ON id = message_id`:"messages",d=e.db.prepare(`SELECT ${Qt} FROM ${u} ${a} ORDER BY sequence DESC LIMIT ?`).iterate(...l,o),c=tr(e),f=[],m=0;for(let _ of d){let{answer_sender_snapshot:S,reply_to:p,...h}=en(_);if(m+=ls(h),f.length===ds||f.length>0&&m>cs)return{messages:f,more:!0};let g=h.type==="question"?c(h.id):void 0;f.push(g?{...h,question_status:g.status,question_told:g.told}:h)}return{messages:f,more:!1}}function ls(e){let t=0;for(let n of Object.values(e))t+=typeof n=="string"?n.length:0;return t}qt("orca-orchestration-reader");var us=5e3,ps=-16384,U=null,dt=new re;function fs(e){if(U?.path!==e){Se();let t=new Dt(e,{readonly:!0,fileMustExist:!0,timeout:us});t.pragma(`cache_size = ${ps}`),U={path:e,connection:{db:t}}}return U.connection}function or(e){try{let t=fs(e.path);t.db.exec("BEGIN");try{return{id:e.id,ok:!0,value:_s(t,e)}}finally{t.db.exec("COMMIT")}}catch(t){return Se(),{id:e.id,ok:!1,error:Y(t)}}}function _s(e,t){switch(t.read){case"peerWorkerReportPage":return Kt(e,t.args);case"consumedWorkerReports":return Gt(e,t.args);case"connectorWorkerCandidates":return yn(e,t.args.sessionIds,t.args.now);case"workerTerminalListPage":return In(e,t.args);case"workerReportWaitRows":return Cn(e,t.args.runId);case"workerCreatedWorktrees":return Ln(e,t.args.worktreeIds);case"botOrchestrationRows":return Dn(e,t.args.worktreeIds);case"dispatchesCreatedByAny":return me.call(e,t.args.creators,t.args.recentLimit);case"dispatchWorkerListing":return Jn(e,t.args);case"dispatchWorkerRows":return _e(e,t.args.dispatchIds,{structuredHandlesToFetch:t.args.structuredHandles,compactTasks:!0});case"workerLineageRows":return Xn(e,t.args.dispatchIds);case"serverOwnedWorkerRows":return Yn(e,t.args.dispatchIds);case"workerAttentionInputs":return F(e,t.args.dispatchIds);case"linkedWorkerPrints":return zn(e,t.args.kept);case"linkedWorkerReportsAndReasons":return{reports:Qn(e,t.args.reportDispatchIds),reasons:Vn(e,t.args.reasonDispatchIds)};case"inboxReply":return nr(e,t.args)}}function Se(){dt.clear();let e=U;U=null;try{e?.connection.db.close()}catch{}}var ge=rr.parentPort;ge&&(ge.on("message",e=>{dt.clear(),ge.postMessage(or(e)),dt.schedule(()=>U?.connection.db??null)}),ge.on("close",Se));0&&(module.exports={closeOrchestrationReader,handleOrchestrationRead});
