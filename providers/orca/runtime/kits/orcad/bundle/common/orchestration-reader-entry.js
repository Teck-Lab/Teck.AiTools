var __orcadModuleUrl = require("node:url").pathToFileURL(__filename).href;
var be=Object.defineProperty;var Br=Object.getOwnPropertyDescriptor;var $r=Object.getOwnPropertyNames;var qr=Object.prototype.hasOwnProperty;var jr=(e,t)=>{for(var n in t)be(e,n,{get:t[n],enumerable:!0})},Kr=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of $r(t))!qr.call(e,o)&&o!==n&&be(e,o,{get:()=>t[o],enumerable:!(r=Br(t,o))||r.enumerable});return e};var Gr=e=>Kr(be({},"__esModule",{value:!0}),e);var ea={};jr(ea,{closeOrchestrationReader:()=>Te,handleOrchestrationRead:()=>Ur});module.exports=Gr(ea);var Pr=require("node:worker_threads");var Kt=require("node:fs"),Gt=require("node:path");var Z=class{readBigInts;constructor(t=!1){this.readBigInts=t}row(t){if(!this.readBigInts)for(let n in t){if(!Object.hasOwn(t,n))continue;let r=t[n];typeof r=="bigint"&&(t[n]=this.integer(r))}return t}result(t){return{changes:this.integer(t.changes,!1),lastInsertRowid:this.integer(t.lastInsertRowid,!1)}}integer(t,n=!0){if(this.readBigInts)return BigInt(t);let r=Number(t);if(!Number.isSafeInteger(r)){if(!n)return BigInt(t);throw new RangeError("SQLite integer cannot be represented safely as a JavaScript number")}return r}};function Tt(e){let t=0;for(let n of e)typeof n=="string"?t+=Buffer.byteLength(n):ArrayBuffer.isView(n)&&(t+=n.byteLength);return t}var ee=0,It=8,Ct=16,Nt=32,xt=Ct+Nt,Lt=224,oa=xt+Lt,q,wt,bt,yt,te=0;function Ot(e,t,n,r,o){let i=Math.min(r.length,n-1),s=o?r.length-i:0;for(let a=0;a<i;a+=1){let l=r.charCodeAt(s+a);e[t+a]=l>126||l<32?63:l}e[t+i]=0}function Dt(){return q!==void 0}function ye(e,t,n,r){if(!q)return;let{sequence:o,view:i,bytes:s}=q;Atomics.store(o,ee,++te),i.setFloat64(It,n,!0),e!==wt&&(Ot(s,Ct,Nt,e,!1),wt=e),(t!==bt||r!==yt)&&(Ot(s,xt,Lt,t,r),bt=t,yt=r),Atomics.store(o,ee,++te)}function vt(){if(!q)return;let{sequence:e,view:t}=q;Atomics.store(e,ee,++te),t.setFloat64(It,0,!0),Atomics.store(e,ee,++te)}var zr=performance.timeOrigin,Oe=!1,v=8,Ie=Array.from({length:v},()=>""),Ce=Array.from({length:v},()=>""),Wt=Array.from({length:v},()=>0),Mt=Array.from({length:v},()=>-1),k=0,Jr="",Xr="",Yr=0,Qr=-1,Ne=0,Vr,Ft=0;function Pt(){if(typeof process.threadCpuUsage!="function")return-1;let{user:e,system:t}=process.threadCpuUsage();return(e+t)/1e3}var Ht=-2,Zr="fd";function W(e,t){if(!Oe&&!Dt())return Ht;let n=performance.now();if(k<v){let r=k-1,o=t===Zr&&r>=0&&xe(Ie[r])?Ce[r]:t,i=zr+n;Ie[k]=e,Ce[k]=o,Wt[k]=i,Mt[k]=Oe?Pt():-1,ye(e,o,i,xe(e))}return k+=1,n}function M(e,t,n){if(e===Ht)return;k-=1;let r=k>=0&&k<v?Mt[k]:-1;if(k===0)vt();else if(k<v){let o=k-1,i=Ie[o];ye(i,Ce[o],Wt[o],xe(i))}if(Oe){let o=performance.now(),i=o-Math.max(e,Ft);if(i>0&&i>Ne){let s=r>=0?Pt():-1,a=r>=0&&s>=0?Math.max(0,s-r):void 0;eo(t,n,e,o,a)}}}function eo(e,t,n,r,o){let i=r-Math.max(n,Ft);i>0&&i>Ne&&(Jr=e,Xr=t,Yr=n,Qr=r-n,Ne=i,Vr=o)}function xe(e){return e==="fsync"||e.startsWith("fs.")||e.startsWith("child_process.")}var Le=64*1024,O="bun"in process.versions;function ne(e){let t=e.length;if(t===0)return!1;let n=0,r=0;for(let o=0;o<t;o+=1){let i=e[o];if(typeof i=="string"?n+=i.length:typeof i=="object"&&i!==null&&ArrayBuffer.isView(i)&&(r+=i.byteLength),r+n>Le)return!0}return r+3*n>Le&&Tt(e)>Le}function to(e,t){switch(t.length){case 0:return e.all();case 1:return e.all(t[0]);case 2:return e.all(t[0],t[1]);case 3:return e.all(t[0],t[1],t[2]);default:return e.all(...t)}}function no(e,t){switch(t.length){case 0:return e.get();case 1:return e.get(t[0]);case 2:return e.get(t[0],t[1]);case 3:return e.get(t[0],t[1],t[2]);default:return e.get(...t)}}function ro(e,t){switch(t.length){case 0:return e.run();case 1:return e.run(t[0]);case 2:return e.run(t[0],t[1]);case 3:return e.run(t[0],t[1],t[2]);default:return e.run(...t)}}function oo(e,t){switch(t.length){case 0:return e.iterate();case 1:return e.iterate(t[0]);case 2:return e.iterate(t[0],t[1]);case 3:return e.iterate(t[0],t[1],t[2]);default:return e.iterate(...t)}}function Ut(e){return!!(e&&typeof e=="object"&&"code"in e&&e.code==="ERR_INVALID_STATE")}function D(e){try{e?.close?.()}catch(t){if(!Ut(t))throw t}}function io(e){try{e?.return?.()}catch(t){if(!Ut(t))throw t}}var re=class{constructor(t,n,r="",o=!1){this.owner=t;this.sql=n;this.database=r;this.dbDefaultReadBigInts=o;this.integers=new Z(o);let i=O?o:!0;this.nativeReadBigInts=i,this.statement=this.prepareStatement(i)}owner;sql;database;dbDefaultReadBigInts;integers;statement;nativeReadBigInts;activeIterators=0;pendingClose;prepareStatement(t){let n=this.owner.prepareRaw(this.sql);return t!==this.dbDefaultReadBigInts&&n.setReadBigInts(t),n}activeStatement(t){let n=this.statement;return n===void 0?(n=this.prepareStatement(t),this.statement=n,this.nativeReadBigInts=t):this.nativeReadBigInts!==t&&(n.setReadBigInts(t),this.nativeReadBigInts=t),n}all(...t){this.owner.noteQueryActivity();let n=W(this.database,this.sql),r=O?this.integers.readBigInts:!0,o,i;try{let s=ne(t)||this.activeIterators>0?i=this.prepareStatement(r):this.activeStatement(r);o=to(s,t)}finally{i!==void 0&&D(i),M(n,this.database,this.sql)}if(!O&&!this.integers.readBigInts)for(let s=0;s<o.length;s+=1)this.integers.row(o[s]);return o}get(...t){this.owner.noteQueryActivity();let n=W(this.database,this.sql),r=O?this.integers.readBigInts:!0,o,i;try{let s=ne(t)||this.activeIterators>0?i=this.prepareStatement(r):this.activeStatement(r);o=no(s,t)}finally{i!==void 0&&D(i),M(n,this.database,this.sql)}return O||o===void 0?o:this.integers.row(o)}run(...t){this.owner.noteQueryActivity();let n=W(this.database,this.sql),r=!O||this.owner.hasOverriddenWriteMetadataFunctions(),o=r?!0:this.integers.readBigInts,i;try{let s=ne(t)||this.activeIterators>0?i=this.prepareStatement(o):this.activeStatement(o),a=ro(s,t);return r?this.integers.result(a):o||Number.isSafeInteger(a.changes)&&Number.isSafeInteger(a.lastInsertRowid)?a:this.integers.result(this.owner.readExactWriteMetadata())}finally{i!==void 0&&D(i),M(n,this.database,this.sql)}}*iterate(...t){this.owner.noteQueryActivity();let n=O?this.integers.readBigInts:!0,r,o,i,s=!1;try{let a=ne(t)||this.activeIterators>0?o=this.prepareStatement(n):i=this.activeStatement(n);i&&(this.activeIterators+=1),r=oo(a,t),t.length=0;let l=n;for(;;){O&&l!==this.integers.readBigInts&&(l=this.integers.readBigInts,a.setReadBigInts(l),a===this.statement&&(this.nativeReadBigInts=l));let d=W(this.database,this.sql),c;try{c=r.next()}finally{M(d,this.database,this.sql)}if(c.done){s=!0;break}yield O?c.value:this.integers.row(c.value)}}finally{try{s||io(r)}finally{if(r=void 0,o!==void 0&&D(o),i&&(this.activeIterators-=1,this.activeIterators===0&&this.pendingClose)){let a=this.pendingClose;this.pendingClose=void 0;for(let l of a)D(l)}t.length=0}}}setReadBigInts(t){this.integers.readBigInts=t}close(t=!1){let n=this.statement;if(this.statement=void 0,t){if(n!==void 0&&D(n),this.pendingClose){let r=this.pendingClose;this.pendingClose=void 0;for(let o of r)D(o)}return}if(n){if(this.activeIterators>0){(this.pendingClose??=[]).push(n);return}D(n)}}};var so=/\(\s*\*\s*\)/g,ao=/^\s*PRAGMA\b/i,co=/^\s*PRAGMA\s+(?:[A-Za-z_][A-Za-z0-9_]*\.)?(?:data_version|schema_version|user_version|freelist_count|page_count|journal_mode)\s*;?\s*$/i;function De(e){return ao.test(e)?co.test(e):!e.replace(so,"").includes("*")}function ve(){return typeof process.getBuiltinModule=="function"?process.getBuiltinModule("node:sqlite"):void 0}function We(e,t){return typeof e=="object"&&e!==null&&typeof Reflect.get(e,t)=="function"}function lo(e){return We(e,"DatabaseSync")}function Bt(){let e=ve();if(!lo(e))throw new Error("node:sqlite is unavailable in this Node.js runtime");return e.DatabaseSync}function $t(e){return We(e,"backup")}function uo(e){return typeof e=="object"&&e!==null&&"Bun"in e&&We(e.Bun,"gc")}function qt(){let e=globalThis;uo(e)&&e.Bun.gc(!0)}var po=256,mo=/^\s*shrink_memory\b/i,go=/\b(?:ALTER|CREATE|DROP|REINDEX|VACUUM|ATTACH|DETACH)\b/i,jt="bun"in process.versions,Me=class{db;readOnly;readBigInts;statementCache=new Map;lastPreparedSql;lastPreparedStmt;lastQueryAt=0;activityTrackingSuppressedDepth=0;activityListener=null;writeMetadataFunctionsOverridden=!1;label;noteQueryActivity(){this.activityTrackingSuppressedDepth===0&&(this.lastQueryAt=Date.now(),this.activityListener?.())}prepareRaw(t){return this.db.prepare(t)}hasOverriddenWriteMetadataFunctions(){return this.writeMetadataFunctionsOverridden}readExactWriteMetadata(){let t=this.prepareRaw("SELECT changes() AS changes, last_insert_rowid() AS lastInsertRowid");try{t.setReadBigInts(!0);let n=t.get(),r=n?.changes,o=n?.lastInsertRowid;return{changes:typeof r=="bigint"||typeof r=="number"?r:0,lastInsertRowid:typeof o=="bigint"||typeof o=="number"?o:0}}finally{try{t.close?.()}catch{}}}constructor(t,n={}){this.label=(0,Gt.basename)(String(t));let r=n.readonly===!0||n.foreignReadOnly===!0;if(this.readOnly=r,this.readBigInts=n.readBigInts===!0,n.fileMustExist&&t!==":memory:"&&!(0,Kt.existsSync)(t))throw new Error(`SQLite database does not exist: ${String(t)}`);let o=Bt();if(this.db=new o(t,{readOnly:r,...n.readBigInts?{readBigInts:!0}:{},timeout:n.timeout,...n.foreignReadOnly?{defensive:!0,limits:{attach:0}}:{}}),n.foreignReadOnly)try{this.applyPragma("query_only = ON"),this.applyPragma("trusted_schema = OFF")}catch(i){throw this.db.close(),i}}clearStatementCache(t=!1){for(let n of this.statementCache.values())try{n.close?.(t)}catch{}this.statementCache.clear(),this.lastPreparedSql=void 0,this.lastPreparedStmt=void 0}get lastActivityAt(){return this.lastQueryAt}onActivity(t){this.activityListener=t}withoutActivityTracking(t){this.activityTrackingSuppressedDepth+=1;try{return t()}finally{this.activityTrackingSuppressedDepth-=1}}exec(t){this.noteQueryActivity(),go.test(t)&&this.clearStatementCache();let n=W(this.label,t);try{this.db.exec(t)}finally{M(n,this.label,t)}}function(t,n){let r=t.toLowerCase();(r==="changes"||r==="last_insert_rowid")&&(this.writeMetadataFunctionsOverridden=!0),this.db.function(t,n)}prepare(t){if(t===this.lastPreparedSql&&this.lastPreparedStmt!==void 0)return this.lastPreparedStmt;let n=this.statementCache.get(t);if(n)return this.statementCache.delete(t),this.statementCache.set(t,n),this.lastPreparedSql=t,this.lastPreparedStmt=n,n;let r=new re(this,t,this.label,this.readBigInts);if(De(t)){if(this.statementCache.size>=po){let o=this.statementCache.keys().next().value;if(o!==void 0){let i=this.statementCache.get(o);this.statementCache.delete(o),this.lastPreparedSql===o&&(this.lastPreparedSql=void 0,this.lastPreparedStmt=void 0);try{i?.close?.()}catch{}}}this.statementCache.set(t,r),this.lastPreparedSql=t,this.lastPreparedStmt=r}return r}pragma(t,n){return mo.test(t)?this.withoutActivityTracking(()=>this.applyPragma(t,n)):this.applyPragma(t,n)}applyPragma(t,n){let r=`PRAGMA ${t}`,o=De(r),i=this.prepare(r);try{if(n?.simple){let s=i.get();return s?Object.values(s)[0]:void 0}return i.all()}finally{o||i.close?.()}}get isTransaction(){return this.db.isTransaction}async backup(t,n){if(this.db.isTransaction)throw new Error("SQLite backup requires an idle database connection");let r=ve();if(!$t(r))throw new Error("Asynchronous SQLite backup is unavailable in this Node.js runtime");await r.backup(this.db,t,n??{})}close(){if(this.activityListener=null,this.clearStatementCache(!0),jt&&!this.readOnly)try{this.applyPragma("busy_timeout = 0"),this.applyPragma("wal_checkpoint(TRUNCATE)")}catch{}jt&&qt(),this.db.close()}},zt=Me;function fo(e){typeof e!="number"&&e.unref?.()}var oe=class{constructor(t=3e4){this.delayMs=t;this.quietWindowMs=t}delayMs;timer=null;lastActivityAt=0;scheduledFireAt=0;quietWindowMs;getDb=null;clear(){this.getDb=null,this.scheduledFireAt=0,this.timer!==null&&(clearTimeout(this.timer),this.timer=null)}noteActivity(t){this.timer===null&&this.schedule(t)}schedule(t,n=this.delayMs){let r=Date.now();this.getDb=t,this.lastActivityAt=r;let o=Math.max(0,n),i=this.timer===null||o<=0||this.quietWindowMs<=0&&o>0||r+o<this.scheduledFireAt;this.quietWindowMs=o,i&&(this.timer!==null&&(clearTimeout(this.timer),this.timer=null),this.arm(o,r))}arm(t,n=Date.now()){this.scheduledFireAt=n+t,this.timer=setTimeout(()=>{this.timer=null,this.scheduledFireAt=0;let r=this.getDb;if(!r)return;let o=r();if(!o){this.getDb=null;return}let i=Date.now(),s=Math.max(this.lastActivityAt,o.lastActivityAt??0),a=this.quietWindowMs-(i-s);if(a>0){this.arm(Math.min(a,this.quietWindowMs),i);return}if(this.getDb=null,!o.isTransaction)try{o.pragma("shrink_memory")}catch{}},t),fo(this.timer)}};var He=require("node:v8"),R=require("node:worker_threads");var P=require("node:fs"),_o=256*1024;function Jt(e,t){((0,P.statSync)(e,{throwIfNoEntry:!1})?.size??0)>_o&&(0,P.renameSync)(e,`${e}.1`),(0,P.appendFileSync)(e,`${JSON.stringify(t)}
`)}var ho=Object.getOwnPropertyDescriptor(Map.prototype,"size")?.get,So=Object.getOwnPropertyDescriptor(Set.prototype,"size")?.get,Eo=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,"byteLength")?.get,Ao=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),"byteLength")?.get,Ro=Object.getOwnPropertyDescriptor(DataView.prototype,"byteLength")?.get,ko=Map.prototype.entries,To=Set.prototype.values;function Xt(e){let t=0,n=0,r=0,o=0,i=0,s=!1,a=new Set,l=[[e,1]],d=(c,u)=>l.length>=2048||++i>16384?(s=!0,!1):(l.push([c,u]),!0);for(;l.length>0;){if(o>=2048){s=!0;break}o+=1;let[c,u]=l.pop();if(r=Math.max(r,u),typeof c=="string"){n+=c.length;continue}if(c===null||typeof c!="object"){n+=8;continue}if(a.has(c))continue;if(a.add(c),c instanceof ArrayBuffer){n+=Number(Eo?.call(c)??0);continue}if(ArrayBuffer.isView(c)){n+=Number((c instanceof DataView?Ro:Ao)?.call(c)??0);continue}if(c instanceof Map){t+=Number(ho?.call(c)??0);for(let[g,f]of ko.call(c))if(!d(g,u+1)||!d(f,u+1))break;continue}if(c instanceof Set){t+=Number(So?.call(c)??0);for(let g of To.call(c))if(!d(g,u+1))break;continue}if(Array.isArray(c)){t+=c.length,s||=c.length>2048;for(let g=0;g<Math.min(c.length,2048);g+=1){let f=Object.getOwnPropertyDescriptor(c,g);if(f&&"value"in f&&!d(f.value,u+1))break}continue}let p=Object.keys(c);p.length>64&&(t+=p.length,s||=p.length>2048);for(let g of p){let f=Object.getOwnPropertyDescriptor(c,g);if(f&&"value"in f&&(n+=g.length,!d(f.value,u+1)))break}}return{kind:wo(e),items:t,bytes:n,depth:r,truncated:s}}function Yt(e){return e.bytes>=16777216||e.items>=5e4||e.depth>=100||e.truncated&&(e.bytes>=4194304||e.items>=1e4)}function wo(e){if(e===null||typeof e!="object")return typeof e;for(let t of["type","kind","command","op"]){let n=Object.getOwnPropertyDescriptor(e,t)?.value;if(typeof n=="string")return n.slice(0,64)}return"object"}var bo="orca.worker-send-ledger.v1",yo="orca.worker-large-send-log.v1";var Oo=48,Fe=192,j=40,Io=0,Co=4,Qt=8,No=16,xo=24,Lo=32,Vt=40,Do=48,vo=56,en=64,tn=en+j,nn=tn+j,Zt=nn+j,rn=process.versions.bun!==void 0;function Wo(){let e=(0,R.getEnvironmentData)(bo);return e instanceof SharedArrayBuffer?e:void 0}function Mo(e){return(e*Fe+Io)/4}function Pe(e,t,n){for(let r=0;r<j;r+=1){let o=r<j-1&&r<n.length?n.charCodeAt(r):0;e.setUint8(t+r,o>126||o<32&&o!==0?63:o)}}function Fo(e,t){let n=new Int32Array(e);for(let r=0;r<Oo;r+=1)if(Atomics.compareExchange(n,Mo(r),0,t)===0)return r}function on(e){let t=R.parentPort,n=Wo();if(R.isMainThread||!t||!n)return;let r=Fo(n,R.threadId);if(r===void 0)return;let o=new DataView(n,r*Fe,Fe),i=Po(e);Pe(o,en,i);let s=(0,R.getEnvironmentData)(yo),a=t.postMessage;Object.defineProperty(t,"postMessage",{configurable:!0,writable:!0,value:(...l)=>{try{let d=Xt(l[0]);Ho(o,d),typeof s=="string"&&Yt(d)&&Uo(s,i,d)}catch{}a.call(t,...l)}})}function Po(e){return typeof R.threadName=="string"&&R.threadName.startsWith("orca")?R.threadName:e}function Ho(e,t){e.setFloat64(Qt,e.getFloat64(Qt,!0)+1,!0),e.setFloat64(No,Date.now(),!0),e.setFloat64(xo,t.bytes,!0),e.setFloat64(Zt,e.getFloat64(Zt,!0)+t.bytes,!0),e.setFloat64(Lo,t.items,!0),e.setInt32(Co,t.depth,!0),e.setInt32(vo,t.truncated?1:0,!0),Pe(e,tn,t.kind),t.bytes>e.getFloat64(Vt,!0)&&(e.setFloat64(Vt,t.bytes,!0),Pe(e,nn,t.kind)),rn||e.setFloat64(Do,(0,He.getHeapStatistics)().used_heap_size,!0)}function Uo(e,t,n){Jt(e,{at:new Date().toISOString(),pid:process.pid,role:t,threadId:R.threadId,...n,heapUsedMB:rn?0:Math.round((0,He.getHeapStatistics)().used_heap_size/2**20)})}var Bo=`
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
   ORDER BY u.dispatch_id, u.message_id`;function sn(e,{peer:t,cursor:n,limit:r}){let o=e.db.prepare(`WITH page AS (
        SELECT dispatch_id, message_id FROM unread_worker_report_dispatches
         WHERE (dispatch_id, message_id) > (?, ?)
         ORDER BY dispatch_id, message_id LIMIT ?
      ) ${Bo}`).all(n?.dispatchId??"",n?.messageId??"",r,t),i=[];for(let l of o)l.sequence!==null&&i.push({dispatchId:String(l.dispatch_id),messageId:String(l.message_id),conversationId:String(l.conversation_id),homeRunId:String(l.home_run_id),peerRunId:String(l.run_id),sequence:Number(l.sequence)});let s=o.at(-1),a=s&&o.length===r?{dispatchId:String(s.dispatch_id),messageId:String(s.message_id)}:void 0;return{reports:i,next:a}}function an(e,{pin:t,reports:n}){let r=e.db.prepare(`SELECT 1 FROM messages m
       JOIN message_dispatch_provenance p ON unlikely(p.message_id = m.id)
       JOIN remote_dispatches d ON unlikely(d.dispatch_id = p.dispatch_id)
       JOIN remote_run_links l ON unlikely(l.conversation_id = d.conversation_id)
      WHERE unlikely(m.id = ?) AND +p.dispatch_id = ?
        AND d.conversation_id = ? AND d.run_id = ?
        AND d.environment_id = ? AND m.run_id = d.run_id AND m.to_handle = 'run:' || d.run_id
        AND m.read = 1 AND m.type = 'worker_done' AND m.delivery_contract <> 'audit_only'
        AND l.run_id = d.run_id AND l.environment_id = d.environment_id AND l.state = 'open'
        AND l.peer_run_id = ? AND l.last_imported_sequence >= ?
        AND l.peer_fingerprint = ? AND l.home_fingerprint = ?`);return n.filter(o=>r.get(o.messageId,o.dispatchId,o.conversationId,o.homeRunId,t.environment_id,o.peerRunId,o.sequence,t.peer_fingerprint,t.home_fingerprint))}function F(e,t){if(t<=0)return"";if(e.length<=t)return e;let n=dn(e.charCodeAt(t-1))?t-1:t;return e.slice(0,n)}function dn(e){return e>=55296&&e<=56319}var qo=280,ie=50;function cn(e){let t=e;try{let r=JSON.parse(e);if(r&&typeof r=="object"){let o="subject"in r?r.subject:null,i="body"in r?r.body:null;t=typeof i=="string"&&i.trim()?i:typeof o=="string"?o:""}}catch{}return F(t.trim(),qo)||null}function jo(e){return e==null||e==="unsupervised"}function Ue(e){let{attemptOutcome:t,workerState:n,dispatchStatus:r}=e;return n==="stopped"&&t!=="succeeded"&&t!=="failed"?"stopped":t&&t!=="outcome_unknown"?t:n==="succeeded"?"succeeded":n==="failed"||r==="failed"||r==="circuit_broken"?"failed":r==="completed"&&jo(n)?"succeeded":r==="pending"||r==="dispatched"?"in_progress":t??"in_progress"}function Ko(e){let t=new Map;for(let n of e){let r=t.get(n.facet);(!r||r.sequence<n.sequence)&&t.set(n.facet,n)}return t}function Go(e){return e.authorityClock==="execution"?e.executionReceivedAt??null:e.homeReceivedAt}function zo(e,t,n){if(!e)return{status:"never"};let r=Go(e),o=e.authorityClock==="execution"?t.execution:t.home;if(r===null||o===void 0)return{status:"unverifiable",clock:e.authorityClock};if(r-o>5e3)return{status:"future",clock:e.authorityClock,observedAt:r};let i=Math.max(0,o-r);return{status:i<=n?"fresh":"stale",clock:e.authorityClock,observedAt:r,ageMs:i}}function Jo(e,t,n){let r=zo(e,t,n);if(!e)return{status:"unverifiable",reason:"never observed",freshness:r};let o=e.payload;return o.status==="exited"?{status:"exited",freshness:r}:o.status==="unverifiable"?{...o,freshness:r}:r.status!=="fresh"?{status:"unverifiable",reason:`live observation is ${r.status}`,freshness:r}:{...o,freshness:r}}function Xo(e){return e.processTurn?.turn==="finished"||e.processTurn?.process==="stopped"||e.liveness.status==="exited"?{outcome:"finished_unverified",source:"observation",reason:"execution finished without an accepted worker report"}:e.liveness.status==="live"?{outcome:"in_progress",source:"observation",reason:null}:{outcome:"outcome_unknown",source:"none",reason:"execution outcome is unverified"}}function Yo(e){return e?.status==="accepted"?e.outcome:null}function ln(e){let t=Ko(e.facts),n=t.get("process_turn")?.payload,r=t.get("artifact_git")?.payload,o=t.get("worker_report")?.payload,i=t.get("coordinator_ack")?.payload,s=Jo(t.get("liveness"),e.authorityNow,e.freshAfterMs??6e4),a=Yo(o??null),l=t.get("outcome")?.payload,d=Xo({processTurn:n??null,liveness:s}),c=a??l?.outcome??d.outcome,u=a?"worker_report":l?"additive_fact":d.source,p=a?null:l?.reason??d.reason,g=e.activeSibling??!1;return{dispatchId:e.dispatchId,taskId:e.taskId,outcome:c,taskOutcome:g&&c!=="in_progress"?"outcome_unknown":c,outcomeSource:u,outcomeReason:p,activeSibling:g,processTurn:n??null,artifactGit:r??null,workerReport:o??null,coordinatorAcknowledgment:i??null,liveness:s}}var I=class extends Error{code;data;constructor(t,n,r){super(n),this.name="OrchestrationError",this.code=t,this.data=r}};var Qo=["id","objective","home_database","coordinator_handle","coordinator_pane_key","coordinator_orca_session_id","coordinator_orca_session_id_generation","consumer_generation","legacy","created_at","updated_at"],Be=["id","run_id","parent_id","created_by_terminal_handle","created_by_pane_key","created_by_process_incarnation","created_by_run_generation","task_title","display_name","spec","status","deps","result","created_at","completed_at"],$e=["id","run_id","task_id","contract_version","launch_token_hash","assignee_handle","assignee_pane_key","assignee_orca_session_id","capability_hash","process_incarnation","capability_revoked_at","retry_of_dispatch_id","creator_dispatch_id","creator_handle","creator_pane_key","creator_orca_session_id","host_scope","status","failure_count","last_failure","termination_reason","depth","consumer_generation","dispatched_at","completed_at","created_at","last_heartbeat_at","progress_note","progress_updated_at","follow_up_of_dispatch_id","follow_up_mail_at","creator_turn_source","creator_answer_delivery_id","origin_ref","for_message_id","chat_lineage","handoff_message_id","brief_fetched_at","brief_context","acts_for","starter_person"],qe=["dispatch_id","runtime_epoch","state","stage","worktree_id","agent_terminal_handle","setup_state","effects","residual_resources","start_options","last_error","created_at","updated_at"],K=["id","origin_dispatch_id","owner_dispatch_id","prior_owner_dispatch_ids","worktree_id","terminal_handle","pane_key","process_incarnation","endpoint_id","endpoint_incarnation","host_scope","ownership_state","release_state","retained_reason","release_requested_at","release_completed_at","release_error","recovery_attempt_count","last_recovery_at","archive_source","archive_status","auto_release_at","auto_release_dispatch_id","created_at","updated_at","resume_session"],Vo=["id","dispatch_id","task_id","sequence","authority_id","authority_clock","facet","payload","source_observed_at","execution_received_at","home_received_at","created_at"],Zo=["home_run_id","dispatch_id","task_id","home_peer_fingerprint","protocol_version","runtime_epoch","capability_hash","pane_key","process_incarnation","state","stage","worktree_id","terminal_handle","setup_state","effects","residual_resources","to_worker_imported_sequence","depth","consumer_generation","last_error","created_at","updated_at"];function T(e,t){return e.map(n=>t?`${t}.${n}`:n).join(", ")}var va=T(Qo),je=T($e),un=T(qe),C=T(K),Ke=T(Vo),Wa=T(Zo);function G(){return e=>T(e)}var pn=G()(["id","run_id","delivery_contract","from_handle","to_handle","subject","body","type","priority","thread_id","payload","read","sequence","created_at","delivered_at","sender_pane_key","answer_sender_snapshot","reply_to","whole_offer_operation_id","pointer_enter_pending","pointer_pty_id","pointer_process_incarnation"]),Ma=G()(["id","run_id","mailbox_handle","consumer_generation","message_ids","status","created_at","acknowledged_at"]),Fa=G()(["caller_fingerprint","request_id","method","payload_hash","state","receipt","created_at","updated_at"]),Pa=G()(["source_run_id","adopted_run_id","scheduler_state_lost","adopted_at"]),Ge=G()(["dispatch_id","environment_id","environment_name","peer_fingerprint","remote_runtime_epoch","protocol_version","remote_worktree_id","remote_terminal_handle","to_home_imported_sequence","to_home_acknowledged_sequence","home_auto_release_at","home_auto_release_state","created_at","updated_at"]);function mn(e){return{id:e.id,dispatchId:e.dispatch_id,taskId:e.task_id,sequence:e.sequence,authorityId:e.authority_id,authorityClock:e.authority_clock,facet:e.facet,payload:JSON.parse(e.payload),sourceObservedAt:e.source_observed_at,executionReceivedAt:e.execution_received_at,homeReceivedAt:e.home_received_at,createdAt:e.created_at}}function gn(e,t){return`SELECT 1 FROM dispatch_contexts active
     JOIN worker_dispatches sibling ON sibling.dispatch_id = active.id
     WHERE active.task_id = ${e} AND active.id != ${t}
       AND active.status IN ('pending', 'dispatched')
       AND sibling.state NOT IN ('failed', 'succeeded', 'stopped', 'abandoned')`}var ei=`(w.state = 'failed'
                AND w.stage IN ('worktree_create', 'released')
                AND w.agent_terminal_handle IS NULL AND d.assignee_handle IS NULL
                AND r.id IS NULL AND w.residual_resources = '[]'
                AND NOT EXISTS (SELECT 1 FROM federated_dispatches f WHERE f.dispatch_id = d.id))`;function H(e,t){let n=[...new Set(t)];if(n.length===0)return new Map;let r=JSON.stringify(n),o=e.db.prepare(`SELECT d.id AS dispatch_id, d.task_id, d.status AS dispatch_status,
              d.termination_reason, w.state AS worker_state, w.stage AS worker_stage,
              ${ei} AS never_attached,
              t.parent_id AS parent_task_id,
              r.id AS resource_id, r.host_scope, r.release_state,
              (
                SELECT q.rowid FROM question_threads q
                 WHERE q.dispatch_id = d.id AND q.status = 'pending'
                 ORDER BY q.rowid DESC LIMIT 1
              ) AS pending_input,
              (
                SELECT g.rowid FROM decision_gates g
                 WHERE g.task_id = d.task_id AND g.status = 'pending'
                 ORDER BY g.rowid DESC LIMIT 1
              ) AS pending_approval,
              EXISTS (
                SELECT 1 FROM messages m
                 WHERE m.run_id = d.run_id AND m.to_handle = 'dispatch:' || d.id
                   AND m.read = 0 AND m.delivery_contract = 'current_delivery'
              ) AS pending_guidance,
              EXISTS (${gn("d.task_id","d.id")}) AS active_sibling
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN tasks t ON t.id = d.task_id AND t.run_id = d.run_id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        WHERE d.id IN (SELECT value FROM json_each(?))`).all(r),i=e.db.prepare(`SELECT ${Ke} FROM attempt_observation_facts
        WHERE rowid IN (
          SELECT (SELECT rowid FROM attempt_observation_facts
            WHERE dispatch_id = requested.value AND facet = facets.value
            ORDER BY sequence DESC LIMIT 1)
          FROM json_each(?) requested, json_each('["process_turn","artifact_git","worker_report","coordinator_ack","liveness","outcome"]') facets
        )
        ORDER BY dispatch_id, sequence, rowid`).all(r),s=new Map;for(let a of i){let l=s.get(a.dispatch_id)??[];l.push(mn(a)),s.set(a.dispatch_id,l)}return new Map(o.map(a=>{let l=new Map;for(let d of s.get(a.dispatch_id)??[]){let c=l.get(d.facet);(!c||c.sequence<d.sequence)&&l.set(d.facet,d)}return[a.dispatch_id,{row:a,observations:[...l.values()]}]}))}function ze(e,t){let{row:n,observations:r}=e;return{outcome:ln({dispatchId:n.dispatch_id,taskId:n.task_id,facts:r,activeSibling:n.active_sibling===1,authorityNow:{home:t}}).taskOutcome,pendingInput:n.pending_input!==null,...n.pending_input!==null&&{pendingInputSequence:n.pending_input},pendingGuidance:n.pending_guidance===1,pendingApproval:n.pending_approval!==null,...n.pending_approval!==null&&{pendingApprovalSequence:n.pending_approval},terminationReason:n.termination_reason,isRoot:n.parent_task_id===null,workerState:n.worker_state,workerStage:n.worker_stage,dispatchStatus:n.dispatch_status,neverAttached:n.never_attached===1,...n.resource_id===null?{}:{hostScope:n.host_scope,releaseState:n.release_state}}}function fn(e,t){return new Map([...e].map(([n,r])=>[n,ze(r,t)]))}var ti=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/;function z(e){return!e||!ti.test(e)?e:`${e.replace(" ","T")}Z`}function _n(e){return{...e,created_at:z(e.created_at)??e.created_at,delivered_at:z(e.delivered_at)}}var J=["succeeded","failed","stopped","abandoned"],Je=new Set(J),Xe=new Set(["completed","failed","circuit_broken"]),Ye=["succeeded","failed"];function hn(e){let{resource:t}=e;return t?t.release_state==="released"?"released":t.release_state==="unknown"?"release_unknown":t.release_state==="requested"||t.release_state==="releasing"?"release_pending":t.ownership_state!=="owned"||t.release_state==="retained"?"retained":e.workerState!=="unsupervised"&&Ye.includes(e.workerState)?"reclaimable":e.workerState!=="unsupervised"&&J.includes(e.workerState)?"retained":"active":e.agentTerminalHandle?"retained":null}var Qe="release_state = 'retained' AND retained_reason = 'user_kept'";var Sn="auto_release_at IS NOT NULL AND auto_release_dispatch_id = owner_dispatch_id AND ownership_state = 'owned' AND release_state = 'not_requested'";function ni(e){let t="COALESCE(w.created_at, d.created_at)",n=[],r=[];return e.runId&&(n.push("d.run_id = ?"),r.push(e.runId)),e.snapshot&&("databaseId"in e.snapshot?(n.push("d.rowid <= ?"),r.push(e.snapshot.databaseId)):(n.push(`(${t} < ? OR (${t} = ? AND d.id <= ?))`),r.push(e.snapshot.createdAt,e.snapshot.createdAt,e.snapshot.dispatchId))),{where:n,values:r}}var Ve=`(SELECT f.id FROM dispatch_contexts f
   WHERE r.id IS NULL AND f.follow_up_of_dispatch_id = d.id
     AND f.process_incarnation = d.process_incarnation AND f.host_scope IS d.host_scope)`,X=`${Ve} IS NOT NULL`,ri=`CASE
  WHEN r.id IS NULL THEN
    CASE
      WHEN NULLIF(COALESCE(w.agent_terminal_handle, d.assignee_handle), '') IS NOT NULL
        AND NOT (${X})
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
END`,oi={released:"r.release_state = 'released'",release_unknown:"r.release_state = 'unknown'",release_pending:"r.release_state IN ('requested', 'releasing')",reclaimable:"r.release_state = 'not_requested' AND r.ownership_state = 'owned' AND w.state IN ('succeeded', 'failed')",active:"r.release_state = 'not_requested' AND r.ownership_state = 'owned' AND COALESCE(w.state, 'unsupervised') NOT IN ('succeeded', 'failed', 'stopped', 'abandoned')"},ii=`(
  (r.id IS NULL AND NULLIF(COALESCE(w.agent_terminal_handle, d.assignee_handle), '') IS NOT NULL AND NOT (${X}))
  OR (
    r.id IS NOT NULL
    AND r.release_state NOT IN ('released', 'unknown', 'requested', 'releasing')
    AND (
      r.ownership_state <> 'owned'
      OR r.release_state = 'retained'
      OR w.state IN ('stopped', 'abandoned')
    )
  )
)`;function En(e,t,n,r,o){let i=o===void 0?"":" LIMIT ?",s=o===void 0?n:[...n,o];if(r!=="retained"){let d=[oi[r],...t];return e.db.prepare(`SELECT d.rowid AS database_id
           FROM worker_terminal_resources r
           JOIN dispatch_contexts d ON d.id = r.owner_dispatch_id
           LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
          WHERE ${d.join(" AND ")}
          ORDER BY d.rowid DESC${i}`).all(...s).map(u=>u.database_id)}let a=[ii,...t];return e.db.prepare(`SELECT d.rowid AS database_id
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        WHERE ${a.join(" AND ")}
        ORDER BY d.rowid DESC${i}`).all(...s).map(d=>d.database_id)}function ae(e,t={}){let{where:n,values:r}=ni(t),o=e.db.prepare(`SELECT ${ri} AS terminal_state, COUNT(*) AS row_count
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        ${n.length>0?`WHERE ${n.join(" AND ")}`:""}
        GROUP BY terminal_state`).all(...r),i={},s=0;for(let a of o)s+=a.row_count,a.terminal_state&&(i[a.terminal_state]=a.row_count);return{total:t.terminalState?i[t.terminalState]??0:s,counts:i}}function An(e,t){if(t.length===0)return new Map;let n=e.db.prepare(`SELECT p.dispatch_id, p.resource_id FROM worker_terminal_resource_prior_owners p
         JOIN worker_terminal_resources r ON r.id = p.resource_id
        WHERE p.dispatch_id IN (SELECT value FROM json_each(?))
        ORDER BY r.updated_at ASC`).all(JSON.stringify(t)),r=[...new Set(n.map(a=>a.resource_id))];if(r.length===0)return new Map;let o=e.db.prepare(`SELECT ${C} FROM worker_terminal_resources
        WHERE id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(r)),i=new Map(o.map(a=>[a.id,a])),s=new Map;for(let a of n){let l=i.get(a.resource_id);l&&s.set(a.dispatch_id,l)}return s}function Rn(e,t){if(t.length===0)return new Map;let n=e.db.prepare(`SELECT ${C} FROM worker_terminal_resources
         WHERE owner_dispatch_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(t));return new Map(n.map(r=>[r.owner_dispatch_id,r]))}function de(e,t){let n=e.db.prepare(`SELECT MAX(d.rowid) AS database_id
         FROM dispatch_contexts d
        ${t?"WHERE d.run_id = ?":""}`).get(...t?[t]:[]);return n.database_id===null?null:{databaseId:n.database_id}}function Ze(e,t){let n=e.db.prepare(`SELECT d.id AS dispatch_id, d.rowid AS database_id,
              COALESCE(w.created_at, d.created_at) AS created_at
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
        WHERE d.id = ?`).get(t);return n?{createdAt:n.created_at,dispatchId:n.dispatch_id,databaseId:n.database_id}:null}var si=`CREATE TABLE IF NOT EXISTS worker_terminal_release_attempts (
  resource_id TEXT PRIMARY KEY,
  attempt     INTEGER NOT NULL
)`,kn="trg_worker_terminal_release_attempts_delete",ai=`CREATE TRIGGER ${kn}
AFTER DELETE ON worker_terminal_resources
BEGIN
  DELETE FROM worker_terminal_release_attempts WHERE resource_id = OLD.id;
END`,ed=`
${si};
DROP TRIGGER IF EXISTS ${kn};
${ai};
DELETE FROM worker_terminal_release_attempts
 WHERE resource_id NOT IN (SELECT id FROM worker_terminal_resources);
`;var Tn=2*6e4;function wn(e){try{let t=JSON.parse(e);return Array.isArray(t)&&t.every(n=>typeof n=="string")?t:null}catch{return null}}var bn=Ye.map(e=>`'${e}'`).join(", "),ui=`(
  EXISTS (
    SELECT 1 FROM worker_dispatches w
     WHERE w.dispatch_id = worker_terminal_resources.owner_dispatch_id
       AND w.state IN (${bn})
  )
  OR EXISTS (
    SELECT 1 FROM remote_dispatch_attachments a
     WHERE a.dispatch_id = worker_terminal_resources.owner_dispatch_id
       AND a.state IN (${bn})
  )
)`;var Td=`SELECT MIN(at) AS at FROM (
  SELECT MIN(auto_release_at) AS at FROM worker_terminal_resources INDEXED BY idx_worker_terminal_resources_auto_release
   WHERE ${Sn}
  UNION ALL
  SELECT MIN(home_auto_release_at) FROM federated_dispatches
   WHERE home_auto_release_state = 'armed' AND home_auto_release_at IS NOT NULL
)`;var vd=`ownership_state = 'owned' AND ${Qe}`;var On=["pairing-code","environment"],Hd=["help","json",...On];var pi=/"(?:[^"\\]|\\\\|\\"(?!\s*(?:&&|;))|\\(?!["\\]))*\\?"/.source,mi=/(?:[^\s;&|\\"']|"[^"]*"|'[^']*'|\\\S|\\ (?![\s;&|]))+(?:\\(?=\s|(?:;|&&)\s))?/.source,Bd=new RegExp(`^\\s*cd[ \\t]+(?:('[^']*')|(${pi})|${mi})\\s*(?:&&|;|\\n)\\s*`);var Vd=new TextDecoder("utf-8",{ignoreBOM:!0});var fi="*** End Patch",Rc=`
${fi}`,_i=/^\*\*\* (Add|Update|Delete) File: (.+)$/,kc=new RegExp(_i.source,"m");function In(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}var Ai='"${ORCA_CLI_COMMAND:-orca}"',Cn=String.raw`/(?:[\w./:=@,+-]*/)?orca(?:-dev|-ide)?`,ol=new RegExp(`^${Cn}$`);var Ri=String.raw`(?:^|[;&|(\n])(?:[ \t]*(?:(?:if|then|elif|else|do|while|until|!|\{)(?=[ \t])|[A-Za-z_]\w*=(?:[^\s;&|()'"\\]|\\.|'[^']*'|"(?:\\[\s\S]|[^"\\])*")*(?=[ \t])|timeout[ \t]+[^\s;&|()'"]+(?=[ \t])))*[ \t]*`,ki=String.raw`(?=[\s;&|()<>]|\\\r?\n|$)`;function Nn(e){return new RegExp(String.raw`(${Ri})(?:${e})${ki}|'[^']*(?:'|$)|"(?:\\[\s\S]|[^"\\])*(?:"|$)|\\[\s\S]`,"g")}var xn=In(Ai),il=Nn(xn),sl=Nn(`${xn}|${Cn}`);var Ln=String.raw`(?:\\(?:\r\n|[\s\S])|'[^']*(?:'|$)|"(?:\\[\s\S]|[^"\\])*(?:"|\\?$)|[^\s;&|<>'"\\])+`,fl=new RegExp(String.raw`\\\r?\n|(?:\d+|&)?(?:<<<|<<-?|<>|>>|>\||[<>])&?[ \t]*(?:${Ln})?|(${Ln})|([;&|\n])`,"g");var Ti=["png","jpg","gif","webp","heic","heif","avif","tiff","bmp"],Al=`\\.(?:${Ti.join("|")})`;var et=/(["'`])\/\/wsl(?:\$|\.localhost)?[\\/](?:(?!\1)[^<>\n\r])+\1/.source,tt=/(?<![A-Za-z0-9._/-])\/\/wsl(?:\$|\.localhost)?[\\/](?:\\ |[^\s"'`<>)])*/.source,Xl=[/(["'`])file:\/\/(?:(?!\1)[^<>\n\r])+\1/gi,/file:\/\/(?:\\ |[^\s"'`<>)])+/gi,/(["'`])(?:\/[A-Za-z0-9._-]+\/|~[\\/])(?:(?!\1)[^<>\n\r])+\1/gi,new RegExp(et,"gi"),/(["'`])[A-Za-z]:[\\/](?:(?!\1)[^<>\n\r])+\1/gi,/(["'`])\\\\[^\\\s"'`<>\n\r)]+\\(?:(?!\1)[^<>\n\r])+\1/gi,new RegExp(tt,"gi"),/(?<![A-Za-z0-9._/-])~[\\/](?:\\ |[^\s"'`<>)])+/g,/(?<![A-Za-z0-9./])\/[A-Za-z0-9._-]+\/(?:\\ |[^\s"'`<>)]*)/g,/(?<![A-Za-z0-9])[A-Za-z]:[\\/](?:\\ |[^\s"'`<>\n\r)]*)/gi,/\\\\[^\\\s"'`<>\n\r)]+\\(?:\\ |[^\s"'`<>\n\r)]*)/gi,/%(?:USERPROFILE|APPDATA|LOCALAPPDATA|HOMEDRIVE|HOMEPATH)%[^\s"'`<>)]*/gi];var wi=String.raw`"[^"\\]*(?:\\[\s\S][^"\\]*)*"|'[^'\\]*(?:\\[\s\S][^'\\]*)*'`,su=new RegExp(String.raw`^[^\S\r\n\u2028\u2029]*([A-Z_][A-Z0-9_]*)[^\S\r\n\u2028\u2029]*=[^\S\r\n\u2028\u2029]*(?:(?:${wi})[^\S\r\n\u2028\u2029]*(?=[\r\n\u2028\u2029]|(?![\s\S]))|\S.*)`,"my");var bi=["success","failure","cancellation","superseded"],du=[...bi,"interruption","unconfirmed"];function nt(e){return e.agentTerminalHandle?e.paneKey?{kind:"pane_and_terminal",paneKey:e.paneKey,terminalHandle:e.agentTerminalHandle}:{kind:"terminal_only",terminalHandle:e.agentTerminalHandle}:{kind:"unidentifiable"}}function N(e){if(!e)return{kind:"absent"};let t;try{t=JSON.parse(e)}catch{return e.startsWith("local:")?{kind:"local",id:"local",scope:null}:{kind:"unreadable"}}if(!t||typeof t!="object")return{kind:"unreadable"};let n=t,r=typeof n.hostId=="string"?n.hostId:null,o=typeof n.targetId=="string"&&n.targetId.length>0?n.targetId:null;if(n.kind==="local")return{kind:"local",id:r??"local",scope:r==="local"?{kind:"local",hostId:"local"}:null};if(n.kind==="wsl"&&r==="local"){let i=typeof n.distro=="string"&&n.distro.length>0?n.distro:null;return{kind:"local",id:"local",scope:i?{kind:"wsl",hostId:"local",distro:i}:null}}return n.kind==="ssh"&&o?{kind:"remote",id:o,targetId:o,scope:{kind:"ssh",targetId:o}}:typeof n.kind=="string"?{kind:"remote",id:o??r??n.kind,targetId:o,scope:null}:{kind:"unreadable"}}var yi=1800*1e3,Mu=10080*60*1e3;var rt=new Set(["succeeded","failed","stopped","abandoned"]);var Y=100;var Ci=[...rt].map(e=>`'${e}'`).join(", "),Dn=`d.id AS dispatch_id, d.rowid AS database_id,
    CASE WHEN ${X} THEN NULL
      ELSE COALESCE(w.agent_terminal_handle, d.assignee_handle) END AS agent_terminal_handle,
    CASE WHEN ${X} THEN NULL
      ELSE COALESCE(r.pane_key, d.assignee_pane_key) END AS pane_key,
    (d.status IN ('pending', 'dispatched')
      OR EXISTS (SELECT 1 FROM attempt_observation_facts f
                  WHERE f.dispatch_id = d.id AND f.facet = 'liveness')) AS may_run,
    ((COALESCE(w.state, 'unsupervised') NOT IN (${Ci})
       AND w.stage IS NOT 'released' AND r.release_state IS NOT 'released'
       AND NOT (d.status = 'completed' AND w.dispatch_id IS NULL AND r.id IS NULL))
     OR (r.ownership_state = 'owned' AND r.release_state IS NOT 'released'
         AND r.release_state IS NOT 'retained')) AS may_owe_action`,vn=`LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
    LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id`,Ni=`WITH seed(id) AS (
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
  SELECT ${Dn}
    FROM seed CROSS JOIN dispatch_contexts d ON d.id = seed.id AND d.run_id = ?1
    ${vn}`,xi=`WITH ranked AS (
    SELECT rowid AS database_id, ROW_NUMBER() OVER (ORDER BY rowid DESC) - 1 AS position
      FROM dispatch_contexts WHERE run_id = ?2 AND rowid >= ?3)
  SELECT database_id, position FROM ranked
   WHERE database_id IN (SELECT value FROM json_each(?1))`,Li=`SELECT rowid AS database_id FROM dispatch_contexts
  WHERE run_id = ? AND rowid >= ? ORDER BY rowid ASC LIMIT 1 OFFSET ?`,Di=`SELECT rowid AS database_id FROM dispatch_contexts
  WHERE run_id = ? AND rowid <= ? ORDER BY rowid DESC LIMIT 1 OFFSET ?`,vi=`WITH seed(id) AS (
    SELECT id FROM dispatch_contexts
     WHERE assignee_handle IN (SELECT value FROM json_each(?1)) AND rowid BETWEEN ?4 AND ?5
    UNION SELECT dispatch_id FROM worker_dispatches
     WHERE agent_terminal_handle IN (SELECT value FROM json_each(?1))
    UNION SELECT owner_dispatch_id FROM worker_terminal_resources
     WHERE pane_key IN (SELECT value FROM json_each(?2))
    UNION SELECT id FROM dispatch_contexts
     WHERE assignee_pane_key IN (SELECT value FROM json_each(?2)) AND rowid BETWEEN ?4 AND ?5)
  SELECT ${Dn}
    FROM seed CROSS JOIN dispatch_contexts d
      ON d.id = seed.id AND d.run_id = ?3 AND d.rowid BETWEEN ?4 AND ?5
    ${vn}`;function ce(e){let t=nt({agentTerminalHandle:e.agent_terminal_handle,paneKey:e.pane_key});if(t.kind==="unidentifiable")return[];let n=`handle:${t.terminalHandle}`;return t.kind==="pane_and_terminal"?[n,`pane:${t.paneKey}`]:[n]}var ot=e=>e.may_run===1||e.may_owe_action===1;function it(e,t){let n=e.db.prepare(Ni).all(t),r=[...new Map(n.map(d=>[d.dispatch_id,d])).values()];if(!r.some(d=>d.may_run===1))return[];let o=r.filter(ot),i=e.db.prepare(xi).all(JSON.stringify(o.map(d=>d.database_id)),t,o.reduce((d,c)=>Math.min(d,c.database_id),1/0)),s=new Map(i.map(d=>[d.database_id,d.position])),a=new Map;for(let d of o){let c=s.get(d.database_id)??0,u=Math.floor(c/Y),p=a.get(u)??{anchor:d,position:c,rows:[]};p.rows.push(d),a.set(u,p)}let l=[...a.entries()].map(([d,{anchor:c,position:u,rows:p}])=>{let g=new Set(p.flatMap(ce));if(g.size===0)return p;let f=(E,y,we)=>e.db.prepare(E).get(t,y,we)?.database_id,h=f(Li,c.database_id,u-d*Y),m=h===void 0?void 0:f(Di,h,Y-1),_=E=>JSON.stringify([...g].flatMap(y=>y.startsWith(E)?[y.slice(E.length)]:[])),S=e.db.prepare(vi).all(_("handle:"),_("pane:"),t,m??0,h??c.database_id),A=new Set(p.map(E=>E.dispatch_id));return Mi([...p,...S.filter(E=>!A.has(E.dispatch_id))])});return Wi(l)}function Wi(e){let t=[];for(let n of e){let r=new Set(n.flatMap(ce)),o=t.find(i=>i.rows.length+n.length<=Y&&![...r].some(s=>i.keys.has(s)));o?(o.rows.push(...n),r.forEach(i=>o.keys.add(i))):t.push({rows:n,keys:r})}return t.map(n=>n.rows.map(r=>r.dispatch_id))}function Mi(e){let t=e.filter(ot),n=new Set(t.flatMap(ce));for(let r of e){let o=ot(r)?[]:ce(r).filter(i=>n.has(i));o.length>0&&(o.forEach(i=>n.delete(i)),t.push(r))}return t}var st="The worker inventory changed destructively while paging. Restart without --cursor.";function Fi(e,t,n){let r=["id = ?"],o=[t.dispatchId];n&&(r.push("run_id = ?"),o.push(n)),t.databaseId!==void 0&&(r.push("rowid = ?"),o.push(t.databaseId));let i=e.db.prepare(`SELECT rowid AS rowid FROM dispatch_contexts WHERE ${r.join(" AND ")}`).get(...o);if(typeof i?.rowid!="number")throw new I("worker_list_cursor_expired",st);return i.rowid}function w(e,t={}){let n="COALESCE(w.created_at, d.created_at)",r=[],o=[];if(t.runId&&(r.push("d.run_id = ?"),o.push(t.runId)),t.dispatchIds){if(t.dispatchIds.length===0)return[];r.push("d.id IN (SELECT value FROM json_each(?))"),o.push(JSON.stringify(t.dispatchIds))}t.snapshot&&("databaseId"in t.snapshot?(r.push("d.rowid <= ?"),o.push(t.snapshot.databaseId)):(r.push(`(${n} < ? OR (${n} = ? AND d.id <= ?))`),o.push(t.snapshot.createdAt,t.snapshot.createdAt,t.snapshot.dispatchId))),t.after&&(r.push("d.rowid < ?"),o.push(Fi(e,t.after,t.runId)));let i=r,s=o,a=t.limit;if(t.terminalState){let p=En(e,r,o,t.terminalState,a);if(p.length===0)return[];i=["d.rowid IN (SELECT value FROM json_each(?))"],s=[JSON.stringify(p)],a=void 0}let l=a===void 0?"":" LIMIT ?";a!==void 0&&s.push(a);let d=e.db.prepare(`SELECT d.id AS dispatch_id,
              d.rowid AS database_id,
              ${n} AS created_at,
              COALESCE(w.state, 'unsupervised') AS worker_state,
              COALESCE(w.agent_terminal_handle, d.assignee_handle) AS raw_agent_terminal_handle,
              COALESCE(r.pane_key, d.assignee_pane_key) AS raw_pane_key,
              COALESCE(w.worktree_id, r.worktree_id) AS worktree_id,
              w.stage AS worker_stage,
              ${Ve} AS handed_on_to,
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
        ${i.length>0?`WHERE ${i.join(" AND ")}`:""}
        ORDER BY d.rowid DESC${l}`).all(...s),c=Rn(e,d.map(p=>p.dispatch_id)),u=An(e,d.filter(p=>p.handed_on_to).map(p=>p.dispatch_id));return d.map(p=>{let g=c.get(p.dispatch_id)??null,f=p.handed_on_to?null:p.raw_agent_terminal_handle,h=p.handed_on_to?null:p.raw_pane_key;return{dispatchId:p.dispatch_id,taskId:p.task_id,runId:p.run_id,parentTaskId:p.parent_task_id,workerState:p.worker_state,dispatchStatus:p.dispatch_status,workerStage:p.worker_stage,agentTerminalHandle:f,paneKey:h,worktreeId:p.worktree_id,terminalState:hn({workerState:p.worker_state,agentTerminalHandle:f,resource:g}),pendingInput:p.pending_input===1,pendingApproval:p.pending_approval===1,terminationReason:p.termination_reason,resource:g,handedOn:p.handed_on_to?{toDispatchId:p.handed_on_to,resource:u.get(p.dispatch_id)??null}:null,coordinatedFrom:p.coordinated_from,createdAt:p.created_at,databaseId:p.database_id}})}function le(e,t){return t.length===0?[]:e.db.prepare(`SELECT * FROM federated_dispatches
        WHERE dispatch_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify([...t]))}var at="(ownership_state = 'released' OR release_state = 'released')",ue=`ORDER BY ${at}, updated_at DESC, rowid DESC LIMIT 1`,wp=`
    CREATE INDEX IF NOT EXISTS idx_worker_terminal_resources_handle_current
      ON worker_terminal_resources(terminal_handle, ${at} DESC, updated_at);
    CREATE INDEX IF NOT EXISTS idx_worker_terminal_resources_incarnation_current
      ON worker_terminal_resources(process_incarnation, ${at} DESC, updated_at)
      WHERE process_incarnation IS NOT NULL`;var dt="structured:";var Wn=`EXISTS (
  SELECT 1 FROM dispatch_contexts d
  WHERE d.assignee_orca_session_id = s.value
    AND d.process_incarnation = '${dt}' || s.value
)`,Pi=`
  SELECT s.key AS session_index, ${T(K,"r")},
    CASE WHEN r.id IS NULL THEN 1 ELSE ${Wn} END AS recorded_worker
  FROM json_each(?1) AS s
  LEFT JOIN worker_terminal_resources r ON r.rowid = (
    SELECT rowid FROM worker_terminal_resources
    WHERE process_incarnation = '${dt}' || s.value
    ${ue}
  )
  WHERE r.id IS NOT NULL OR ${Wn}`;function pe(e,t){let n=[...new Set(t)];if(n.length===0)return[];let r=e.db.prepare(Pi).all(JSON.stringify(n)),o=n.map(i=>({sessionId:i,resource:null,recordedWorker:!1}));for(let i of r){let s=o[i.session_index];if(s.recordedWorker=i.recorded_worker===1,i.id!==null){let{session_index:a,recorded_worker:l,...d}=i;s.resource=d}}return o}var Hi=/^[A-Za-z0-9_-]{8,128}$/,Mn=e=>typeof e=="string"&&Hi.test(e);var ct="structworker_";function lt(e){return typeof e=="string"&&e.startsWith(ct)}var Ui=["term_",ct];function Fn(e){return Ui.some(t=>e.startsWith(t))}var me="orca_session_id:";function ut(e){return Mn(e)&&!Fn(e)}function Pn(e){let t=`${me}${e}`;if(!Bi(t))throw new Error(`Not an Orca session id: ${e}`);return t}function Q(e){if(!e?.startsWith(me))return null;let t=e.slice(me.length);return ut(t)?t:null}function Bi(e){return Q(e)!==null}var Hn=500,$i=`
  SELECT s.value AS session_id, d.id AS dispatch_id
    FROM json_each(?1) s
    JOIN dispatch_contexts d ON d.rowid IN (
      SELECT rowid FROM dispatch_contexts
       WHERE creator_orca_session_id = s.value
       ORDER BY rowid DESC LIMIT ?2
    )
   WHERE d.creator_turn_source = 'connector'`;function Un(e,t,n){let r={candidates:[],federated:[],chatParties:[]};if(t.length===0)return r;let o=new Map;for(let d of e.db.prepare($i).all(JSON.stringify([...new Set(t)]),ie))typeof d.session_id=="string"&&typeof d.dispatch_id=="string"&&o.set(d.dispatch_id,d.session_id);if(o.size===0)return r;let i=[...o.keys()],s=[];for(let d=0;d<i.length;d+=Hn)s.push(...w(e,{dispatchIds:i.slice(d,d+Hn)}));let a=H(e,s.map(d=>d.dispatchId)),l=s.flatMap(d=>{let c=a.get(d.dispatchId),u=o.get(d.dispatchId);return!c||!u||ji(d,c,n)?[]:[{sessionId:u,row:d,attention:c}]});return{candidates:l,federated:le(e,l.map(d=>d.row.dispatchId)),chatParties:qi(e,l)}}function qi(e,t){return pe(e,t.flatMap(({row:n})=>{let r=n.agentTerminalHandle?Q(n.agentTerminalHandle):null;return r?[r]:[]}))}function ji(e,t,n){if(e.workerState==="stopped"||e.workerState==="abandoned")return!0;let r=Ue({attemptOutcome:ze(t,n).outcome,workerState:e.workerState,dispatchStatus:e.dispatchStatus});return r==="succeeded"||r==="failed"}function Bn(e){let t={};for(let n of e)n.terminalState&&(t[n.terminalState]=(t[n.terminalState]??0)+1);return{total:e.length,counts:t}}function $n(e,t){if(t.mode==="unpaged"){let c=w(e,{runId:t.runId,terminalState:t.terminalState,limit:t.maxSnapshotRows+1});if(c.length>t.maxSnapshotRows)return{kind:"error",code:"worker_list_snapshot_too_large",message:`Legacy worker-list results support at most ${t.maxSnapshotRows} rows; update the client to use pagination.`};let u=t.terminalState?ae(e,{runId:t.runId,terminalState:t.terminalState}):Bn(c);return{kind:"ok",rows:c,inventory:u}}if(t.mode==="v3_snapshot"){let c=w(e,{dispatchIds:t.dispatchIds});return c.length!==t.dispatchIds.length||c.some((u,p)=>u.dispatchId!==t.dispatchIds[p])?{kind:"error",code:"worker_list_cursor_expired",message:st}:{kind:"ok",rows:c}}let n=t.snapshot,r=t.after,o;if(t.legacyCursor){let c=Ze(e,t.legacyCursor);if(!c)return{kind:"error",code:"invalid_argument",message:`Unknown worker-list cursor ${t.legacyCursor}.`};let u=de(e,t.runId);if(!u)return{kind:"empty"};n=u,r=c,o=c}else if(!n){let c=de(e,t.runId);if(!c)return{kind:"empty"};n=c}let i=!t.hasCursor&&t.terminalState?t.maxSnapshotRows+1:t.limit+1,s;try{s=w(e,{runId:t.runId,terminalState:t.terminalState,snapshot:n,after:r,limit:i})}catch(c){if(c instanceof I)return{kind:"error",code:c.code,message:c.message};throw c}let a=!t.hasCursor&&!!t.terminalState&&"databaseId"in n;if(a&&s.length>t.maxSnapshotRows)return{kind:"error",code:"worker_list_snapshot_too_large",message:`Filtered worker-list snapshots support at most ${t.maxSnapshotRows} rows.`};let l=a&&s.length>t.limit,d;return t.needsInventory&&!l&&(d=!t.hasCursor&&!t.terminalState&&s.length<=t.limit?Bn(s):ae(e,{runId:t.runId,terminalState:t.terminalState,snapshot:n})),{kind:"ok",rows:s,snapshot:n,...o?{resolvedLegacyAfter:o}:{},...d?{inventory:d}:{}}}function qn(e,t){return it(e,t).map(n=>w(e,{runId:t,dispatchIds:n}))}function U(e){if(typeof e!="string")return null;let t=Date.parse(e.includes("T")?e:`${e.replace(" ","T")}Z`);return Number.isFinite(t)?t:null}var Ki="local";var om=Object.freeze({kind:"local",id:Ki});var Gi=3e4;function jn(e,t,n){if(n.origins.has(e.dispatch_id))return n.startedAtByOrigin.get(e.dispatch_id);let r=N(t.hostScope??e.host_scope).kind;if(r!=="absent"&&r!=="local")return;if(t.createdAt!==null)return t.createdAt;let o=U(e.created_at)??U(e.fallback_created_at??null),i=U(e.completed_at);return e.state==="failed"&&o!==null&&i!==null&&i>=o&&i-o<=Gi?i:o??void 0}function Kn(e,t){try{let n=JSON.parse(e);if(!Array.isArray(n))return null;for(let r of n)if(typeof r=="object"&&r!==null&&"kind"in r&&r.kind==="worktree"&&"id"in r&&r.id===t&&"action"in r&&(r.action==="created_child"||r.action==="created_top_level")){let o="createdAt"in r&&typeof r.createdAt=="number"&&Number.isFinite(r.createdAt)?r.createdAt:null,i="hostScope"in r&&typeof r.hostScope=="string"?r.hostScope:null;return{createdAt:o,hostScope:i}}return null}catch{return null}}function zi(e){return e.ownership_state==="external"&&e.release_state==="not_requested"&&e.retained_reason==="external_terminal"}function Ji(e){return(e.worker_state!==null||e.remote_state!==null)&&(e.worker_state===null||Je.has(e.worker_state))&&(e.remote_state===null||Je.has(e.remote_state))&&(e.context_status===null||Xe.has(e.context_status))}function ge(e,t){let n=t.filter(zi);if(n.length===0)return new Set;let r=[...new Set(n.map(s=>s.owner_dispatch_id))],o=e.db.prepare(`SELECT target.value AS owner, w.state AS worker_state, r.state AS remote_state,
              d.status AS context_status
         FROM json_each(?) AS target
         LEFT JOIN worker_dispatches AS w ON w.dispatch_id = target.value
         LEFT JOIN remote_dispatch_attachments AS r ON r.dispatch_id = target.value
         LEFT JOIN dispatch_contexts AS d ON d.id = target.value`).all(JSON.stringify(r)),i=new Set(o.filter(Ji).map(s=>s.owner));return new Set(n.filter(s=>i.has(s.owner_dispatch_id)).map(s=>s.id))}var L=`COALESCE(worktree_id, CASE WHEN json_valid(start_options)
  THEN json_extract(start_options, '$.resolvedWorktreeId') END)`,x=`t.id, t.origin_dispatch_id, t.owner_dispatch_id,
  t.prior_owner_dispatch_ids, t.created_at, t.host_scope, t.worktree_id, t.ownership_state,
  t.release_state, t.retained_reason, t.process_incarnation, t.release_completed_at`,km=`
  CREATE INDEX IF NOT EXISTS idx_worker_dispatches_worktree
    ON worker_dispatches((${L}))
    WHERE (${L}) IS NOT NULL`;function Gn(e,t){let n=t?[...new Set(t)]:null;if(n&&n.length===0)return new Map;let r=Xi(e,n);if(r.length===0)return new Map;let o=Qi(e,n,r),i=new Map;for(let a of r){let l=o.owners.has(a.dispatch_id),d=Kn(a.effects,a.worktree_id);if(!l&&!o.origins.has(a.dispatch_id)){let p=N(d?.hostScope??a.host_scope).kind;if(p!=="absent"&&p!=="local")continue}let c=i.get(a.worktree_id)??{startedAt:null,held:!1,releasedWithoutTerminal:!1},u=d!==null;if(d){let p=jn(a,d,o);p!==void 0&&(c.startedAt=Math.max(c.startedAt??0,p))}if(l)c.held||=o.heldOwners.has(a.dispatch_id);else{let p=o.handedOff.has(a.dispatch_id),g=J.includes(a.state);u&&a.stage==="released"&&a.terminal_handle===null&&g&&(c.releasedWithoutTerminal=!0),c.held||=!p&&(a.terminal_handle!==null||!g||u&&a.stage!=="released")}i.set(a.worktree_id,c)}let s=new Map;for(let[a,l]of i)l.startedAt!==null&&s.set(a,{workerStartedAt:l.startedAt,released:!l.held&&(o.releasedWorktreeIds.has(a)||l.releasedWithoutTerminal)&&!o.heldWorktreeIds.has(a)});return s}function Xi(e,t){if(t===null)return e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, d.completed_at, d.host_scope,
                w.effects, w.agent_terminal_handle AS terminal_handle,
                (${L}) AS worktree_id
           FROM worker_dispatches AS w
           LEFT JOIN dispatch_contexts AS d ON d.id = w.dispatch_id
          WHERE (${L}) IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)
         UNION ALL
         SELECT dispatch_id, state, stage, created_at, NULL AS completed_at, NULL AS host_scope,
                effects, terminal_handle, worktree_id
           FROM remote_dispatch_attachments WHERE worktree_id IS NOT NULL`).all();let n=JSON.stringify(t);return e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, d.completed_at, d.host_scope,
              w.effects, w.agent_terminal_handle AS terminal_handle,
              (${L}) AS worktree_id
         FROM json_each(?) AS target
         CROSS JOIN worker_dispatches AS w
           ON (${L}) = target.value
         LEFT JOIN dispatch_contexts AS d ON d.id = w.dispatch_id
        WHERE NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)
       UNION ALL
       SELECT r.dispatch_id, r.state, r.stage, r.created_at, NULL AS completed_at, NULL AS host_scope,
              r.effects, r.terminal_handle, r.worktree_id
         FROM json_each(?) AS target
         CROSS JOIN remote_dispatch_attachments AS r
           ON r.worktree_id = target.value`).all(n,n)}function Yi(e,t,n){if(t===null)return e.db.prepare(`SELECT ${x} FROM worker_terminal_resources AS t`).all();let r=[...new Set(n.map(c=>c.dispatch_id))],o=[...new Set(n.map(c=>c.terminal_handle).filter(c=>!!c))],i=JSON.stringify(t),s=JSON.stringify(r),a=o.length>0?`
       UNION
       SELECT ${x}
         FROM json_each(?) AS target
         CROSS JOIN worker_terminal_resources AS t
           ON t.terminal_handle = target.value`:"",l=`SELECT ${x}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.worktree_id = target.value
               UNION
               SELECT ${x}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.origin_dispatch_id = target.value
               UNION
               SELECT ${x}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.owner_dispatch_id = target.value${a}`,d=o.length>0?[i,s,s,JSON.stringify(o)]:[i,s,s];return e.db.prepare(l).all(...d)}function Qi(e,t,n){let r=Yi(e,t,n),o=ge(e,r),i={origins:new Set,startedAtByOrigin:new Map,owners:new Set,heldOwners:new Set,handedOff:new Set,releasedWorktreeIds:new Set,heldWorktreeIds:new Set};for(let s of r){i.origins.add(s.origin_dispatch_id);let a=U(s.created_at),l=N(s.host_scope).kind;a!==null&&(l==="absent"||l==="local")&&i.startedAtByOrigin.set(s.origin_dispatch_id,Math.max(i.startedAtByOrigin.get(s.origin_dispatch_id)??0,a)),i.owners.add(s.owner_dispatch_id);let d=s.release_state!=="released"&&!o.has(s.id);d&&i.heldOwners.add(s.owner_dispatch_id);for(let c of wn(s.prior_owner_dispatch_ids)??[])i.handedOff.add(c);s.worktree_id!==null&&s.release_state==="released"?i.releasedWorktreeIds.add(s.worktree_id):s.worktree_id!==null&&d&&i.heldWorktreeIds.add(s.worktree_id)}return i}var Vi="('worker_done', 'escalation', 'merge_ready', 'handoff', 'decision_gate', 'question')";function zn(e,t){let n=JSON.stringify(t),r=e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, w.effects,
              w.agent_terminal_handle AS terminal_handle,
              (${L}) AS worktree_id
         FROM json_each(?) AS target
         CROSS JOIN worker_dispatches AS w
           ON (${L}) = target.value
        WHERE NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)`).all(n),o=e.db.prepare(`SELECT r.dispatch_id, r.state, r.stage, r.created_at, r.effects, r.terminal_handle, r.worktree_id
         FROM json_each(?) AS target
         CROSS JOIN remote_dispatch_attachments AS r
           ON r.worktree_id = target.value`).all(n),i=e.db.prepare(`SELECT ${x}
         FROM json_each(?) AS target
         CROSS JOIN worker_terminal_resources AS t
           ON t.worktree_id = target.value`).all(n);if(r.length===0&&o.length===0&&i.length===0)return null;let s=new Map,a=new Set,l=(m,_)=>{a.add(_);let S=s.get(m);S||(S=new Set,s.set(m,S)),S.add(_)};for(let m of r)l(m.worktree_id,m.dispatch_id);for(let m of o)l(m.worktree_id,m.dispatch_id);for(let m of i)m.worktree_id&&(l(m.worktree_id,m.origin_dispatch_id),l(m.worktree_id,m.owner_dispatch_id));let d=JSON.stringify([...a]),c=[];a.size>0&&(c=e.db.prepare(`SELECT ${x}
           FROM json_each(?) AS target
           CROSS JOIN worker_terminal_resources AS t
             ON t.owner_dispatch_id = target.value
         UNION
         SELECT ${x}
           FROM json_each(?) AS target
           CROSS JOIN worker_terminal_resources AS t
             ON t.origin_dispatch_id = target.value`).all(d,d));let u=new Map,p=new Set,g=new Set,f=new Set;if(a.size>0){let m=e.db.prepare(`SELECT d.id, d.run_id, d.status, d.assignee_handle, d.assignee_orca_session_id,
                d.creator_orca_session_id, d.origin_ref, d.host_scope, d.created_at, d.completed_at,
                r.coordinator_orca_session_id
           FROM json_each(?) AS target
           CROSS JOIN dispatch_contexts AS d ON d.id = target.value
           LEFT JOIN runs AS r ON r.id = d.run_id`).all(d);for(let S of m)u.set(S.id,S);for(let S of e.db.prepare(`SELECT DISTINCT q.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN question_threads AS q INDEXED BY idx_questions_dispatch_status
             ON q.dispatch_id = target.value AND q.status = 'pending'`).all(d))p.add(String(S.dispatch_id));for(let S of e.db.prepare(`SELECT DISTINCT q.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN remote_questions AS q INDEXED BY idx_remote_questions_dispatch_status
             ON q.dispatch_id = target.value AND q.status = 'pending'`).all(d))p.add(String(S.dispatch_id));for(let S of e.db.prepare(`SELECT DISTINCT r.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN federation_relay_items AS r INDEXED BY idx_federation_relay_unacked
             ON r.direction = 'to_home' AND r.dispatch_id = target.value
          WHERE r.acked_at IS NULL`).all(d))g.add(String(S.dispatch_id));for(let S of e.db.prepare(`SELECT DISTINCT u.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN unread_worker_report_dispatches AS u
             ON u.dispatch_id = target.value`).all(d))g.add(String(S.dispatch_id));let _=Zi(a,u,r,o);if(_.size>0)for(let S of e.db.prepare(`SELECT DISTINCT m.from_handle
             FROM json_each(?) AS target
             CROSS JOIN messages AS m INDEXED BY idx_messages_unread_worker_reports
               ON m.from_handle = target.value
            WHERE m.read = 0
              AND m.delivery_contract <> 'audit_only'
              AND m.type IN ${Vi}`).all(JSON.stringify([..._])))f.add(String(S.from_handle))}let h=ge(e,[...i,...c]);return{localDispatches:r,remoteAttachments:o,worktreeTerminals:i,dispatchTerminals:c,dispatchMetaById:u,dispatchIdsByWorktree:s,pendingQuestionDispatches:p,unreadReportDispatches:g,unreadReportHandles:f,unheldExternalTerminalIds:h}}function Zi(e,t,n,r){let o=new Set;for(let i of e){o.add(`dispatch:${i}`);let s=t.get(i);s?.assignee_handle&&o.add(s.assignee_handle),s?.assignee_orca_session_id&&ut(s.assignee_orca_session_id)&&o.add(Pn(s.assignee_orca_session_id))}for(let i of[...n,...r])i.terminal_handle&&o.add(i.terminal_handle);return o}function Jn(e,t,n){let r=n?.get(t);if(r)return r;let o=e.dispatch(t);if(!o)return;let i=o,s=c=>e.ownedResource(c)??e.formerResource(c),a=new Set([i.id]),l=c=>{for(let u of a)n?.set(u,c);return c},d=s(i.id);for(let c=o;!d&&c.follow_up_of_dispatch_id;){let u=e.dispatch(c.follow_up_of_dispatch_id);if(!u||a.has(u.id))break;a.add(u.id),c=u,d=s(u.id)}for(;;){let c=n?.get(i.id);if(c)return l({latest:c.latest,resource:c.resource??d});let u=d&&d.owner_dispatch_id!==i.id?d:void 0,p=e.followUp(i.id)??(u?e.dispatch(u.owner_dispatch_id):void 0);if(!p||a.has(p.id))return l({latest:i,resource:d});a.add(p.id),i=p,d=s(p.id)??d}}var es="turn_failure",pt=`{"provenance":"${es}",`;function Xn(e){return e?.startsWith(pt)===!0}function Yn(e){return`substr(${e}, 1, ${pt.length}) = '${pt}'`}function mt(e){return`CASE WHEN ${Yn(e)} THEN NULL ELSE ${e} END`}var Qn=`COALESCE(
  ${mt("t.result")},
  CASE WHEN ${Yn("d.last_failure")} THEN d.last_failure END)`;var fe=String.raw`(?<=[/\\])\*\*(?=[/\\]|\.\w)`;var ns="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",gt="#{1,6}(?:\\s|$)|(?:-[\\t ]*){3,}$|(?:_[ \\t]*){3,}$|(?:\\*[ \\t]*){3,}$",Vn=[`</?(?:${ns})(?: +|/?>|$)`,"<(?:script|pre|style|textarea|!--)"].join("|"),$m=new RegExp(`^ {0,3}(?:${gt})`),qm=new RegExp(`^ {0,3}(?:${gt}|(?:=+|-+)[ \\t]*$)`),jm=new RegExp(`^ {0,3}(?:(?:[*+-]|\\d{1,9}[.)])(?:[ \\t]|$)|${Vn})`,"i"),Km=new RegExp(`^ {0,3}(?:${gt}|(?:[*+-]|1[.)])[ \\t]|${Vn})`,"i");function Zn(e,t){let n=t;for(;e[n]==="`";)n+=1;return n}function rs(e,t){let n=0;for(let r=t-1;r>=0&&e.charCodeAt(r)===92;r-=1)n+=1;return n%2===1}function er(e,t){if(!e.includes("`"))return e;let n=[],r=[];for(let l=e.indexOf("`");l!==-1;l=e.indexOf("`",l))n.push(l),l=Zn(e,l),r.push(l);let o=new Int32Array(n.length),i=new Map;for(let l=n.length-1;l>=0;l--){let d=r[l]-n[l];o[l]=i.get(d)??-1,i.set(d,l)}let s=[],a=0;for(let l=0;l<n.length;){let d=o[l];if(d===-1||rs(e,n[l])){l+=1;continue}let c=e.slice(r[l],n[d]);c.startsWith(" ")&&c.endsWith(" ")&&/[^ ]/.test(c)&&(c=c.slice(1,-1)),s.push(e.slice(a,n[l]),t(c,e.slice(n[l],r[d]))),a=r[d],l=d+1}return s.push(e.slice(a)),s.join("")}function tr(e){return new Map(e.split(" ").map(t=>[t.slice(0,-1),t.slice(-1)]))}var Ym=tr(`amp& lt< gt> quot" apos' nbsp\xA0 ndash\u2013 mdash\u2014 hellip\u2026 lsquo\u2018 rsquo\u2019 sbquo\u201A ldquo\u201C rdquo\u201D bdquo\u201E laquo\xAB raquo\xBB lsaquo\u2039 rsaquo\u203A middot\xB7 bull\u2022 copy\xA9 reg\xAE trade\u2122 times\xD7 deg\xB0 euro\u20AC pound\xA3 yen\xA5 cent\xA2 sect\xA7 para\xB6 rarr\u2192 larr\u2190 rArr\u21D2 lArr\u21D0 Rarr\u21A0 Larr\u219E Lt\u226A Gt\u226B`),Qm=tr(['excl! QUOT" num# dollar$ percnt% AMP& lpar( rpar) ast* midast* plus+ comma, period. sol/',"colon: semi; LT< equals= GT> quest? commat@ lbrack[ lsqb[ bsol\\ rbrack] rsqb] Hat^ UnderBar_","lowbar_ DiacriticalGrave` grave` lbrace{ lcub{ VerticalLine| verbar| vert| rbrace} rcub}","NonBreakingSpace\xA0 iexcl\xA1 curren\xA4 brvbar\xA6 Dot\xA8 DoubleDot\xA8 die\xA8 uml\xA8 COPY\xA9 ordf\xAA not\xAC","shy\xAD REG\xAE circledR\xAE macr\xAF strns\xAF PlusMinus\xB1 plusmn\xB1 pm\xB1 sup2\xB2 sup3\xB3 DiacriticalAcute\xB4","acute\xB4 micro\xB5 CenterDot\xB7 centerdot\xB7 Cedilla\xB8 cedil\xB8 sup1\xB9 ordm\xBA frac14\xBC frac12\xBD half\xBD frac34\xBE","iquest\xBF Agrave\xC0 Aacute\xC1 Acirc\xC2 Atilde\xC3 Auml\xC4 Aring\xC5 angst\xC5 AElig\xC6 Ccedil\xC7 Egrave\xC8 Eacute\xC9","Ecirc\xCA Euml\xCB Igrave\xCC Iacute\xCD Icirc\xCE Iuml\xCF ETH\xD0 Ntilde\xD1 Ograve\xD2 Oacute\xD3 Ocirc\xD4 Otilde\xD5 Ouml\xD6","Oslash\xD8 Ugrave\xD9 Uacute\xDA Ucirc\xDB Uuml\xDC Yacute\xDD THORN\xDE szlig\xDF agrave\xE0 aacute\xE1 acirc\xE2 atilde\xE3","auml\xE4 aring\xE5 aelig\xE6 ccedil\xE7 egrave\xE8 eacute\xE9 ecirc\xEA euml\xEB igrave\xEC iacute\xED icirc\xEE iuml\xEF eth\xF0","ntilde\xF1 ograve\xF2 oacute\xF3 ocirc\xF4 otilde\xF5 ouml\xF6 div\xF7 divide\xF7 oslash\xF8 ugrave\xF9 uacute\xFA ucirc\xFB uuml\xFC","yacute\xFD thorn\xFE yuml\xFF","Alpha\u0391 Beta\u0392 Gamma\u0393 Delta\u0394 Epsilon\u0395 Zeta\u0396 Eta\u0397 Theta\u0398 Iota\u0399 Kappa\u039A Lambda\u039B Mu\u039C Nu\u039D Xi\u039E","Omicron\u039F Pi\u03A0 Rho\u03A1 Sigma\u03A3 Tau\u03A4 Upsilon\u03A5 Phi\u03A6 Chi\u03A7 Psi\u03A8 Omega\u03A9 alpha\u03B1 beta\u03B2 gamma\u03B3 delta\u03B4","epsilon\u03B5 zeta\u03B6 eta\u03B7 theta\u03B8 iota\u03B9 kappa\u03BA lambda\u03BB mu\u03BC nu\u03BD xi\u03BE omicron\u03BF pi\u03C0 rho\u03C1 sigmaf\u03C2 sigma\u03C3","tau\u03C4 upsilon\u03C5 phi\u03C6 chi\u03C7 psi\u03C8 omega\u03C9 thetasym\u03D1 upsih\u03D2 piv\u03D6","OElig\u0152 oelig\u0153 Scaron\u0160 scaron\u0161 Yuml\u0178 fnof\u0192 circ\u02C6 tilde\u02DC ensp\u2002 emsp\u2003 thinsp\u2009","zwnj\u200C zwj\u200D lrm\u200E rlm\u200F dagger\u2020 Dagger\u2021 permil\u2030 prime\u2032 Prime\u2033 oline\u203E frasl\u2044","image\u2111 weierp\u2118 real\u211C alefsym\u2135 uarr\u2191 darr\u2193 harr\u2194 crarr\u21B5 uArr\u21D1 dArr\u21D3 hArr\u21D4 forall\u2200 part\u2202 exist\u2203","empty\u2205 nabla\u2207 isin\u2208 notin\u2209 ni\u220B prod\u220F sum\u2211 minus\u2212 lowast\u2217 radic\u221A prop\u221D infin\u221E ang\u2220 and\u2227 or\u2228","cap\u2229 cup\u222A int\u222B there4\u2234 sim\u223C cong\u2245 asymp\u2248 ne\u2260 equiv\u2261 le\u2264 ge\u2265 sub\u2282 sup\u2283 nsub\u2284 sube\u2286 supe\u2287 oplus\u2295","otimes\u2297 perp\u22A5 sdot\u22C5 lceil\u2308 rceil\u2309 lfloor\u230A rfloor\u230B loz\u25CA spades\u2660 clubs\u2663 hearts\u2665 diams\u2666 lang\u27E8","rang\u27E9","check\u2713 checkmark\u2713 cross\u2717 malt\u2720 maltese\u2720 sext\u2736 VerticalSeparator\u2758 lbbrk\u2772 rbbrk\u2773"].join(" "));var nr=/[A-Za-z0-9]/,rr=/\w/;function or(e,t){if(t>0&&rr.test(e[t-1]))return-1;for(let n=t+2;n<e.length;n+=1){if(nr.test(e[n])||e[n]==="_"&&n>t+2&&nr.test(e[n+1]??""))continue;if(e[n]!=="_"||e[n+1]!=="_"||n<=t+2)return-1;let r=n+2;return rr.test(e[r]??"")||/^[A-Z][a-z]+$/.test(e.slice(t+2,n))?-1:r}return-1}var ft="",_t="",os=new RegExp(`${ft}(\\d+)${_t}`,"g"),is=new RegExp(`[${ft}${_t}]`,"g"),ir=String.raw`[/\\](?=\*(?![/\\]|\.\w))`,ss=new RegExp(String.raw`(^|[^\w*/\\]|${ir})\*((?:[^\s*][^*]*?)?(?:[^\s*/\\]|${ir}))\*(?=[^\w*]|$)`,"g"),as=String.raw`(?<=\d)\*\*(?=[A-Za-z0-9])|(?<=[A-Za-z])\*\*(?=\d)`,ds=new RegExp(String.raw`(?!${fe}|${as})\*\*(?=\S)((?:${fe}|(?!\*\*).)+?)(?<=\S)(?!${fe})\*\*`,"g"),cs=8,ls=/(?<![\p{L}\p{M}\p{N}_])_([^\s_](?:[^_]*?[^\s_])?)_(?![\p{L}\p{M}\p{N}_])/gu,us=/(?<![\p{L}\p{N}_])__(?=\S)((?:(?!__).)+?)(?<=\S)__(?!_*[\p{L}\p{N}])/gu,ps=/\s/;function B(e,t,n){let r=e.indexOf(t,n);return r===-1?e.length:r}function ms(e){if(!e.includes("]("))return e;let t=[],n=[],r=[],o=[],i=0,s=B(e,"[",0),a=B(e,"]",0),l=B(e,"\\",0);for(let u=0;;){s<u&&(s=B(e,"[",u)),a<u&&(a=B(e,"]",u)),l<u&&(l=B(e,"\\",u));let p=Math.min(s,a,l);if(p===e.length)break;if(u=p+1,p===l){(e[p+1]==="["||e[p+1]==="]")&&(o.push(t.length),t.push(-1),n.push(p+1)),u=p+2;continue}if(p===s){r.push(t.length),t.push(-1),n.push(p+1);continue}let g=r.pop(),f=p+1;if(g===void 0||e[f]!=="(")continue;let h=-1;if(f>=i){let _=0,S="",A=f+1;for(;A<e.length;A++){let E=e[A];if(E==="\\")A++;else if(S)E===S&&(S="");else if(E==="("){if(_!==0)break;_=1}else if(E===")"){if(_===0){h=A;break}_=0}else(E==='"'||E==="'")&&_===0&&ps.test(e[A-1])&&(S=E)}i=A}if(h===-1&&(h=e.indexOf(")",f+1)),h===-1)break;let m=n[g]-1;t[g]=e[m-1]==="!"?m-1:m;for(let _=o.at(-1);_!==void 0&&_>g;_=o.at(-1))t[_]=n[_]-1,o.pop();t.push(p),n.push(h+1),u=h+1}let d="",c=0;for(let u=0;u<t.length;u++)t[u]!==-1&&(d+=e.slice(c,t[u]),c=n[u]);return d+e.slice(c)}function gs(e){let t=e;for(let n=0;n<cs;n++){let r=t.replace(ds,"$1");if(r===t)break;t=r}return t}function fs(e){return gs(ms(e)).replace(us,(t,n,r,o)=>or(o,r)===r+t.length?t:n).replace(ls,"$1").replace(ss,"$1$2")}function _s(e){return e.replace(/^(?:>(?=[\s>]|$)\s*)+/,"").replace(/^(?:#{1,6}(?:\s+|$)|(?:[-*+]|\d+[.)])(?:\s+|$)(?:>(?=[\s>]|$)\s*)*)/,"")}function hs(e,t,n,r){let o=[],i=n(e.replace(is,""),s=>`${ft}${o.push(s)-1}${_t}`).trim();return t(r(i)).replace(os,(s,a)=>o[Number(a)]??"").trim()}function sr(e,{lineLimit:t,skipLine:n,inline:r=fs,codeSpans:o=er,blockMarks:i=_s}={}){for(let s of e.split(`
`)){let a=n?.test(s)?"":hs(s.slice(0,t),r,o,i);if(a)return a}return""}var ar=80,Ss=160,Es=4e3;function dr(e){let t=ht(e.taskTitle,ar)||As(e.spec),n=ht(e.displayName,Ss)||t;return{taskTitle:t,displayName:n}}function As(e){return ht(sr(e,{lineLimit:Es})||e,ar)}function ht(e,t){if(!e)return"";let n=e.trim().replace(/\s+/g," ");return n?n.length<=t?n:`${Rs(n.slice(0,t-3)).trimEnd()}...`:""}function Rs(e){if(e.length===0)return e;let t=e.charCodeAt(e.length-1);return t>=55296&&t<=56319?e.slice(0,-1):e}var ks=T(Be),Ts=Be.map(e=>e==="result"?"NULL AS result":e).join(", "),ws=`WITH RECURSIVE chain(id) AS (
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
SELECT ${je}
  FROM dispatch_contexts
 WHERE id IN (SELECT id FROM chain)`,bs=`SELECT ${C}
  FROM worker_terminal_resources
 WHERE owner_dispatch_id IN (SELECT value FROM json_each(?))`,ys=`SELECT p.dispatch_id, p.resource_id
  FROM worker_terminal_resource_prior_owners p
  JOIN worker_terminal_resources r ON r.id = p.resource_id
 WHERE p.dispatch_id IN (SELECT value FROM json_each(?))
 ORDER BY r.updated_at DESC`,Os=`SELECT ${C}
  FROM worker_terminal_resources
 WHERE id IN (SELECT value FROM json_each(?))`,Is=`SELECT ${je}
  FROM dispatch_contexts
 WHERE id IN (SELECT value FROM json_each(?))`,Cs=`SELECT ${ks}
  FROM tasks
 WHERE id IN (SELECT value FROM json_each(?))`,Ns=`SELECT ${Ts}
  FROM tasks
 WHERE id IN (SELECT value FROM json_each(?))`,xs=`SELECT ${un}
  FROM worker_dispatches
 WHERE dispatch_id IN (SELECT value FROM json_each(?))`,Ls=`SELECT ${Ge}
  FROM federated_dispatches
 WHERE dispatch_id IN (SELECT value FROM json_each(?))`,Ds=`SELECT ${T(C.split(", "),"r")}
  FROM json_each(?) AS h
  JOIN worker_terminal_resources r ON r.rowid = (
    SELECT rowid FROM worker_terminal_resources
     WHERE terminal_handle = h.value
     ${ue}
  )`,vs=`SELECT d.id, ${Qn} AS result
  FROM dispatch_contexts d LEFT JOIN tasks t ON t.id = d.task_id
  WHERE d.id IN (SELECT value FROM json_each(?))`;function cr(e,t,n){let r=n??new Map,o=new Map,i=new Map,s=new Map,a=new Map,l=new Set,d=[...new Set(t)].filter(u=>!r.has(u));for(;d.length>0;){let u=e.db.prepare(ws).all(JSON.stringify(d));for(let m of d)l.add(m);let p=[];for(let m of u)o.has(m.id)||(o.set(m.id,m),p.push(m.id)),l.add(m.id),m.follow_up_of_dispatch_id&&i.set(m.follow_up_of_dispatch_id,m);if(p.length===0)break;let g=e.db.prepare(bs).all(JSON.stringify(p));for(let m of g)s.set(m.owner_dispatch_id,m);let f=p.filter(m=>!s.has(m)),h=new Set;if(f.length>0){let m=e.db.prepare(ys).all(JSON.stringify(f)),_=new Map;for(let A of m)_.has(A.dispatch_id)||_.set(A.dispatch_id,A.resource_id);let S=[...new Set(_.values())];if(S.length>0){let A=e.db.prepare(Os).all(JSON.stringify(S)),E=new Map(A.map(y=>[y.id,y]));for(let[y,we]of _){let V=E.get(we);V&&(a.set(y,V),l.has(V.owner_dispatch_id)||h.add(V.owner_dispatch_id))}}}d=[...h]}let c={dispatch:u=>o.get(u),ownedResource:u=>s.get(u),formerResource:u=>a.get(u),followUp:u=>i.get(u)};for(let u of t)Jn(c,u,r);return{lineages:r,dispatches:o}}function _e(e,t,n={}){let r=[...new Set(t)],o=new Map(n.existingDispatches),i=r.filter(f=>!o.has(f));if(i.length>0){let f=e.db.prepare(Is).all(JSON.stringify(i));for(let h of f)o.set(h.id,h)}let s=new Set(n.extraTaskIds??[]);for(let f of r){let h=o.get(f)?.task_id;h&&s.add(h)}let a=new Map,l=n.compactTasks?new Map:void 0,d=n.compactTasks&&n.includeTaskResults!==!1?new Map:void 0;if(s.size>0){let f=n.includeTaskResults===!1?Ns:Cs,h=e.db.prepare(f).all(JSON.stringify([...s]));for(let m of h)if(n.compactTasks){let _=dr({spec:m.spec,taskTitle:m.task_title,displayName:m.display_name});l.set(m.id,_.taskTitle||_.displayName||null),d&&m.result!==null&&!Xn(m.result)&&d.set(m.id,m.result?cn(m.result):null),a.set(m.id,{...m,spec:"",result:null})}else a.set(m.id,m)}let c=new Map,u=new Map;if(r.length>0){let f=e.db.prepare(xs).all(JSON.stringify(r));for(let m of f)c.set(m.dispatch_id,m);let h=e.db.prepare(Ls).all(JSON.stringify(r));for(let m of h)u.set(m.dispatch_id,m)}let p=new Map,g=[...new Set(n.structuredHandlesToFetch??[])];if(g.length>0){let f=e.db.prepare(Ds).all(JSON.stringify(g));for(let h of f)p.set(h.terminal_handle,h)}return{dispatches:o,tasks:a,...l?{taskTitles:l}:{},...d?{taskSummaries:d}:{},workerDispatches:c,federatedDispatches:u,resourcesByHandle:p}}function lr(e,t){let n=[...new Set(t)],r=new Map;if(n.length===0)return r;let o=e.db.prepare(vs).all(JSON.stringify(n));for(let i of o)r.set(i.id,i.result);return r}var Ws=`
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
  ORDER BY rowid DESC`;function he(e,t,n){return t.orcaSessionIds.length===0&&t.paneKeys.length===0?[]:e.db.prepare(Ws).all(JSON.stringify(t.orcaSessionIds),JSON.stringify(t.paneKeys),n).flatMap(o=>typeof o=="object"&&o!==null&&"id"in o&&typeof o.id=="string"?[{id:o.id,creatorOrcaSessionId:"creator_orca_session_id"in o&&typeof o.creator_orca_session_id=="string"?o.creator_orca_session_id:null,creatorPaneKey:"creator_pane_key"in o&&typeof o.creator_pane_key=="string"?o.creator_pane_key:null,creatorTurnSource:"creator_turn_source"in o&&o.creator_turn_source==="connector"?"connector":null}]:[])}function Ms(e,t,n){return he(e,{orcaSessionIds:[t],paneKeys:[]},ie).flatMap(r=>!n||r.creatorTurnSource==="connector"?[r.id]:[])}function ur(e,t){let n="dispatchIds"in t?t.dispatchIds:Ms(e,t.session,t.connectorOnly),r=n.length>0?w(e,{dispatchIds:[...n]}):[];if(r.length===0)return{rows:[],attentionFacts:new Map,federatedDispatches:[],chatParties:[]};let o=r.map(s=>s.dispatchId),i=r.flatMap(s=>{let a=s.agentTerminalHandle?Q(s.agentTerminalHandle):null;return a?[a]:[]});return{rows:r,attentionFacts:fn(H(e,o),t.now),federatedDispatches:le(e,o),chatParties:i.length>0?pe(e,i):[]}}function pr(e,t){let n=cr(e,t),r=new Map,o=new Map;for(let s of t){let a=n.lineages.get(s);a&&(r.set(s,a),o.set(a.latest.id,a.latest))}let i=_e(e,[...o.keys()],{existingDispatches:o,includeTaskResults:!1,compactTasks:!0});return{lineages:r,rows:i}}var Fs=new Set(["last_failure","origin_ref","chat_lineage","effects","residual_resources","start_options","last_error","prior_owner_dispatch_ids","resume_session","spec","result","progress_note"]);function Se(e,t){return t.map(n=>{let r=e==="t"&&n==="result"?`(${mt("t.result")})`:`${e}.${n}`;return Fs.has(n)?`ifnull(length(${r}) || substr(${r}, 1, 24) || substr(${r}, -24), '~')`:`ifnull(${r}, '~')`}).join(" || char(31) || ")}var Ps=`SELECT j.key AS i,
  (SELECT ${Se("d",$e)} FROM dispatch_contexts d WHERE d.id = json_extract(j.value, '$.d'))
  || char(30) || ifnull((SELECT ${Se("w",qe)} FROM worker_dispatches w WHERE w.dispatch_id = json_extract(j.value, '$.d')), '-')
  || char(30) || ifnull((SELECT ${Se("r",K)} FROM worker_terminal_resources r WHERE r.id = json_extract(j.value, '$.r')), '-')
  || char(30) || ifnull((SELECT group_concat(o.id) FROM worker_terminal_resources o WHERE o.owner_dispatch_id = json_extract(j.value, '$.d')), '-')
  || char(30) || ifnull((SELECT ${Se("t",["spec","task_title","display_name","result"])} FROM dispatch_contexts td JOIN tasks t ON t.id = td.task_id WHERE td.id = json_extract(j.value, '$.d')), '-')
  || char(30) || EXISTS(SELECT 1 FROM dispatch_contexts f WHERE f.follow_up_of_dispatch_id = json_extract(j.value, '$.d'))
  || char(30) || EXISTS(SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = json_extract(j.value, '$.d')) AS print,
  EXISTS(SELECT 1 FROM dispatch_contexts f WHERE f.follow_up_of_dispatch_id = json_extract(j.value, '$.d')) AS has_follow_up,
  (SELECT reason FROM worker_dock_facts WHERE dispatch_id = json_extract(j.value, '$.d')) AS reason
  FROM json_each(?) j`;function Hs(e){return`${e.dispatchId}\0${e.resourceId??""}`}function mr(e,t){let n=[...new Set(t.map(Hs))];if(n.length===0)return new Map;let r=n.map(o=>{let[i,s]=o.split("\0");return{d:i,r:s||null}});try{let o=e.db.prepare(Ps).all(JSON.stringify(r)),i=new Map;for(let s of o)typeof s.print=="string"&&i.set(n[Number(s.i)],{print:Us(s.print),reason:typeof s.reason=="string"?s.reason:null,hasFollowUp:Number(s.has_follow_up)===1});return i}catch{return new Map}}function Us(e){let t=3735928559,n=1103547991;for(let r=0;r<e.length;r++){let o=e.charCodeAt(r);t=Math.imul(t^o,2654435761),n=Math.imul(n^o,1597334677)}return t=Math.imul(t^t>>>16,2246822507)^Math.imul(n^n>>>13,3266489909),n=Math.imul(n^n>>>16,2246822507)^Math.imul(t^t>>>13,3266489909),4294967296*(2097151&n)+(t>>>0)}function gr(e,t){let n=new Map;try{let r=lr(e,t);for(let o of t)n.set(o,Bs(r.get(o)??null))}catch{}return n}function Bs(e){if(!e?.trim())return null;try{let t=JSON.parse(e);if(t&&typeof t=="object"&&"subject"in t){let n="body"in t&&typeof t.body=="string"?t.body:null;return{subject:String(t.subject??""),body:n}}}catch{}return{subject:e.trim(),body:null}}var $s=`SELECT r.dispatch_id, r.environment_id, r.task_id, r.status,
  r.worker_state, r.agent, r.task_settled_here, r.progress_note, r.progress_updated_at,
  r.created_at, r.updated_at, t.spec, t.task_title, t.display_name,
  l.state AS link_state, l.server_name
  FROM remote_dispatches r JOIN tasks t ON t.id = r.task_id
  LEFT JOIN remote_run_links l ON l.conversation_id = r.conversation_id
  WHERE r.dispatch_id IN (SELECT value FROM json_each(?))`;function fr(e,t){return e.db.prepare($s).all(JSON.stringify(t))}function _r(e,t){let n=t.length?e.db.prepare(`SELECT f.dispatch_id, f.reason FROM json_each(?) selected
      CROSS JOIN worker_dock_facts f ON f.dispatch_id = selected.value WHERE f.reason IS NOT NULL`).all(JSON.stringify(t)):[];return new Map(n.map(r=>[String(r.dispatch_id),String(r.reason)]))}var hr=`
  SELECT message_id, status, told FROM question_threads
  UNION ALL
  SELECT q.message_id,
    CASE WHEN q.ended = 'answered' THEN 'answered'
      WHEN rd.worker_state IN ('succeeded', 'failed', 'stopped', 'abandoned')
        OR (rd.worker_state IS NULL AND rd.status NOT IN ('pending', 'dispatched')) THEN 'closed'
      ELSE 'pending' END AS status,
    NULLIF(q.ended, 'answered') AS told
  FROM remote_owned_questions q LEFT JOIN remote_dispatches rd ON rd.dispatch_id = q.dispatch_id`,Sr=`SELECT message_id FROM (${hr}) WHERE status = 'pending'`;function Er(e){let t=e.db.prepare(`SELECT status, told FROM (${hr}) WHERE message_id = ?`);return n=>t.get(n)}var qs=500,js=1024*1024;function Ar(e,{mailbox:t,runId:n,pendingQuestions:r,limit:o,beforeSequence:i}){let s=[],a=[];n!==void 0&&(s.push("run_id = ?"),a.push(n)),t!==void 0&&(s.push("to_handle = ?"),a.push(t)),i!==void 0&&(s.push("sequence < ?"),a.push(i));let l=s.length?`WHERE ${s.join(" AND ")}`:"",d=r?`(${Sr}) CROSS JOIN messages ON id = message_id`:"messages",c=e.db.prepare(`SELECT ${pn} FROM ${d} ${l} ORDER BY sequence DESC LIMIT ?`).iterate(...a,o),u=Er(e),p=[],g=0;for(let f of c){let{answer_sender_snapshot:h,reply_to:m,..._}=_n(f);if(g+=Ks(_),p.length===qs||p.length>0&&g>js)return{messages:p,more:!0};let S=_.type==="question"?u(_.id):void 0;p.push(S?{..._,question_status:S.status,question_told:S.told}:_)}return{messages:p,more:!1}}function Ks(e){let t=0;for(let n of Object.values(e))t+=typeof n=="string"?n.length:0;return t}function Rr(e,{mailboxes:t,runId:n}){let r=n===void 0?"":"AND run_id = ?";return e.db.prepare(`SELECT value FROM json_each(?)
        WHERE EXISTS (SELECT 1 FROM messages WHERE to_handle = value ${r})
        ORDER BY key`).all(JSON.stringify(t),...n===void 0?[]:[n]).map(o=>String(o.value))}var kr=["mail_eligible","mail_unread","mail_chat_held","mail_enter_pending","mail_offered_unread","mail_never_offered","questions_eligible","questions_taken","questions_unread_without_taker","workers_succeeded","workers_failed","workers_stopped","workers_abandoned","workers_failed_circuit_broken","workers_failed_settled_report","workers_failed_worktree_creating","workers_failed_worktree_created","workers_failed_setup_start","workers_failed_setup_wait","workers_failed_terminal_create","workers_failed_terminal_creating","workers_failed_terminal_readying","workers_failed_agent_readiness","workers_failed_dispatch_input","workers_failed_turn_observation","workers_failed_process_exited","workers_failed_agent_session_lost","workers_failed_released","workers_failed_accepted","workers_failed_retained_chat_before_brief","workers_failed_remote_attach","workers_failed_worktree_resolve"],Tr=["chat_completed","chat_failed","chat_cancelled","chat_open","terminal_completed","terminal_failed","terminal_cancelled","terminal_open","prelaunch_completed","prelaunch_failed","prelaunch_cancelled","prelaunch_open","failed_missing_code","failed_unrecognized_code"];var yr=String.raw`(?:[A-Za-z0-9_]+_)?(?:token|access[_-]?token|refresh[_-]?token|api[_-]?key|client[_-]?secret|secret|password|account[_-]?key|access[_-]?key|private[_-]?key)`,Or=String.raw`(?:\\?["'])?\s*[:=]`,Ee=String.raw`[\s,;&{]{0,8}\\?["']?\b${yr}${Or}`,wr=String.raw`(?!${Ee})`,Gs=String.raw`(?!${Ee}[ \t]*")`,St=String.raw`(?=\r|\n|$)`,$g=new RegExp(String.raw`\b(${yr})${Or}\s*(?:\\"(?:${wr}(?:\\[^"\r\n]|[^"\\\r\n]))*(?:\\"|\\?${St}|(?=${Ee}))|"(?:${Gs}(?:\\.|[^"\\\r\n]))*"|"(?:${wr}(?:\\.|[^"\\\r\n]))*(?:\\?${St}|(?=${Ee}))|'[^'\r\n]*(?:'|${St})|(?:Bearer[ \t]+)?[^&\s,;]+)`,"gi"),qg=[/(["'`])file:\/\/(?:(?!\1)[^<>\n\r])+\1/gi,/\bfile:\/\/[^\s"'`<>)]+/gi,new RegExp(et,"gi"),new RegExp(tt,"gi"),/(["'`])\/[A-Za-z0-9._-]+\/(?:(?!\1)[^<>\n\r])+\1/g,/(["'`])[A-Za-z]:\\(?:(?!\1)[^<>\n\r])+\1/gi,/(["'`])\\\\[^\\\s"'`<>\n\r)]+\\(?:(?!\1)[^<>\n\r])+\1/gi,/(?<![A-Za-z0-9./])\/[A-Za-z0-9._-]+\/(?:\\ |[^\s"'`<>)]*(?<!\\(?= )))/g,/(?<![A-Za-z0-9])[A-Za-z]:\\(?:\\ |[^\s"'`<>\n\r)]*)/gi,/\\\\[^\\\s"'`<>\n\r)]+\\(?:\\ |[^\s"'`<>\n\r)]*)/gi,/%(?:USERPROFILE|APPDATA|LOCALAPPDATA|HOMEDRIVE|HOMEPATH)%[^\s"'`<>)]*/gi],br=String.raw`(?:(?<![A-Za-z0-9._/+~-])~(?:[\\/](?!\.)|\[redacted-path)|(?<![A-Za-z0-9])[A-Z]:(?:\/|\[redacted-path))`,jg=[new RegExp(String.raw`(["'\x60])${br}(?:(?!\1)[^<>\n\r])+\1`,"gi"),new RegExp(String.raw`${br}(?:\\ |[^\s"'\x60<>)])+`,"gi"),/\[redacted-path\](?:\\ [^\s"'`<>)]*)+/g];var Ae={noDispatchHost:"No Orca window was available to launch the automation.",unevaluableSchedule:"Orca could not evaluate this automation and skipped the occurrence.",noRunnableHost:"This automation has no host to run on.",wslMoveInProgress:"This automation's project is moving to its WSL host, so Orca skipped this run. Runs resume when the move finishes.",wslMoveOwnedByHost:"This automation's project now runs on its WSL host, which runs this automation there. Orca no longer runs this local copy.",managedHostServer:"Needs migration to {{host}}",missedGraceWindow:"This run was past its missed-run grace window when Orca next checked.",targetMissing:"The automation host is no longer registered, so this automation has nowhere to run.",targetReplaced:"The automation host was removed and re-registered, so this automation must be re-adopted before it can run.",workspaceHostAmbiguous:"The automation workspace spans more than one host, so Orca cannot tell which one to run it on.",legacyTwinHosts:"This automation was saved before Orca tracked which host it runs on, and its project is on more than one host. Open the automation and pick the host it should run on.",targetUnavailable:"Automation run target is no longer available.",remoteSchedulingUnavailable:"Remote-server automation scheduling is not available from this Orca client yet. Run this automation on the remote server or update Orca when durable remote scheduling is available.",projectSetupMissing:"Project is not set up on the selected automation host anymore.",projectSetupNotReady:"Project setup on the selected automation host is {{setupState}}.",targetSetupMismatch:"Automation run target no longer matches the selected project host setup.",repoUnavailable:"Repository for the selected automation host is no longer available.",repoDetached:"Repository is no longer attached to the selected automation host.",projectPathChanged:"Project path for the selected automation host has changed.",automationChanged:"The automation changed before this run could launch.",destinationChanged:"The automation destination changed before this run could launch.",hooksReviewBlocked:'The agent is waiting for someone to review new or changed hooks ("Hooks need review"). Open this run and trust them, or remove them. Scheduled runs keep going and succeed once nothing needs review.',agentNeverStarted:"Automation agent never started after the prompt was submitted.",agentNoCompletion:"Automation agent did not report completion.",agentInterrupted:"The agent was interrupted before it finished this run.",agentStoppedOnError:"{{agent}} stopped on an error before it finished this run.",watchTimedOut:"Orca stopped watching this run after 6h without a completion signal.",agentDidNotReceiveQueuedPrompt:"{{agent}} did not receive this queued prompt. Open the chat before running again.",agentCouldNotConfirmPromptOpenChatRunningItAgain:"{{agent}} could not confirm this run's prompt. Open the chat before running it again.",agentCouldNotConfirmPromptOpenChat:"{{agent}} could not confirm this run's prompt. Open the chat before running again.",agentCouldNotConfirmPromptOpenRun:"{{agent}} could not confirm this run's prompt. Open the run before trying again.",agentInterruptedOpenChat:"{{agent}} was Interrupted. Open the chat or run the automation again.",agentDidNotComplete:"{{agent}} did not complete this run. Open the chat and try again.",agentDidNotStartSlept:"{{agent}} did not start (the machine may have slept or startup timed out), so it never received this run's prompt. Run the automation again.",agentResultNotRecorded:"Orca restarted before this run's result was recorded. Open {{agent}}'s chat to see how it ended.",agentCommandMissing:"Automation agent did not start; this host could not run its command ({{missingCommandLine}}).",agentNoResultWithin6h:"{{agent}} did not report a result within 6 hours. Open the chat before running again.",agentUnconfirmedAfterRestart:"{{agent}} could not confirm this run after Orca restarted. Open its workspace before running again.",agentStoppedReporting:"{{agent}} stopped reporting this run's result. Open the chat before running again.",runCancelled:"Cancelled before Orca saw it finish.",wslDistroStopped:"The WSL distro {{distro}} is stopped, so this scheduled run did not start it. Start the distro or use Run now; later runs go ahead while it runs.",wslBridgeOffline:"Projects in {{distro}} opened from Windows are offline. Move them to the {{distro}} host, or remove them from Orca. If {{distro}} uses WSL 1, convert it first: {{command}}",wslBridgeOfflineDrive:"Windows-drive projects opened through {{distro}} are offline. Open them at their Windows drive path, or remove them from Orca.",wslBridgeOfflineDriveWorkspace:"This workspace is inside {{distro}}, which Orca no longer opens from Windows. Remove it from Orca (its files stay in {{distro}}), or open it from a WSL terminal.",botsOff:"Bots are turned off in Settings, so Orca skipped this run.",botsOffByTeam:"Bots are turned off by your team, so Orca skipped this run.",botMissing:"The bot this automation runs as no longer exists.",botFolderMissing:"The bot's folder is no longer available.",botPaused:"{{bot}} is paused, so Orca skipped this run.",earlierRunQueued:"An earlier scheduled run was still waiting to start, so Orca skipped this one.",sessionBusy:"Session busy",precheckDidNotExit:"Precheck did not exit within {{seconds}} s.",newWorkspaceDidNotStart:"The new workspace and its agent did not start within {{seconds}} s.",chatDidNotTakeRun:"The agent's chat did not take this run within {{seconds}} s.",terminalDidNotStart:"The agent's terminal did not start within {{seconds}} s."};var Ir=Ae.runCancelled;var Et="profile_state_automation_runs",Cr="profile_state_automation_runs_meta",Nr="automationRuns";var xr="array";var Lr=1e4,b=e=>typeof e=="string"&&e.length>0;function Re(e,t){if(t)throw new Error(`${e} scan limit exceeded`)}function At(e,t){return{usage_day:e,...Object.fromEntries(t.map(n=>[n,0]))}}function Rt(e,t){let n=At(t.usageDay,Tr);if(e.prepare(`SELECT presence FROM ${Cr} WHERE domain = ?`).get(Nr)?.presence!==xr)return{empty:!0,payload:n};let o=Date.parse(t.usageDay),i=e.prepare(`SELECT 1 FROM ${Et} ORDER BY ordinal DESC LIMIT 1 OFFSET ?`).get(Lr);Re("automation runs",i);let s=e.prepare(`
    SELECT
      json_extract(payload, '$.status') AS status,
      json_extract(payload, '$.errorCode') AS error_code,
      json_extract(payload, '$.error') = ? AS cancelled,
      json_extract(payload, '$.chatSessionId') AS chat,
      json_extract(payload, '$.terminalSessionId') AS session,
      json_extract(payload, '$.terminalPaneKey') AS pane,
      json_extract(payload, '$.terminalPtyId') AS pty,
      json_extract(payload, '$.launchedAt') AS launched,
      json_extract(payload, '$.sessionKind') AS kind
    FROM (
      SELECT payload
      FROM ${Et}
      ORDER BY ordinal DESC
      LIMIT ?
    ) r
    WHERE CASE
      WHEN json_valid(r.payload) THEN
        json_extract(r.payload, '$.createdAt') >= ?
        AND json_extract(r.payload, '$.createdAt') < ?
    END
  `),a=0;for(let l of s.iterate(Ir,Lr,o,o+864e5)){let d=b(l.chat)?"chat":b(l.session)||b(l.pane)||b(l.pty)?"terminal":typeof l.launched!="number"?"prelaunch":l.kind==="chat"?"chat":"terminal",c=l.error_code;if(l.status==="completed")n[`${d}_completed`]++;else if(l.status==="pending"||l.status==="dispatching"||l.status==="dispatched")n[`${d}_open`]++;else{if(l.status!=="dispatch_failed")continue;if(l.cancelled===1||c==="runCancelled")n[`${d}_cancelled`]++;else if(n[`${d}_failed`]++,!b(c))n.failed_missing_code++;else if(Object.hasOwn(Ae,c)){let u=`failed_code_${c}`;n[u]=(n[u]??0)+1}else n.failed_unrecognized_code++}a++}return{empty:a===0,payload:n}}var Dr=2e4,vr=5e3,Js=e=>e==="reply"||e.startsWith("session:")||e.startsWith("terminal:");function Xs(e){if(e!=null&&typeof e!="string")return!1;let t=N(e);return t.kind==="absent"||t.kind==="local"&&t.scope?.kind!=="wsl"}function Wr(e,t){Object.hasOwn(e,t)&&typeof e[t]=="number"&&(e[t]+=1)}function Mr({db:e},t){let n=Number(e.prepare("SELECT julianday(?) AS start").get(t.usageDay)?.start),r=n+1,o=r-1/24,i=At(t.usageDay,kr),s=["SELECT taken_by FROM bot_requests WHERE purpose = 'question' AND message_id = ?","SELECT taken_by FROM question_threads WHERE message_id = ?","SELECT taken_by FROM remote_owned_questions WHERE message_id = ?"].map(u=>e.prepare(u)),a=e.prepare(`
    SELECT
      m.id, m.type, m.delivery_contract,
      m.read, m.delivered_at, m.pointer_enter_pending AS pend, m.jd,
      EXISTS (
        SELECT 1
        FROM structured_mail_sends s
        WHERE s.message_id = m.id
      ) AS res
    FROM (
      SELECT
        id, type, delivery_contract,
        read, delivered_at, pointer_enter_pending,
        julianday(created_at) AS jd
      FROM messages
      ORDER BY sequence DESC
      LIMIT ?
    ) m
    WHERE m.jd < ?
  `),l=!1;for(let u of a.iterate(Dr,o)){if(typeof u.jd=="number"&&u.jd<n){l=!0;break}if(u.delivery_contract!=="current_delivery"||u.type==="heartbeat")continue;i.mail_eligible++;let p=u.read===0;if(i.mail_unread+=p?1:0,u.res===1)i.mail_chat_held++;else if(p){let g=typeof u.pend=="number"&&u.pend>0?"mail_enter_pending":u.delivered_at!==null?"mail_offered_unread":"mail_never_offered";i[g]++}if(u.type==="question"&&typeof u.id=="string"){i.questions_eligible++;let g=new Set(s.map(h=>h.get(u.id)?.taken_by).filter(b)),f=g.size===1?[...g][0]:void 0;u.res!==1&&f&&Js(f)?i.questions_taken++:p&&i.questions_unread_without_taker++}}if(!l){let u=e.prepare("SELECT 0 AS older FROM messages ORDER BY sequence DESC LIMIT 1 OFFSET ?").get(Dr-1);Re("mail",u)}let d=e.prepare(`
    SELECT
      CASE
        WHEN w.state = 'failed' AND d.termination_reason = 'operator_close' THEN 'stopped'
        ELSE w.state
      END AS state,
      CASE
        WHEN d.status = 'circuit_broken' THEN 'circuit_broken'
        WHEN w.stage = 'settled' THEN 'settled_report'
        WHEN w.stage = 'worktree_create' THEN 'worktree_creating'
        ELSE w.stage
      END AS fk
    FROM dispatch_contexts d
    JOIN worker_dispatches w ON w.dispatch_id = d.id
    WHERE d.status NOT IN ('pending', 'dispatched')
      AND julianday(d.completed_at) >= ?
      AND julianday(d.completed_at) < ?
      AND NOT (
        w.stage = 'settled'
        AND d.capability_revoked_at IS NOT NULL
        AND julianday(d.capability_revoked_at) < ?
      )
  `);for(let u of d.iterate(n,r,n))u.state==="failed"?(i.workers_failed++,typeof u.fk=="string"&&Wr(i,`workers_failed_${u.fk}`)):typeof u.state=="string"&&Wr(i,`workers_${u.state}`);if(t.includeWin32Claude){i.win32_claude_terminal_workers=0,i.win32_claude_terminal_brief_fetched=0,i.win32_claude_terminal_readiness_or_input_failed=0;let u=e.prepare(`
      SELECT
        julianday(d.created_at) AS jd, d.brief_fetched_at AS fetched,
        d.host_scope AS host_scope,
        COALESCE(NULLIF(w.agent_terminal_handle, ''), NULLIF(d.assignee_handle, '')) AS handle,
        (
          d.assignee_orca_session_id IS NULL
          AND NOT EXISTS (
            SELECT 1
            FROM federated_dispatches f
            WHERE f.dispatch_id = w.dispatch_id
          )
          AND CASE
            WHEN json_valid(w.start_options) THEN COALESCE(
              NULLIF(trim(json_extract(w.start_options, '$.agent')), ''),
              NULLIF(trim(json_extract(w.start_options, '$.launch.requested.agent')), '')
            )
          END = 'claude'
        ) AS claude,
        (
          w.state = 'failed'
          AND (
            d.termination_reason = 'operator_close'
            OR w.stage IN ('setup_start', 'setup_wait')
          )
        ) AS skip_unfetched,
        (
          w.state = 'failed'
          AND d.termination_reason IS NOT 'operator_close'
          AND w.stage IN ('agent_readiness', 'dispatch_input')
        ) AS ri_failed
      FROM (
        SELECT dispatch_id, state, stage, agent_terminal_handle, start_options
        FROM worker_dispatches
        ORDER BY rowid DESC
        LIMIT ?
      ) w
      JOIN dispatch_contexts d ON d.id = w.dispatch_id
      WHERE julianday(d.created_at) < ?
    `),p=!1;for(let g of u.iterate(vr,o)){if(typeof g.jd=="number"&&g.jd<n){p=!0;break}g.claude===1&&!(g.skip_unfetched===1&&!b(g.fetched))&&b(g.handle)&&!lt(g.handle)&&!g.handle.startsWith("orca_session_id:")&&Xs(g.host_scope)&&(i.win32_claude_terminal_workers++,i.win32_claude_terminal_brief_fetched+=b(g.fetched)?1:0,i.win32_claude_terminal_readiness_or_input_failed+=g.ri_failed===1?1:0)}if(!p){let g=e.prepare("SELECT 0 AS older FROM worker_dispatches ORDER BY rowid DESC LIMIT 1 OFFSET ?").get(vr-1);Re("Windows workers",g)}}return{empty:!Object.values(i).some(u=>typeof u=="number"&&u>0),payload:i}}function Fr(e){return e instanceof Error?e.message:String(e)}on("orca-orchestration-reader");var Ys=5e3,Qs=-16384,$=null,kt=new oe;function Hr(e){return new zt(e,{readonly:!0,fileMustExist:!0,timeout:Ys})}function Vs(e){if($?.path!==e){Te();let t=Hr(e);t.pragma(`cache_size = ${Qs}`),$={path:e,connection:{db:t}}}return $.connection}function Ur(e){let t=e.read==="automationRunsDailyOutcomes",n=null;try{t&&(n=Hr(e.path));let r=n?{db:n}:Vs(e.path);r.db.exec("BEGIN");try{return{id:e.id,ok:!0,value:Zs(r,e)}}finally{r.db.exec("COMMIT")}}catch(r){return t||Te(),{id:e.id,ok:!1,error:Fr(r)}}finally{try{n?.close()}catch{}}}function Zs(e,t){switch(t.read){case"peerWorkerReportPage":return sn(e,t.args);case"consumedWorkerReports":return an(e,t.args);case"connectorWorkerCandidates":return Un(e,t.args.sessionIds,t.args.now);case"workerTerminalListPage":return $n(e,t.args);case"workerReportWaitRows":return qn(e,t.args.runId);case"workerCreatedWorktrees":return Gn(e,t.args.worktreeIds);case"botOrchestrationRows":return zn(e,t.args.worktreeIds);case"dispatchesCreatedByAny":return he(e,t.args.creators,t.args.recentLimit);case"dispatchWorkerListing":return ur(e,t.args);case"dispatchWorkerRows":return _e(e,t.args.dispatchIds,{structuredHandlesToFetch:t.args.structuredHandles,compactTasks:!0});case"workerLineageRows":return pr(e,t.args.dispatchIds);case"serverOwnedWorkerRows":return fr(e,t.args.dispatchIds);case"workerAttentionInputs":return H(e,t.args.dispatchIds);case"linkedWorkerPrints":return mr(e,t.args.kept);case"linkedWorkerReportsAndReasons":return{reports:gr(e,t.args.reportDispatchIds),reasons:_r(e,t.args.reasonDispatchIds)};case"botItemCommentMail":{let n=e.db.prepare("SELECT to_handle, read FROM messages WHERE id = ?").get(t.args.messageId);return typeof n?.to_handle=="string"?{to_handle:n.to_handle,read:Number(n.read)}:null}case"inboxReply":return Ar(e,t.args);case"mailboxesHoldingMail":return Rr(e,t.args);case"orchestrationDailyOutcomes":return Mr(e,t.args);case"automationRunsDailyOutcomes":return Rt(e.db,t.args)}}function Te(){kt.clear();let e=$;$=null;try{e?.connection.db.close()}catch{}}var ke=Pr.parentPort;ke&&(ke.on("message",e=>{kt.clear(),ke.postMessage(Ur(e)),kt.schedule(()=>$?.connection.db??null)}),ke.on("close",Te));0&&(module.exports={closeOrchestrationReader,handleOrchestrationRead});
