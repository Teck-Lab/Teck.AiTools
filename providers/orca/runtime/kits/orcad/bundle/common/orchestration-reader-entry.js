var __orcadModuleUrl = require("node:url").pathToFileURL(__filename).href;
var Ze=Object.defineProperty;var Ti=Object.getOwnPropertyDescriptor;var wi=Object.getOwnPropertyNames;var Oi=Object.prototype.hasOwnProperty;var bi=(e,t)=>{for(var n in t)Ze(e,n,{get:t[n],enumerable:!0})},yi=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of wi(t))!Oi.call(e,o)&&o!==n&&Ze(e,o,{get:()=>t[o],enumerable:!(r=Ti(t,o))||r.enumerable});return e};var Ni=e=>yi(Ze({},"__esModule",{value:!0}),e);var Mc={};bi(Mc,{closeOrchestrationReader:()=>Ve,handleOrchestrationRead:()=>Ri,readFollowUpLineageIds:()=>Ai});module.exports=Ni(Mc);var Si=require("node:worker_threads");var In=require("node:fs"),Cn=require("node:path");var Oe=class{readBigInts;constructor(t=!1){this.readBigInts=t}row(t){if(!this.readBigInts)for(let n in t){if(!Object.hasOwn(t,n))continue;let r=t[n];typeof r=="bigint"&&(t[n]=this.integer(r))}return t}result(t){return{changes:this.integer(t.changes,!1),lastInsertRowid:this.integer(t.lastInsertRowid,!1)}}integer(t,n=!0){if(this.readBigInts)return BigInt(t);let r=Number(t);if(!Number.isSafeInteger(r)){if(!n)return BigInt(t);throw new RangeError("SQLite integer cannot be represented safely as a JavaScript number")}return r}};function on(e){let t=0;for(let n of e)typeof n=="string"?t+=Buffer.byteLength(n):ArrayBuffer.isView(n)&&(t+=n.byteLength);return t}var be=0,ln=8,un=16,pn=32,_n=un+pn,gn=224,Uc=_n+gn,de,sn,an,dn,ye=0;function cn(e,t,n,r,o){let i=Math.min(r.length,n-1),a=o?r.length-i:0;for(let s=0;s<i;s+=1){let c=r.charCodeAt(a+s);e[t+s]=c>126||c<32?63:c}e[t+i]=0}function mn(){return de!==void 0}function et(e,t,n,r){if(!de)return;let{sequence:o,view:i,bytes:a}=de;Atomics.store(o,be,++ye),i.setFloat64(ln,n,!0),e!==sn&&(cn(a,un,pn,e,!1),sn=e),(t!==an||r!==dn)&&(cn(a,_n,gn,t,r),an=t,dn=r),Atomics.store(o,be,++ye)}function fn(){if(!de)return;let{sequence:e,view:t}=de;Atomics.store(e,be,++ye),t.setFloat64(ln,0,!0),Atomics.store(e,be,++ye)}var Ii=performance.timeOrigin,hn=!1,Ci=!1,z=8,tt=Array.from({length:z},()=>""),nt=Array.from({length:z},()=>""),Sn=Array.from({length:z},()=>0),En=Array.from({length:z},()=>-1),N=0,Li="",xi="",Di=0,vi=-1,rt=0,Wi,Rn=0;function An(){if(typeof process.threadCpuUsage!="function")return-1;let{user:e,system:t}=process.threadCpuUsage();return(e+t)/1e3}var kn=-2,Mi="fd";function J(e,t){if(!hn&&!mn())return kn;let n=performance.now();if(N<z){let r=N-1,o=t===Mi&&r>=0&&ot(tt[r])?nt[r]:t,i=Ii+n;tt[N]=e,nt[N]=o,Sn[N]=i,En[N]=Ci?An():-1,et(e,o,i,ot(e))}return N+=1,n}function X(e,t,n){if(e===kn)return;N-=1;let r=N>=0&&N<z?En[N]:-1;if(N===0)fn();else if(N<z){let o=N-1,i=tt[o];et(i,nt[o],Sn[o],ot(i))}if(hn){let o=performance.now(),i=o-Math.max(e,Rn);if(i>0&&i>rt){let a=r>=0?An():-1,s=r>=0&&a>=0?Math.max(0,a-r):void 0;Fi(t,n,e,o,s)}}}function Fi(e,t,n,r,o){let i=r-Math.max(n,Rn);i>0&&i>rt&&(Li=e,xi=t,Di=n,vi=r-n,rt=i,Wi=o)}function ot(e){return e==="fsync"||e.startsWith("fs.")||e.startsWith("child_process.")}var it=64*1024,F="bun"in process.versions;function Ne(e){let t=e.length;if(t===0)return!1;let n=0,r=0;for(let o=0;o<t;o+=1){let i=e[o];if(typeof i=="string"?n+=i.length:typeof i=="object"&&i!==null&&ArrayBuffer.isView(i)&&(r+=i.byteLength),r+n>it)return!0}return r+3*n>it&&on(e)>it}function Pi(e,t){switch(t.length){case 0:return e.all();case 1:return e.all(t[0]);case 2:return e.all(t[0],t[1]);case 3:return e.all(t[0],t[1],t[2]);default:return e.all(...t)}}function Hi(e,t){switch(t.length){case 0:return e.get();case 1:return e.get(t[0]);case 2:return e.get(t[0],t[1]);case 3:return e.get(t[0],t[1],t[2]);default:return e.get(...t)}}function Ui(e,t){switch(t.length){case 0:return e.run();case 1:return e.run(t[0]);case 2:return e.run(t[0],t[1]);case 3:return e.run(t[0],t[1],t[2]);default:return e.run(...t)}}function $i(e,t){switch(t.length){case 0:return e.iterate();case 1:return e.iterate(t[0]);case 2:return e.iterate(t[0],t[1]);case 3:return e.iterate(t[0],t[1],t[2]);default:return e.iterate(...t)}}function Tn(e){return!!(e&&typeof e=="object"&&"code"in e&&e.code==="ERR_INVALID_STATE")}function B(e){try{e?.close?.()}catch(t){if(!Tn(t))throw t}}function Bi(e){try{e?.return?.()}catch(t){if(!Tn(t))throw t}}var Ie=class{constructor(t,n,r="",o=!1){this.owner=t;this.sql=n;this.database=r;this.dbDefaultReadBigInts=o;this.integers=new Oe(o);let i=F?o:!0;this.nativeReadBigInts=i,this.statement=this.prepareStatement(i)}owner;sql;database;dbDefaultReadBigInts;integers;statement;nativeReadBigInts;activeIterators=0;pendingClose;prepareStatement(t){let n=this.owner.prepareRaw(this.sql);return t!==this.dbDefaultReadBigInts&&n.setReadBigInts(t),n}activeStatement(t){let n=this.statement;return n===void 0?(n=this.prepareStatement(t),this.statement=n,this.nativeReadBigInts=t):this.nativeReadBigInts!==t&&(n.setReadBigInts(t),this.nativeReadBigInts=t),n}all(...t){this.owner.noteQueryActivity();let n=J(this.database,this.sql),r=F?this.integers.readBigInts:!0,o,i;try{let a=Ne(t)||this.activeIterators>0?i=this.prepareStatement(r):this.activeStatement(r);o=Pi(a,t)}finally{i!==void 0&&B(i),X(n,this.database,this.sql)}if(!F&&!this.integers.readBigInts)for(let a=0;a<o.length;a+=1)this.integers.row(o[a]);return o}get(...t){this.owner.noteQueryActivity();let n=J(this.database,this.sql),r=F?this.integers.readBigInts:!0,o,i;try{let a=Ne(t)||this.activeIterators>0?i=this.prepareStatement(r):this.activeStatement(r);o=Hi(a,t)}finally{i!==void 0&&B(i),X(n,this.database,this.sql)}return F||o===void 0?o:this.integers.row(o)}run(...t){this.owner.noteQueryActivity();let n=J(this.database,this.sql),r=!F||this.owner.hasOverriddenWriteMetadataFunctions(),o=r?!0:this.integers.readBigInts,i;try{let a=Ne(t)||this.activeIterators>0?i=this.prepareStatement(o):this.activeStatement(o),s=Ui(a,t);return r?this.integers.result(s):o||Number.isSafeInteger(s.changes)&&Number.isSafeInteger(s.lastInsertRowid)?s:this.integers.result(this.owner.readExactWriteMetadata())}finally{i!==void 0&&B(i),X(n,this.database,this.sql)}}*iterate(...t){this.owner.noteQueryActivity();let n=F?this.integers.readBigInts:!0,r,o,i,a=!1;try{let s=Ne(t)||this.activeIterators>0?o=this.prepareStatement(n):i=this.activeStatement(n);i&&(this.activeIterators+=1),r=$i(s,t),t.length=0;let c=n;for(;;){F&&c!==this.integers.readBigInts&&(c=this.integers.readBigInts,s.setReadBigInts(c),s===this.statement&&(this.nativeReadBigInts=c));let d=J(this.database,this.sql),l;try{l=r.next()}finally{X(d,this.database,this.sql)}if(l.done){a=!0;break}yield F?l.value:this.integers.row(l.value)}}finally{try{a||Bi(r)}finally{if(r=void 0,o!==void 0&&B(o),i&&(this.activeIterators-=1,this.activeIterators===0&&this.pendingClose)){let s=this.pendingClose;this.pendingClose=void 0;for(let c of s)B(c)}t.length=0}}}setReadBigInts(t){this.integers.readBigInts=t}close(t=!1){let n=this.statement;if(this.statement=void 0,t){if(n!==void 0&&B(n),this.pendingClose){let r=this.pendingClose;this.pendingClose=void 0;for(let o of r)B(o)}return}if(n){if(this.activeIterators>0){(this.pendingClose??=[]).push(n);return}B(n)}}};var qi=/\(\s*\*\s*\)/g,Ki=/^\s*PRAGMA\b/i,ji=/^\s*PRAGMA\s+(?:[A-Za-z_][A-Za-z0-9_]*\.)?(?:data_version|schema_version|user_version|freelist_count|page_count|journal_mode)\s*;?\s*$/i;function st(e){return Ki.test(e)?ji.test(e):!e.replace(qi,"").includes("*")}function at(){return typeof process.getBuiltinModule=="function"?process.getBuiltinModule("node:sqlite"):void 0}function wn(e,t){return typeof e=="object"&&e!==null&&typeof Reflect.get(e,t)=="function"}function Gi(e){return wn(e,"DatabaseSync")}function On(){let e=at();if(!Gi(e))throw new Error("node:sqlite is unavailable in this Node.js runtime");return e.DatabaseSync}function bn(e){return wn(e,"backup")}function yn(){typeof Bun<"u"&&typeof Bun.gc=="function"&&Bun.gc(!0)}var zi=256,Ji=/^\s*shrink_memory\b/i,Xi=/\b(?:ALTER|CREATE|DROP|REINDEX|VACUUM|ATTACH|DETACH)\b/i,Nn="bun"in process.versions,dt=class{db;readOnly;readBigInts;statementCache=new Map;lastPreparedSql;lastPreparedStmt;lastQueryAt=0;activityTrackingSuppressedDepth=0;activityListener=null;writeMetadataFunctionsOverridden=!1;label;noteQueryActivity(){this.activityTrackingSuppressedDepth===0&&(this.lastQueryAt=Date.now(),this.activityListener?.())}prepareRaw(t){return this.db.prepare(t)}hasOverriddenWriteMetadataFunctions(){return this.writeMetadataFunctionsOverridden}readExactWriteMetadata(){let t=this.prepareRaw("SELECT changes() AS changes, last_insert_rowid() AS lastInsertRowid");try{t.setReadBigInts(!0);let n=t.get(),r=n?.changes,o=n?.lastInsertRowid;return{changes:typeof r=="bigint"||typeof r=="number"?r:0,lastInsertRowid:typeof o=="bigint"||typeof o=="number"?o:0}}finally{try{t.close?.()}catch{}}}constructor(t,n={}){this.label=(0,Cn.basename)(String(t));let r=n.readonly===!0||n.foreignReadOnly===!0;if(this.readOnly=r,this.readBigInts=n.readBigInts===!0,n.fileMustExist&&t!==":memory:"&&!(0,In.existsSync)(t))throw new Error(`SQLite database does not exist: ${String(t)}`);let o=On();if(this.db=new o(t,{readOnly:r,...n.readBigInts?{readBigInts:!0}:{},timeout:n.timeout,...n.foreignReadOnly?{defensive:!0,limits:{attach:0}}:{}}),n.foreignReadOnly)try{this.applyPragma("query_only = ON"),this.applyPragma("trusted_schema = OFF")}catch(i){throw this.db.close(),i}}clearStatementCache(t=!1){for(let n of this.statementCache.values())try{n.close?.(t)}catch{}this.statementCache.clear(),this.lastPreparedSql=void 0,this.lastPreparedStmt=void 0}get lastActivityAt(){return this.lastQueryAt}onActivity(t){this.activityListener=t}withoutActivityTracking(t){this.activityTrackingSuppressedDepth+=1;try{return t()}finally{this.activityTrackingSuppressedDepth-=1}}exec(t){this.noteQueryActivity(),Xi.test(t)&&this.clearStatementCache();let n=J(this.label,t);try{this.db.exec(t)}finally{X(n,this.label,t)}}function(t,n){let r=t.toLowerCase();(r==="changes"||r==="last_insert_rowid")&&(this.writeMetadataFunctionsOverridden=!0),this.db.function(t,n)}prepare(t){if(t===this.lastPreparedSql&&this.lastPreparedStmt!==void 0)return this.lastPreparedStmt;let n=this.statementCache.get(t);if(n)return this.statementCache.delete(t),this.statementCache.set(t,n),this.lastPreparedSql=t,this.lastPreparedStmt=n,n;let r=new Ie(this,t,this.label,this.readBigInts);if(st(t)){if(this.statementCache.size>=zi){let o=this.statementCache.keys().next().value;if(o!==void 0){let i=this.statementCache.get(o);this.statementCache.delete(o),this.lastPreparedSql===o&&(this.lastPreparedSql=void 0,this.lastPreparedStmt=void 0);try{i?.close?.()}catch{}}}this.statementCache.set(t,r),this.lastPreparedSql=t,this.lastPreparedStmt=r}return r}pragma(t,n){return Ji.test(t)?this.withoutActivityTracking(()=>(this.db.isTransaction||this.clearStatementCache(),this.applyPragma(t,n))):this.applyPragma(t,n)}applyPragma(t,n){let r=`PRAGMA ${t}`,o=st(r),i=this.prepare(r);try{if(n?.simple){let a=i.get();return a?Object.values(a)[0]:void 0}return i.all()}finally{o||i.close?.()}}get isTransaction(){return this.db.isTransaction}async backup(t,n){if(this.db.isTransaction)throw new Error("SQLite backup requires an idle database connection");let r=at();if(!bn(r))throw new Error("Asynchronous SQLite backup is unavailable in this Node.js runtime");await r.backup(this.db,t,n??{})}close(){if(this.activityListener=null,this.clearStatementCache(!0),Nn&&!this.readOnly)try{this.applyPragma("busy_timeout = 0"),this.applyPragma("wal_checkpoint(TRUNCATE)")}catch{}Nn&&yn(),this.db.close()}},Ln=dt;function Yi(e){typeof e!="number"&&e.unref?.()}var Ce=class{constructor(t=3e4){this.delayMs=t;this.quietWindowMs=t}delayMs;timer=null;lastActivityAt=0;scheduledFireAt=0;quietWindowMs;getDb=null;clear(){this.getDb=null,this.scheduledFireAt=0,this.timer!==null&&(clearTimeout(this.timer),this.timer=null)}noteActivity(t){this.timer===null&&this.schedule(t)}schedule(t,n=this.delayMs){let r=Date.now();this.getDb=t,this.lastActivityAt=r;let o=Math.max(0,n),i=this.timer===null||o<=0||this.quietWindowMs<=0&&o>0||r+o<this.scheduledFireAt;this.quietWindowMs=o,i&&(this.timer!==null&&(clearTimeout(this.timer),this.timer=null),this.arm(o,r))}arm(t,n=Date.now()){this.scheduledFireAt=n+t,this.timer=setTimeout(()=>{this.timer=null,this.scheduledFireAt=0;let r=this.getDb;if(!r)return;let o=r();if(!o){this.getDb=null;return}let i=Date.now(),a=Math.max(this.lastActivityAt,o.lastActivityAt??0),s=this.quietWindowMs-(i-a);if(s>0){this.arm(Math.min(s,this.quietWindowMs),i);return}if(this.getDb=null,!o.isTransaction)try{o.pragma("shrink_memory")}catch{}},t),Yi(this.timer)}};var Hn=require("node:console"),ut=require("node:v8"),T=require("node:worker_threads");var V=require("node:fs"),Qi=256*1024;function xn(e,t){((0,V.statSync)(e,{throwIfNoEntry:!1})?.size??0)>Qi&&(0,V.renameSync)(e,`${e}.1`),(0,V.appendFileSync)(e,`${JSON.stringify(t)}
`)}var Vi=Object.getOwnPropertyDescriptor(Map.prototype,"size")?.get,Zi=Object.getOwnPropertyDescriptor(Set.prototype,"size")?.get,es=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,"byteLength")?.get,ts=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),"byteLength")?.get,ns=Object.getOwnPropertyDescriptor(DataView.prototype,"byteLength")?.get,rs=Map.prototype.entries,os=Set.prototype.values;function Dn(e){let t=0,n=0,r=0,o=0,i=0,a=!1,s=new Set,c=[[e,1]],d=(l,u)=>c.length>=2048||++i>16384?(a=!0,!1):(c.push([l,u]),!0);for(;c.length>0;){if(o>=2048){a=!0;break}o+=1;let[l,u]=c.pop();if(r=Math.max(r,u),typeof l=="string"){n+=l.length;continue}if(l===null||typeof l!="object"){n+=8;continue}if(s.has(l))continue;if(s.add(l),l instanceof ArrayBuffer){n+=Number(es?.call(l)??0);continue}if(ArrayBuffer.isView(l)){n+=Number((l instanceof DataView?ns:ts)?.call(l)??0);continue}if(l instanceof Map){t+=Number(Vi?.call(l)??0);for(let[_,m]of rs.call(l))if(!d(_,u+1)||!d(m,u+1))break;continue}if(l instanceof Set){t+=Number(Zi?.call(l)??0);for(let _ of os.call(l))if(!d(_,u+1))break;continue}if(Array.isArray(l)){t+=l.length,a||=l.length>2048;for(let _=0;_<Math.min(l.length,2048);_+=1){let m=Object.getOwnPropertyDescriptor(l,_);if(m&&"value"in m&&!d(m.value,u+1))break}continue}let p=Object.keys(l);p.length>64&&(t+=p.length,a||=p.length>2048);for(let _ of p){let m=Object.getOwnPropertyDescriptor(l,_);if(m&&"value"in m&&(n+=_.length,!d(m.value,u+1)))break}}return{kind:is(e),items:t,bytes:n,depth:r,truncated:a}}function vn(e){return e.bytes>=16777216||e.items>=5e4||e.depth>=100||e.truncated&&(e.bytes>=4194304||e.items>=1e4)}function is(e){if(e===null||typeof e!="object")return typeof e;for(let t of["type","kind","command","op"]){let n=Object.getOwnPropertyDescriptor(e,t)?.value;if(typeof n=="string")return n.slice(0,64)}return"object"}function Wn(e){if(process.platform==="linux"){if(e==="orca-journal-sql-reader")return"orca-journal-rd";if(e==="orca-journal-sql-writer")return"orca-journal-wr"}return e}var ss="orca.worker-send-ledger.v1",as="orca.worker-large-send-log.v1";var pt=process.versions.bun!==void 0,Un="orca.utility-worker-stderr-console";function ds(){T.isMainThread&&(0,T.setEnvironmentData)(Un,!0),globalThis.console=new Hn.Console(process.stderr)}pt&&!T.isMainThread&&(0,T.getEnvironmentData)(Un)&&ds();var cs=48,ct=192,ce=40,ls=0,us=4,Mn=8,ps=16,_s=24,gs=32,Fn=40,ms=48,fs=56,$n=64,Bn=$n+ce,qn=Bn+ce,Pn=qn+ce;function hs(){let e=(0,T.getEnvironmentData)(ss);return e instanceof SharedArrayBuffer?e:void 0}function Ss(e){return(e*ct+ls)/4}function lt(e,t,n){for(let r=0;r<ce;r+=1){let o=r<ce-1&&r<n.length?n.charCodeAt(r):0;e.setUint8(t+r,o>126||o<32&&o!==0?63:o)}}function Es(e,t){let n=new Int32Array(e);for(let r=0;r<cs;r+=1)if(Atomics.compareExchange(n,Ss(r),0,t)===0)return r}function Kn(e){let t=T.parentPort,n=hs();if(T.isMainThread||!t||!n)return;let r=Es(n,T.threadId);if(r===void 0)return;let o=new DataView(n,r*ct,ct),i=Rs(e);lt(o,$n,i);let a=(0,T.getEnvironmentData)(as),s=t.postMessage;Object.defineProperty(t,"postMessage",{configurable:!0,writable:!0,value:(...c)=>{try{let d=Dn(c[0]);As(o,d),typeof a=="string"&&vn(d)&&ks(a,i,d)}catch{}s.call(t,...c)}})}function Rs(e){return T.threadName===Wn(e)?e:typeof T.threadName=="string"&&T.threadName.startsWith("orca")?T.threadName:e}function As(e,t){e.setFloat64(Mn,e.getFloat64(Mn,!0)+1,!0),e.setFloat64(ps,Date.now(),!0),e.setFloat64(_s,t.bytes,!0),e.setFloat64(Pn,e.getFloat64(Pn,!0)+t.bytes,!0),e.setFloat64(gs,t.items,!0),e.setInt32(us,t.depth,!0),e.setInt32(fs,t.truncated?1:0,!0),lt(e,Bn,t.kind),t.bytes>e.getFloat64(Fn,!0)&&(e.setFloat64(Fn,t.bytes,!0),lt(e,qn,t.kind)),pt||e.setFloat64(ms,(0,ut.getHeapStatistics)().used_heap_size,!0)}function ks(e,t,n){xn(e,{at:new Date().toISOString(),pid:process.pid,role:t,threadId:T.threadId,...n,heapUsedMB:pt?0:Math.round((0,ut.getHeapStatistics)().used_heap_size/2**20)})}var Ts=`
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
   ORDER BY u.dispatch_id, u.message_id`;function jn(e,{peer:t,cursor:n,limit:r}){let o=e.db.prepare(`WITH page AS (
        SELECT dispatch_id, message_id FROM unread_worker_report_dispatches
         WHERE (dispatch_id, message_id) > (?, ?)
         ORDER BY dispatch_id, message_id LIMIT ?
      ) ${Ts}`).all(n?.dispatchId??"",n?.messageId??"",r,t),i=[];for(let c of o)c.sequence!==null&&i.push({dispatchId:String(c.dispatch_id),messageId:String(c.message_id),conversationId:String(c.conversation_id),homeRunId:String(c.home_run_id),peerRunId:String(c.run_id),sequence:Number(c.sequence)});let a=o.at(-1),s=a&&o.length===r?{dispatchId:String(a.dispatch_id),messageId:String(a.message_id)}:void 0;return{reports:i,next:s}}function Gn(e,{pin:t,reports:n}){let r=e.db.prepare(`SELECT 1 FROM messages m
       JOIN message_dispatch_provenance p ON unlikely(p.message_id = m.id)
       JOIN remote_dispatches d ON unlikely(d.dispatch_id = p.dispatch_id)
       JOIN remote_run_links l ON unlikely(l.conversation_id = d.conversation_id)
      WHERE unlikely(m.id = ?) AND +p.dispatch_id = ?
        AND d.conversation_id = ? AND d.run_id = ?
        AND d.environment_id = ? AND m.run_id = d.run_id AND m.to_handle = 'run:' || d.run_id
        AND m.read = 1 AND m.type = 'worker_done' AND m.delivery_contract <> 'audit_only'
        AND l.run_id = d.run_id AND l.environment_id = d.environment_id AND l.state = 'open'
        AND l.peer_run_id = ? AND l.last_imported_sequence >= ?
        AND l.peer_fingerprint = ? AND l.home_fingerprint = ?`);return n.filter(o=>r.get(o.messageId,o.dispatchId,o.conversationId,o.homeRunId,t.environment_id,o.peerRunId,o.sequence,t.peer_fingerprint,t.home_fingerprint))}function Y(e,t){if(t<=0)return"";if(e.length<=t)return e;let n=zn(e.charCodeAt(t-1))?t-1:t;return e.slice(0,n)}function zn(e){return e>=55296&&e<=56319}var Os=280,Le=50;function xe(e){let t=e;try{let r=JSON.parse(e);if(r&&typeof r=="object"){let o="subject"in r?r.subject:null,i="body"in r?r.body:null;t=typeof i=="string"&&i.trim()?i:typeof o=="string"?o:""}}catch{}return Y(t.trim(),Os)||null}function bs(e){return e==null||e==="unsupervised"}function _t(e){let{attemptOutcome:t,workerState:n,dispatchStatus:r}=e;return n==="stopped"&&t!=="succeeded"&&t!=="failed"?"stopped":t&&t!=="outcome_unknown"?t:n==="succeeded"?"succeeded":n==="failed"||r==="failed"||r==="circuit_broken"?"failed":r==="completed"&&bs(n)?"succeeded":r==="pending"||r==="dispatched"?"in_progress":t??"in_progress"}function ys(e){let t=new Map;for(let n of e){let r=t.get(n.facet);(!r||r.sequence<n.sequence)&&t.set(n.facet,n)}return t}function Ns(e){return e.authorityClock==="execution"?e.executionReceivedAt??null:e.homeReceivedAt}function Is(e,t,n){if(!e)return{status:"never"};let r=Ns(e),o=e.authorityClock==="execution"?t.execution:t.home;if(r===null||o===void 0)return{status:"unverifiable",clock:e.authorityClock};if(r-o>5e3)return{status:"future",clock:e.authorityClock,observedAt:r};let i=Math.max(0,o-r);return{status:i<=n?"fresh":"stale",clock:e.authorityClock,observedAt:r,ageMs:i}}function Cs(e,t,n){let r=Is(e,t,n);if(!e)return{status:"unverifiable",reason:"never observed",freshness:r};let o=e.payload;return o.status==="exited"?{status:"exited",freshness:r}:o.status==="unverifiable"?{...o,freshness:r}:r.status!=="fresh"?{status:"unverifiable",reason:`live observation is ${r.status}`,freshness:r}:{...o,freshness:r}}function Ls(e){return e.processTurn?.turn==="finished"||e.processTurn?.process==="stopped"||e.liveness.status==="exited"?{outcome:"finished_unverified",source:"observation",reason:"execution finished without an accepted worker report"}:e.liveness.status==="live"?{outcome:"in_progress",source:"observation",reason:null}:{outcome:"outcome_unknown",source:"none",reason:"execution outcome is unverified"}}function xs(e){return e?.status==="accepted"?e.outcome:null}function Jn(e){let t=ys(e.facts),n=t.get("process_turn")?.payload,r=t.get("artifact_git")?.payload,o=t.get("worker_report")?.payload,i=t.get("coordinator_ack")?.payload,a=Cs(t.get("liveness"),e.authorityNow,e.freshAfterMs??6e4),s=xs(o??null),c=t.get("outcome")?.payload,d=Ls({processTurn:n??null,liveness:a}),l=s??c?.outcome??d.outcome,u=s?"worker_report":c?"additive_fact":d.source,p=s?null:c?.reason??d.reason,_=e.activeSibling??!1;return{dispatchId:e.dispatchId,taskId:e.taskId,outcome:l,taskOutcome:_&&l!=="in_progress"?"outcome_unknown":l,outcomeSource:u,outcomeReason:p,activeSibling:_,processTurn:n??null,artifactGit:r??null,workerReport:o??null,coordinatorAcknowledgment:i??null,liveness:a}}var D=class extends Error{code;data;constructor(t,n,r){super(n),this.name="OrchestrationError",this.code=t,this.data=r}};var Ds=["id","objective","home_database","coordinator_handle","coordinator_pane_key","coordinator_orca_session_id","coordinator_orca_session_id_generation","consumer_generation","legacy","created_at","updated_at"],gt=["id","run_id","parent_id","created_by_terminal_handle","created_by_pane_key","created_by_process_incarnation","created_by_run_generation","task_title","display_name","spec","status","deps","result","created_at","completed_at"],mt=["id","run_id","task_id","contract_version","launch_token_hash","assignee_handle","assignee_pane_key","assignee_orca_session_id","capability_hash","process_incarnation","capability_revoked_at","retry_of_dispatch_id","creator_dispatch_id","creator_handle","creator_pane_key","creator_orca_session_id","host_scope","status","failure_count","last_failure","termination_reason","depth","consumer_generation","dispatched_at","completed_at","created_at","last_heartbeat_at","progress_note","progress_updated_at","follow_up_of_dispatch_id","follow_up_mail_at","creator_turn_source","creator_answer_delivery_id","origin_ref","for_message_id","chat_lineage","handoff_message_id","brief_fetched_at","brief_context","acts_for","starter_person"],ft=["dispatch_id","runtime_epoch","state","stage","worktree_id","agent_terminal_handle","setup_state","effects","residual_resources","start_options","last_error","created_at","updated_at"],le=["id","origin_dispatch_id","owner_dispatch_id","prior_owner_dispatch_ids","worktree_id","terminal_handle","pane_key","process_incarnation","endpoint_id","endpoint_incarnation","host_scope","ownership_state","release_state","retained_reason","release_requested_at","release_completed_at","release_error","recovery_attempt_count","last_recovery_at","archive_source","archive_status","auto_release_at","auto_release_dispatch_id","created_at","updated_at","resume_session"],vs=["id","dispatch_id","task_id","sequence","authority_id","authority_clock","facet","payload","source_observed_at","execution_received_at","home_received_at","created_at"],Ws=["home_run_id","dispatch_id","task_id","home_peer_fingerprint","protocol_version","runtime_epoch","capability_hash","pane_key","process_incarnation","state","stage","worktree_id","terminal_handle","setup_state","effects","residual_resources","to_worker_imported_sequence","depth","consumer_generation","last_error","created_at","updated_at"];function I(e,t){return e.map(n=>t?`${t}.${n}`:n).join(", ")}var Sl=I(Ds),ht=I(mt),Xn=I(ft),P=I(le),St=I(vs),El=I(Ws);function v(){return e=>I(e)}var Yn=v()(["id","run_id","delivery_contract","from_handle","to_handle","subject","body","type","priority","thread_id","payload","read","sequence","created_at","delivered_at","sender_pane_key","answer_sender_snapshot","reply_to","whole_offer_operation_id","pointer_enter_pending","pointer_pty_id","pointer_process_incarnation"]),Rl=v()(["id","run_id","mailbox_handle","consumer_generation","message_ids","status","created_at","acknowledged_at"]),Al=v()(["caller_fingerprint","request_id","method","payload_hash","state","receipt","created_at","updated_at"]),kl=v()(["source_run_id","adopted_run_id","scheduler_state_lost","adopted_at"]),Et=v()(["dispatch_id","environment_id","environment_name","peer_fingerprint","remote_runtime_epoch","protocol_version","remote_worktree_id","remote_terminal_handle","to_home_imported_sequence","to_home_acknowledged_sequence","home_auto_release_at","home_auto_release_state","created_at","updated_at"]);function Qn(e){return{id:e.id,dispatchId:e.dispatch_id,taskId:e.task_id,sequence:e.sequence,authorityId:e.authority_id,authorityClock:e.authority_clock,facet:e.facet,payload:JSON.parse(e.payload),sourceObservedAt:e.source_observed_at,executionReceivedAt:e.execution_received_at,homeReceivedAt:e.home_received_at,createdAt:e.created_at}}function Vn(e,t){return`SELECT 1 FROM dispatch_contexts active
     JOIN worker_dispatches sibling ON sibling.dispatch_id = active.id
     WHERE active.task_id = ${e} AND active.id != ${t}
       AND active.status IN ('pending', 'dispatched')
       AND sibling.state NOT IN ('failed', 'succeeded', 'stopped', 'abandoned')`}var Ms=`(w.state = 'failed'
                AND w.stage IN ('worktree_create', 'released')
                AND w.agent_terminal_handle IS NULL AND d.assignee_handle IS NULL
                AND r.id IS NULL AND w.residual_resources = '[]'
                AND NOT EXISTS (SELECT 1 FROM federated_dispatches f WHERE f.dispatch_id = d.id))`;function Z(e,t){let n=[...new Set(t)];if(n.length===0)return new Map;let r=JSON.stringify(n),o=e.db.prepare(`SELECT d.id AS dispatch_id, d.task_id, d.status AS dispatch_status,
              d.termination_reason, w.state AS worker_state, w.stage AS worker_stage,
              ${Ms} AS never_attached,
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
              EXISTS (${Vn("d.task_id","d.id")}) AS active_sibling
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN tasks t ON t.id = d.task_id AND t.run_id = d.run_id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        WHERE d.id IN (SELECT value FROM json_each(?))`).all(r),i=e.db.prepare(`SELECT ${St} FROM attempt_observation_facts
        WHERE rowid IN (
          SELECT (SELECT rowid FROM attempt_observation_facts
            WHERE dispatch_id = requested.value AND facet = facets.value
            ORDER BY sequence DESC LIMIT 1)
          FROM json_each(?) requested, json_each('["process_turn","artifact_git","worker_report","coordinator_ack","liveness","outcome"]') facets
        )
        ORDER BY dispatch_id, sequence, rowid`).all(r),a=new Map;for(let s of i){let c=a.get(s.dispatch_id)??[];c.push(Qn(s)),a.set(s.dispatch_id,c)}return new Map(o.map(s=>{let c=new Map;for(let d of a.get(s.dispatch_id)??[]){let l=c.get(d.facet);(!l||l.sequence<d.sequence)&&c.set(d.facet,d)}return[s.dispatch_id,{row:s,observations:[...c.values()]}]}))}function Rt(e,t){let{row:n,observations:r}=e;return{outcome:Jn({dispatchId:n.dispatch_id,taskId:n.task_id,facts:r,activeSibling:n.active_sibling===1,authorityNow:{home:t}}).taskOutcome,pendingInput:n.pending_input!==null,...n.pending_input!==null&&{pendingInputSequence:n.pending_input},pendingGuidance:n.pending_guidance===1,pendingApproval:n.pending_approval!==null,...n.pending_approval!==null&&{pendingApprovalSequence:n.pending_approval},terminationReason:n.termination_reason,isRoot:n.parent_task_id===null,workerState:n.worker_state,workerStage:n.worker_stage,dispatchStatus:n.dispatch_status,neverAttached:n.never_attached===1,...n.resource_id===null?{}:{hostScope:n.host_scope,releaseState:n.release_state}}}function Zn(e,t){return new Map([...e].map(([n,r])=>[n,Rt(r,t)]))}var Fs=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/;function ee(e){return!e||!Fs.test(e)?e:`${e.replace(" ","T")}Z`}function pe(e){if(typeof e=="number"&&Number.isFinite(e))return e;if(typeof e!="string")return null;let t=Date.parse(ee(e)??"");return Number.isFinite(t)?t:null}function er(e){return{...e,created_at:ee(e.created_at)??e.created_at,delivered_at:ee(e.delivered_at)}}var _e=["succeeded","failed","stopped","abandoned"],At=new Set(_e),kt=new Set(["completed","failed","circuit_broken"]),Tt=["succeeded","failed"];function tr(e){let{resource:t}=e;return t?t.release_state==="released"?"released":t.release_state==="unknown"?"release_unknown":t.release_state==="requested"||t.release_state==="releasing"?"release_pending":t.ownership_state!=="owned"||t.release_state==="retained"?"retained":e.workerState!=="unsupervised"&&Tt.includes(e.workerState)?"reclaimable":e.workerState!=="unsupervised"&&_e.includes(e.workerState)?"retained":"active":e.agentTerminalHandle?"retained":null}var wt="release_state = 'retained' AND retained_reason = 'user_kept'";var nr="auto_release_at IS NOT NULL AND auto_release_dispatch_id = owner_dispatch_id AND ownership_state = 'owned' AND release_state = 'not_requested'";function Ps(e){let t="COALESCE(w.created_at, d.created_at)",n=[],r=[];return e.runId&&(n.push("d.run_id = ?"),r.push(e.runId)),e.snapshot&&("databaseId"in e.snapshot?(n.push("d.rowid <= ?"),r.push(e.snapshot.databaseId)):(n.push(`(${t} < ? OR (${t} = ? AND d.id <= ?))`),r.push(e.snapshot.createdAt,e.snapshot.createdAt,e.snapshot.dispatchId))),{where:n,values:r}}var ge=`(SELECT f.id FROM dispatch_contexts f
   WHERE r.id IS NULL AND f.follow_up_of_dispatch_id = d.id
     AND f.process_incarnation = d.process_incarnation AND f.host_scope IS d.host_scope)`,me=`${ge} IS NOT NULL`,Hs=`CASE
  WHEN r.id IS NULL THEN
    CASE
      WHEN NULLIF(COALESCE(w.agent_terminal_handle, d.assignee_handle), '') IS NOT NULL
        AND NOT (${me})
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
END`,Us={released:"r.release_state = 'released'",release_unknown:"r.release_state = 'unknown'",release_pending:"r.release_state IN ('requested', 'releasing')",reclaimable:"r.release_state = 'not_requested' AND r.ownership_state = 'owned' AND w.state IN ('succeeded', 'failed')",active:"r.release_state = 'not_requested' AND r.ownership_state = 'owned' AND COALESCE(w.state, 'unsupervised') NOT IN ('succeeded', 'failed', 'stopped', 'abandoned')"},$s=`(
  (r.id IS NULL AND NULLIF(COALESCE(w.agent_terminal_handle, d.assignee_handle), '') IS NOT NULL AND NOT (${me}))
  OR (
    r.id IS NOT NULL
    AND r.release_state NOT IN ('released', 'unknown', 'requested', 'releasing')
    AND (
      r.ownership_state <> 'owned'
      OR r.release_state = 'retained'
      OR w.state IN ('stopped', 'abandoned')
    )
  )
)`;function rr(e,t,n,r,o){let i=o===void 0?"":" LIMIT ?",a=o===void 0?n:[...n,o];if(r!=="retained"){let d=[Us[r],...t];return e.db.prepare(`SELECT d.rowid AS database_id
           FROM worker_terminal_resources r
           JOIN dispatch_contexts d ON d.id = r.owner_dispatch_id
           LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
          WHERE ${d.join(" AND ")}
          ORDER BY d.rowid DESC${i}`).all(...a).map(u=>u.database_id)}let s=[$s,...t];return e.db.prepare(`SELECT d.rowid AS database_id
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        WHERE ${s.join(" AND ")}
        ORDER BY d.rowid DESC${i}`).all(...a).map(d=>d.database_id)}function De(e,t={}){let{where:n,values:r}=Ps(t),o=e.db.prepare(`SELECT ${Hs} AS terminal_state, COUNT(*) AS row_count
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
         LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
        ${n.length>0?`WHERE ${n.join(" AND ")}`:""}
        GROUP BY terminal_state`).all(...r),i={},a=0;for(let s of o)a+=s.row_count,s.terminal_state&&(i[s.terminal_state]=s.row_count);return{total:t.terminalState?i[t.terminalState]??0:a,counts:i}}function or(e,t){if(t.length===0)return new Map;let n=e.db.prepare(`SELECT p.dispatch_id, p.resource_id FROM worker_terminal_resource_prior_owners p
         JOIN worker_terminal_resources r ON r.id = p.resource_id
        WHERE p.dispatch_id IN (SELECT value FROM json_each(?))
        ORDER BY r.updated_at ASC`).all(JSON.stringify(t)),r=[...new Set(n.map(s=>s.resource_id))];if(r.length===0)return new Map;let o=e.db.prepare(`SELECT ${P} FROM worker_terminal_resources
        WHERE id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(r)),i=new Map(o.map(s=>[s.id,s])),a=new Map;for(let s of n){let c=i.get(s.resource_id);c&&a.set(s.dispatch_id,c)}return a}function ir(e,t){if(t.length===0)return new Map;let n=e.db.prepare(`SELECT ${P} FROM worker_terminal_resources
         WHERE owner_dispatch_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(t));return new Map(n.map(r=>[r.owner_dispatch_id,r]))}function ve(e,t){let n=e.db.prepare(`SELECT MAX(d.rowid) AS database_id
         FROM dispatch_contexts d
        ${t?"WHERE d.run_id = ?":""}`).get(...t?[t]:[]);return n.database_id===null?null:{databaseId:n.database_id}}function Ot(e,t){let n=e.db.prepare(`SELECT d.id AS dispatch_id, d.rowid AS database_id,
              COALESCE(w.created_at, d.created_at) AS created_at
         FROM dispatch_contexts d
         LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
        WHERE d.id = ?`).get(t);return n?{createdAt:n.created_at,dispatchId:n.dispatch_id,databaseId:n.database_id}:null}var Bs=`CREATE TABLE IF NOT EXISTS worker_terminal_release_attempts (
  resource_id TEXT PRIMARY KEY,
  attempt     INTEGER NOT NULL
)`,sr="trg_worker_terminal_release_attempts_delete",qs=`CREATE TRIGGER ${sr}
AFTER DELETE ON worker_terminal_resources
BEGIN
  DELETE FROM worker_terminal_release_attempts WHERE resource_id = OLD.id;
END`,Pl=`
${Bs};
DROP TRIGGER IF EXISTS ${sr};
${qs};
DELETE FROM worker_terminal_release_attempts
 WHERE resource_id NOT IN (SELECT id FROM worker_terminal_resources);
`;var ar=2*6e4;function dr(e){try{let t=JSON.parse(e);return Array.isArray(t)&&t.every(n=>typeof n=="string")?t:null}catch{return null}}var cr=Tt.map(e=>`'${e}'`).join(", "),zs=`(
  EXISTS (
    SELECT 1 FROM worker_dispatches w
     WHERE w.dispatch_id = worker_terminal_resources.owner_dispatch_id
       AND w.state IN (${cr})
  )
  OR EXISTS (
    SELECT 1 FROM remote_dispatch_attachments a
     WHERE a.dispatch_id = worker_terminal_resources.owner_dispatch_id
       AND a.state IN (${cr})
  )
)`;var au=`SELECT MIN(at) AS at FROM (
  SELECT MIN(auto_release_at) AS at FROM worker_terminal_resources INDEXED BY idx_worker_terminal_resources_auto_release
   WHERE ${nr}
  UNION ALL
  SELECT MIN(home_auto_release_at) FROM federated_dispatches
   WHERE home_auto_release_state = 'armed' AND home_auto_release_at IS NOT NULL
)`;var Su=`ownership_state = 'owned' AND ${wt}`;var ur=["pairing-code","environment"],Tu=["help","json",...ur];var Js=/"(?:[^"\\]|\\\\|\\"(?!\s*(?:&&|;))|\\(?!["\\]))*\\?"/.source,Xs=/(?:[^\s;&|\\"']|"[^"]*"|'[^']*'|\\\S|\\ (?![\s;&|]))+(?:\\(?=\s|(?:;|&&)\s))?/.source,Ou=new RegExp(`^\\s*cd[ \\t]+(?:('[^']*')|(${Js})|${Xs})\\s*(?:&&|;|\\n)\\s*`);var Mu=new TextDecoder("utf-8",{ignoreBOM:!0});var Qs="*** End Patch",ip=`
${Qs}`,Vs=/^\*\*\* (Add|Update|Delete) File: (.+)$/,sp=new RegExp(Vs.source,"m");function pr(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}var na='"${ORCA_CLI_COMMAND:-orca}"',_r=String.raw`/(?:[\w./:=@,+-]*/)?orca(?:-dev|-ide)?`,Bp=new RegExp(`^${_r}$`);var ra=String.raw`(?:^|[;&|(\n])(?:[ \t]*(?:(?:if|then|elif|else|do|while|until|!|\{)(?=[ \t])|[A-Za-z_]\w*=(?:[^\s;&|()'"\\]|\\.|'[^']*'|"(?:\\[\s\S]|[^"\\])*")*(?=[ \t])|timeout[ \t]+[^\s;&|()'"]+(?=[ \t])))*[ \t]*`,oa=String.raw`(?=[\s;&|()<>]|\\\r?\n|$)`;function gr(e){return new RegExp(String.raw`(${ra})(?:${e})${oa}|'[^']*(?:'|$)|"(?:\\[\s\S]|[^"\\])*(?:"|$)|\\[\s\S]`,"g")}var mr=pr(na),qp=gr(mr),Kp=gr(`${mr}|${_r}`);var fr=String.raw`(?:\\(?:\r\n|[\s\S])|'[^']*(?:'|$)|"(?:\\[\s\S]|[^"\\])*(?:"|\\?$)|[^\s;&|<>'"\\])+`,Zp=new RegExp(String.raw`\\\r?\n|#[^\n]*|(?:\d+|&)?(?:<<<|<<-?|<>|>>|>\||[<>])&?[ \t]*(?:(?!#)${fr})?|(${fr})|([;&|\n])`,"g");var ia=["png","jpg","gif","webp","heic","heif","avif","tiff","bmp"],o_=`\\.(?:${ia.join("|")})`;var bt=/[\r\n\u2028\u2029]/,w=String.raw`[^\S\r\n\u2028\u2029]*`,hr=String.raw`(?<=${bt.source}${w})`,yt=String.raw`(?=${w}(?:${bt.source}|$))`,Sr=String.raw`${w}${bt.source}\s*`,te=String.raw`${Sr}(?:(?:[A-Z]\w*)?(?:Error|Exception):[ \t]+|at[ \t]+(?:(?:async|new)[ \t]+)?\S+[ \t]+\()`,U_=new RegExp(String.raw`(?<![\w-])(?:\\?["'])?([\w-]+)(?:\\?["'])?\s*[:=](?!${te})\s*`,"gi"),sa=String.raw`(?<quote>\\?["']|)([\w-]+)\k<quote>\s*[:=](?=\s*(?:[^\s=,;&]|=+${w}\\?["']))(?!${te})\s*`,$_=new RegExp(hr,"y"),B_=new RegExp(String.raw`${hr}(["']?)\[redacted:[\w-]+\]\1${yt}`,"y"),aa=String.raw`"[^"\\]*(?:\\[\s\S][^"\\]*)*"|'[^'\\]*(?:\\[\s\S][^'\\]*)*'`,Er=String.raw`(?:${aa})${yt}`,q_=new RegExp(String.raw`${yt}|(?=[ \t]*[,;}\]]|[ \t]+[\w-]+[ \t]*=)`,"y");var fe="(?:Basic|Bearer|Token)",K_=new RegExp(String.raw`${fe}${Sr}`,"iy"),j_=new RegExp(String.raw`${sa}|${fe}(?!${te})\s+(?=[^\s=:])|=+${w}(?=\\?["'])`,"iy");var Q=(e,t,n)=>`(?=[${e}]{0,${Math.min(t-1,40)}}[${n}])`,Ar=(e,t)=>`[${e}]{${t},}`,O=(e,t)=>Q(e,t,"a-z")+Q(e,t,"A-Z")+Ar(e,t),q=(e,t)=>Q(e,t,"0-9")+Q(e,t,"A-Za-z")+Ar(e,t),L=(e,t)=>`(?:${O(e,t)}|${q(e,t)})`,b="A-Za-z0-9",he="a-f0-9",y="\\w-",Nt="(?!-|_*[A-Za-z0-9])",R="\\\\?/",da=`(?:https:${R}${R})?`,Rr=`(?<=https:${R}${R})(?:[\\w-]{1,63}\\.){1,4}`,We="[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}",ca="(?<![:./][\\w-]{0,40}(?<![Tt]oken|TOKEN|[Bb]ot|BOT|[Kk]ey|KEY|[Tt]elegram|TELEGRAM|:\\d{1,6}):)",la="(?!(?:\\.[a-z]+)?\\.(?:[jt]sx?|py|go|rs|java|kt|swift|cs)\\b)",ua="(?:[MNO][DTjz][AEIMQUYcgk][wxyz0-5]){5,6}[\\w-]{0,3}",kr={"openai-key":`sk-(?:(?:proj|svcacct|admin)-${L(y,40)}|${L(b,32)}[\\w-]*)`,"anthropic-key":`sk-ant-${L(y,40)}`,"openrouter-key":`sk-or-v1-${q(he,64)}`,"xai-api-key":`xai-${L(b,40)}${Nt}`,"groq-key":`gsk_${O(b,52)}`,"hugging-face-token":`hf_${O(b,34)}`,"replicate-token":`r8_${O(b,37)}`,"github-token":`(?:gh[pousr]_${L(b,36)}|github_pat_${L("\\w",36)}|ghs_\\d{1,12}_eyJ[\\w-]{10,200}\\.[\\w-]{10,}\\.[\\w-]{10,})`,"gitlab-token":`(?:gl(?:pat|dt|rt|cbt|ft|agent|soat)-${O(y,20)}(?:\\.[0-9A-Za-z]{2}\\.[0-9A-Za-z]{7,})?|glptt-${q(he,40)}|gl(?:oas|ft)-${q(he,64)}|glimt-${q("a-z0-9",25)})`,"aws-access-key-id":"(?:AKIA|ASIA)[A-Z0-9]{16}(?![A-Za-z0-9])","google-api-key":"AIza[\\w-]{35}(?![A-Za-z0-9-])","google-oauth-token":`(?:GOCSPX-${O(y,28)}|ya29\\.(?:[\\w-]{1,20}\\.)?${O(y,40)}|(?<![+/])1//${Q(y,40,"0-9")}${O(y,40)})`,"slack-token":`(?:xoxe\\.)?(?:xox[abeoprs]|xapp|xwfp)-(?:\\d{1,16}-){0,4}${L(`${b}-`,20)}`,"telegram-bot-token":`${ca}(?:bot)?\\d{5,15}:${Q(y,35,"a-z")}${Q(y,35,"A-Z")}[\\w-]{34,35}${Nt}${la}`,"discord-bot-token":`${ua}\\.[\\w-]{6}\\.${O(y,27)}`,"webhook-url":`${da}(?:${[`hooks\\.slack(?:-gov)?\\.com${R}(?:services|triggers)${R}[A-Z0-9]{8,}${R}\\w{8,}${R}${L(b,24)}`,`discord(?:app)?\\.com${R}api${R}(?:v\\d+${R})?webhooks${R}\\d{17,20}${R}${L(y,60)}`,`open\\.(?:feishu\\.cn|larksuite\\.com)${R}open-apis${R}bot${R}(?:v2${R})?hook${R}${We}`,`${Rr}webhook\\.office\\.com${R}webhookb2${R}${We}@${We}${R}IncomingWebhook${R}[0-9a-f]{32}${R}${We}`,`${Rr}(?:logic\\.azure|api\\.powerplatform)\\.com(?::\\d+)?${R}[^\\s"'<>\`]{1,600}?[?&;]sig=${O(`${y}%+/=`,36)}`].join("|")})`,"orca-webhook-key":"orcawh_[\\w-]{43}","linear-api-key":`lin_api_${L(b,40)}${Nt}`,"notion-token":`ntn_${O(b,40)}`,"npm-token":`npm_${O(b,36)}`,"pypi-token":`pypi-AgE${O(y,50)}`,"stripe-key":`(?:[sr]k_live_${O(b,24)}|whsec_${O(`${b}+/`,32)})`,"sendgrid-key":`SG\\.${O(y,22)}\\.[\\w-]{43}`,"digitalocean-token":`do[opr]_v1_${q(he,64)}`,"supabase-key":`(?:sb_secret_${O(y,22)}|sbp_${q(he,40)})`,"shopify-token":`shp(?:at|rt)_${q(b,32)}`,"sentry-token":"sntrys_eyJ[\\w=+/-]{80,}","tailscale-key":`tskey-(?:api|auth|client|scim|webhook)-[A-Za-z0-9]{10,}-${L(b,18)}`,"doppler-token":`dp\\.(?:ct|pt|sa|said|scim|audit|st(?:\\.[a-z0-9_-]{2,35})?)\\.${O(b,40)}`,"1password-token":"ops_eyJ[\\w=+/-]{200,}"},pa=Object.keys(kr),Tr=`(?:${pa.map(e=>`(${kr[e]})`).join("|")})`,Y_=new RegExp(`(?<![A-Za-z0-9])${Tr}`,"g"),Me="(?:\\\\(?:[bfnrt]|u[\\dA-Fa-f]{4}|x[\\dA-Fa-f]{2})|%(?:25){0,3}[\\dA-Fa-f]{2})",Q_=new RegExp(`(${Me})(${Tr})`,"g");var It=/(["'`])\/\/wsl(?:\$|\.localhost)?[\\/](?:(?!\1)[^<>\n\r])+\1/.source,yr=/(?<![A-Za-z0-9._/-])\/\/wsl(?:\$|\.localhost)?[\\/](?:\\ |[^\s"'`<>)])*/.source,Nr=/[^\s"'`<>)/\\]*(?:\\ [^\s"'`<>)/\\]*)*/.source,_a=/(?:\/|\\(?! ))/.source,Se=/[\p{Lu}\p{Lo}][^\s\\/:,;!?"'`<>)=]*/u.source,Ir=`(?:${Se}(?: ${Se}){1,3})`,ga=`(?:${Nr}|${Ir})`,Cr=`(?:${ga}${_a})*${Nr}`,wr=`${/(?=(?:\\ |[^\s"'`<>)]))/.source}${Cr}`,Lr=`${/(?:(?<![A-Za-z0-9])[A-Za-z]:|(?<![A-Za-z0-9./])(?=\/))([\\/])[Uu]sers\1[^\s\\/:,;!?"'`<>)]+/.source}(?: ${Se}){1,3}\\1`,Ct=`${Lr}${/[^\s"'`<>)]*/.source}`,ma="about|above|across|after|against|all|along|already|also|among|and|another|are|around|as|at|be|bearer|because|been|before|behind|being|belongs|below|between|beyond|both|but|by|cannot|changed|checkout|clone|cloned|commit|contains|could|did|diff|differs|does|down|during|each|every|exceeds|except|exists|exited|expected|failed|fetch|for|from|had|has|have|if|in|inside|into|is|it|its|keeps|kept|like|loads|merge|missing|must|near|needs|not|of|off|on|only|onto|opening|or|our|outside|over|past|plus|points|pull|push|rebase|redirects|requires|returned|running|seems|should|since|skipped|skipping|than|that|the|their|then|these|this|those|though|through|to|try|type|under|unless|until|up|uses|using|versus|via|vs|was|were|when|where|whether|which|while|with|within|without|would|yet|your",fa="application|apps|build|config|dist|docs|feat|feature|file|files|fix|git|image|lib|logs|native|node|origin|out|packages|references|refs|routes|runtime|scripts|session|src|start|stdin|tests|text|upstream",ha=String.raw`a[\\/]b|i[\\/]o|n[\\/]a|read[\\/]write|w[\\/]o`,Sa=String.raw`(?!(?:${ma}|${ha})(?![\p{L}\p{N}])|(?:${fa})[-\\/])\p{Ll}[\p{L}\p{M}\p{N}-]*`,Or="(?:E(?:ACCES|BADF|BUSY|CONNREFUSED|CONNRESET|EXIST|INVAL|IO|ISDIR|LOOP|MFILE|NAMETOOLONG|NFILE|NOENT|NOMEM|NOSPC|NOTDIR|NOTEMPTY|NOTSUP|PERM|PIPE|ROFS|TIMEDOUT|XDEV)|ERR_[A-Z0-9_]{1,60})",Ea=`(?: ${Or}){1,2}(?:\\1${Or})+${/(?=[.,;:!?"'`)\]]{0,3}(?:\s|$))/.source}`,br=`(?: (?:${Se}|${Sa}))`,Lt=`${/(?:(?<![A-Za-z0-9])[A-Za-z]:|(?<![A-Za-z0-9./])(?=\/))(\\\\?|\/)[Uu]sers\1[^\s\\/:,;!?"'`<>)=\uff1a\uff1d]+/.source}(?=(?: ${Se}){0,2} \\p{Ll})(${br}{1,2}?(?=${Ea})|${br}{1,3}(?=\\1))`;function ne(e){return new RegExp(`${e}${Cr}`,"gu")}var Ra=ne(Lt),xr="(?:key|token|secret|pass-?\\w{0,40}|pwd|bearer|authorization)";var Z_=new RegExp(String.raw`^(?:--[a-z][\w-]*[ \t]|(?:[\w-]*-)?bearer\s+[\w.~+/=-]|[\w-]*${xr}(?:\\?["'])?\s*[:=](?!\s*\[redacted[\w-]*\](?:[\s&,;]|$)))`,"i");var eg=new RegExp(String.raw`${xr}[:=]|=\[redacted\]`,"i");var tg=new RegExp(`[\\\\/]${Ir}$`,"u");var ng=[/(["'`])file:\/\/(?:(?!\1)[^<>\n\r])+\1/gi,new RegExp(`[Ff][Ii][Ll][Ee]:\\/\\/${wr}`,"gu"),/(["'`])(?:\/[A-Za-z0-9._-]+\/|~[\\/])(?:(?!\1)[^<>\n\r])+\1/gi,new RegExp(It,"gi"),/(["'`])[A-Za-z]:[\\/](?:(?!\1)[^<>\n\r])+\1/gi,/(["'`])\\\\[^\\\s"'`<>\n\r)]+\\(?:(?!\1)[^<>\n\r])+\1/gi,ne(/(?<![A-Za-z0-9._/-])\/\/[Ww][Ss][Ll](?:\$|\.[Ll][Oo][Cc][Aa][Ll][Hh][Oo][Ss][Tt])?[\\/]/.source),new RegExp(`(?<![A-Za-z0-9._/-])~[\\\\/]${wr}`,"gu"),ne(Lr),Ra,ne(/(?<![A-Za-z0-9])[A-Za-z]:[\\/]/.source),ne(/(?<![A-Za-z0-9./])\/[A-Za-z0-9._-]+\//.source),ne(/\\\\[^\\\s"'`<>\n\r)]+\\/.source),/%(?:USERPROFILE|APPDATA|LOCALAPPDATA|HOMEDRIVE|HOMEPATH)%[^\s"'`<>)]*/gi];var xt=e=>String.raw`Bearer(?<=${Me}Bearer)(?<![\\/][^\s\\/:,;!?"'\x60<>)=]{0,100}%[\da-f]{2,8}Bearer)${e}+`,Dr=String.raw`\[redacted:[\w-]+\]`,Wr="(?<!(?:key|token|secret|pass(?:word|wd|phrase)?|pwd|bearer|authorization))",Mr=String.raw`(?<=[A-Za-z0-9./])\/(?!(?:Users|home)\/)`,Fr=String.raw`:\S|\\\/|(?<=~)\\|["']\w`,Dt=e=>String.raw`(?=(?:[A-Za-z._~+/-]|${Dr}){0,200}\d)`+String.raw`(?:[A-Za-z0-9._~+-]|${Mr}|${Dr}){${e},}`+String.raw`${Wr}=*(?![A-Za-z0-9._~+/=-]|${Fr})`,ka=(e,t)=>new RegExp(`(${xt(e)})${Dt(t)}`,"gi"),_g=ka(String.raw`\s`,1),vr="%(?:25){0,3}",Ta=String.raw`Bearer(?<=(?:(?<![A-Za-z0-9])|${Me})Bearer)`+String.raw`(?<!:\/\/[^\s\/?#&,;"'\x60]{0,100}Bearer)`;function vt(e){let t=(o,i)=>{let a=String.raw`${vr}(?:2[BF]|3D|7E)|\[redacted(?::[\w-]+|[_-]secret)?\]`,s=String.raw`(?:[\w.~${i}-]|${Mr}|${a})`;return String.raw`(?<=${Ta}${o})(?!\/)(?=(?:(?!\d)${s}){0,200}\d)`+String.raw`${s}{${e-1},}(?!\.)${s}${Wr}=*`+String.raw`(?!\.*(?:[\w~${i}/=-]|${a})|[.%+]*(?:(?:%\w*)?@|\\{1,4}u002[bf]|${Fr}))`},n=t(String.raw`\+`,""),r=t(String.raw`(?:${vr}20|\\{1,4}u0020)`,"+");return new RegExp(`${n}|${r}`,"gi")}var gg=vt(16),wa=/(?<![A-Za-z0-9])glpat-([A-Za-z0-9_-]{20,}(?:\.[0-9a-zA-Z]{2}\.[0-9a-zA-Z]{7,})?)/g;function Oa(e){let t=/[a-z]/.test(e),n=/[A-Z]/.test(e),r=/\d/.test(e);return t&&n||r&&(t||n)}function ba(e){return(t,n)=>t.replace(e,(r,o)=>Oa(o)?n:r)}var mg=[{tag:"anthropic-key",re:/sk-ant-[a-zA-Z0-9_-]{40,}/g},{tag:"openai-key",re:/sk-(?:proj-)?[a-zA-Z0-9_-]{32,}/g},{tag:"github-token",re:/gh[pousr]_[A-Za-z0-9]{36,}/g},{tag:"github-token",re:/github_pat_[A-Za-z0-9_]{22,}/g},{tag:"gitlab-token",replace:ba(wa)},{tag:"aws-access-key-id",re:/AKIA[0-9A-Z]{16}|(?<![A-Za-z0-9])ASIA[0-9A-Z]{16}(?![A-Za-z0-9])/g},{tag:"aws-secret-access-key",re:/aws_secret_access_key\s*[:=]\s*[A-Za-z0-9/+=]{40}/gi},{tag:"slack-token",re:/xox[baprsoe]-[A-Za-z0-9-]{10,}/g},{tag:"slack-token",re:/(?<![A-Za-z0-9])xapp-\d-[A-Za-z0-9-]{10,}/g},{tag:"pem",re:/-----BEGIN [A-Z ]+-----[\s\S]*?(?:-----END [A-Z ]+-----|(?![\s\S]))/g}];var ya=String.raw`(?:(?<quote>\\?["'])\[redacted:labeled-kv\]\k<quote>|\[redacted:env-value\])(?=(?:[ \t]+[a-z][\w-]*=[\w.-]+)+[ \t]*$)`,fg=new RegExp(String.raw`^${w}([A-Z_][A-Z0-9_]*)${w}=${w}(?:${ya}|${Er}${w}|\S.*)`,"my");var Na=["success","failure","cancellation","superseded"],Sg=[...Na,"interruption","unconfirmed"];function Wt(e){return e.agentTerminalHandle?e.paneKey?{kind:"pane_and_terminal",paneKey:e.paneKey,terminalHandle:e.agentTerminalHandle}:{kind:"terminal_only",terminalHandle:e.agentTerminalHandle}:{kind:"unidentifiable"}}function H(e){if(!e)return{kind:"absent"};let t;try{t=JSON.parse(e)}catch{return e.startsWith("local:")?{kind:"local",id:"local",scope:null}:{kind:"unreadable"}}if(!t||typeof t!="object")return{kind:"unreadable"};let n=t,r=typeof n.hostId=="string"?n.hostId:null,o=typeof n.targetId=="string"&&n.targetId.length>0?n.targetId:null;if(n.kind==="local")return{kind:"local",id:r??"local",scope:r==="local"?{kind:"local",hostId:"local"}:null};if(n.kind==="wsl"&&r==="local"){let i=typeof n.distro=="string"&&n.distro.length>0?n.distro:null;return{kind:"local",id:"local",scope:i?{kind:"wsl",hostId:"local",distro:i}:null}}return n.kind==="ssh"&&o?{kind:"remote",id:o,targetId:o,scope:{kind:"ssh",targetId:o}}:typeof n.kind=="string"?{kind:"remote",id:o??r??n.kind,targetId:o,scope:null}:{kind:"unreadable"}}var Ia=1800*1e3,Gg=10080*60*1e3;var Mt=new Set(["succeeded","failed","stopped","abandoned"]);var Ee=100;var xa=[...Mt].map(e=>`'${e}'`).join(", "),Pr=`d.id AS dispatch_id, d.rowid AS database_id,
    CASE WHEN ${me} THEN NULL
      ELSE COALESCE(w.agent_terminal_handle, d.assignee_handle) END AS agent_terminal_handle,
    CASE WHEN ${me} THEN NULL
      ELSE COALESCE(r.pane_key, d.assignee_pane_key) END AS pane_key,
    (d.status IN ('pending', 'dispatched')
      OR EXISTS (SELECT 1 FROM attempt_observation_facts f
                  WHERE f.dispatch_id = d.id AND f.facet = 'liveness')) AS may_run,
    ((COALESCE(w.state, 'unsupervised') NOT IN (${xa})
       AND w.stage IS NOT 'released' AND r.release_state IS NOT 'released'
       AND NOT (d.status = 'completed' AND w.dispatch_id IS NULL AND r.id IS NULL))
     OR (r.ownership_state = 'owned' AND r.release_state IS NOT 'released'
         AND r.release_state IS NOT 'retained')) AS may_owe_action`,Hr=`LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
    LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id`,Da=`WITH seed(id) AS (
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
  SELECT ${Pr}
    FROM seed CROSS JOIN dispatch_contexts d ON d.id = seed.id AND d.run_id = ?1
    ${Hr}`,va=`WITH ranked AS (
    SELECT rowid AS database_id, ROW_NUMBER() OVER (ORDER BY rowid DESC) - 1 AS position
      FROM dispatch_contexts WHERE run_id = ?2 AND rowid >= ?3)
  SELECT database_id, position FROM ranked
   WHERE database_id IN (SELECT value FROM json_each(?1))`,Wa=`SELECT rowid AS database_id FROM dispatch_contexts
  WHERE run_id = ? AND rowid >= ? ORDER BY rowid ASC LIMIT 1 OFFSET ?`,Ma=`SELECT rowid AS database_id FROM dispatch_contexts
  WHERE run_id = ? AND rowid <= ? ORDER BY rowid DESC LIMIT 1 OFFSET ?`,Fa=`WITH seed(id) AS (
    SELECT id FROM dispatch_contexts
     WHERE assignee_handle IN (SELECT value FROM json_each(?1)) AND rowid BETWEEN ?4 AND ?5
    UNION SELECT dispatch_id FROM worker_dispatches
     WHERE agent_terminal_handle IN (SELECT value FROM json_each(?1))
    UNION SELECT owner_dispatch_id FROM worker_terminal_resources
     WHERE pane_key IN (SELECT value FROM json_each(?2))
    UNION SELECT id FROM dispatch_contexts
     WHERE assignee_pane_key IN (SELECT value FROM json_each(?2)) AND rowid BETWEEN ?4 AND ?5)
  SELECT ${Pr}
    FROM seed CROSS JOIN dispatch_contexts d
      ON d.id = seed.id AND d.run_id = ?3 AND d.rowid BETWEEN ?4 AND ?5
    ${Hr}`;function Fe(e){let t=Wt({agentTerminalHandle:e.agent_terminal_handle,paneKey:e.pane_key});if(t.kind==="unidentifiable")return[];let n=`handle:${t.terminalHandle}`;return t.kind==="pane_and_terminal"?[n,`pane:${t.paneKey}`]:[n]}var Ft=e=>e.may_run===1||e.may_owe_action===1;function Pt(e,t){let n=e.db.prepare(Da).all(t),r=[...new Map(n.map(d=>[d.dispatch_id,d])).values()];if(!r.some(d=>d.may_run===1))return[];let o=r.filter(Ft),i=e.db.prepare(va).all(JSON.stringify(o.map(d=>d.database_id)),t,o.reduce((d,l)=>Math.min(d,l.database_id),1/0)),a=new Map(i.map(d=>[d.database_id,d.position])),s=new Map;for(let d of o){let l=a.get(d.database_id)??0,u=Math.floor(l/Ee),p=s.get(u)??{anchor:d,position:l,rows:[]};p.rows.push(d),s.set(u,p)}let c=[...s.entries()].map(([d,{anchor:l,position:u,rows:p}])=>{let _=new Set(p.flatMap(Fe));if(_.size===0)return p;let m=(A,C,j)=>e.db.prepare(A).get(t,C,j)?.database_id,f=m(Wa,l.database_id,u-d*Ee),g=f===void 0?void 0:m(Ma,f,Ee-1),E=A=>JSON.stringify([..._].flatMap(C=>C.startsWith(A)?[C.slice(A.length)]:[])),h=e.db.prepare(Fa).all(E("handle:"),E("pane:"),t,g??0,f??l.database_id),k=new Set(p.map(A=>A.dispatch_id));return Ha([...p,...h.filter(A=>!k.has(A.dispatch_id))])});return Pa(c)}function Pa(e){let t=[];for(let n of e){let r=new Set(n.flatMap(Fe)),o=t.find(i=>i.rows.length+n.length<=Ee&&![...r].some(a=>i.keys.has(a)));o?(o.rows.push(...n),r.forEach(i=>o.keys.add(i))):t.push({rows:n,keys:r})}return t.map(n=>n.rows.map(r=>r.dispatch_id))}function Ha(e){let t=e.filter(Ft),n=new Set(t.flatMap(Fe));for(let r of e){let o=Ft(r)?[]:Fe(r).filter(i=>n.has(i));o.length>0&&(o.forEach(i=>n.delete(i)),t.push(r))}return t}var Ht="The worker inventory changed destructively while paging. Restart without --cursor.";function Ua(e,t,n){let r=["id = ?"],o=[t.dispatchId];n&&(r.push("run_id = ?"),o.push(n)),t.databaseId!==void 0&&(r.push("rowid = ?"),o.push(t.databaseId));let i=e.db.prepare(`SELECT rowid AS rowid FROM dispatch_contexts WHERE ${r.join(" AND ")}`).get(...o);if(typeof i?.rowid!="number")throw new D("worker_list_cursor_expired",Ht);return i.rowid}function W(e,t={}){let n="COALESCE(w.created_at, d.created_at)",r=[],o=[];if(t.runId&&(r.push("d.run_id = ?"),o.push(t.runId)),t.dispatchIds){if(t.dispatchIds.length===0)return[];r.push("d.id IN (SELECT value FROM json_each(?))"),o.push(JSON.stringify(t.dispatchIds))}t.snapshot&&("databaseId"in t.snapshot?(r.push("d.rowid <= ?"),o.push(t.snapshot.databaseId)):(r.push(`(${n} < ? OR (${n} = ? AND d.id <= ?))`),o.push(t.snapshot.createdAt,t.snapshot.createdAt,t.snapshot.dispatchId))),t.after&&(r.push("d.rowid < ?"),o.push(Ua(e,t.after,t.runId)));let i=r,a=o,s=t.limit;if(t.terminalState){let p=rr(e,r,o,t.terminalState,s);if(p.length===0)return[];i=["d.rowid IN (SELECT value FROM json_each(?))"],a=[JSON.stringify(p)],s=void 0}let c=s===void 0?"":" LIMIT ?";s!==void 0&&a.push(s);let d=e.db.prepare(`SELECT d.id AS dispatch_id,
              d.rowid AS database_id,
              ${n} AS created_at,
              COALESCE(w.state, 'unsupervised') AS worker_state,
              COALESCE(w.agent_terminal_handle, d.assignee_handle) AS raw_agent_terminal_handle,
              COALESCE(r.pane_key, d.assignee_pane_key) AS raw_pane_key,
              COALESCE(w.worktree_id, r.worktree_id) AS worktree_id,
              w.stage AS worker_stage,
              ${ge} AS handed_on_to,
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
        ORDER BY d.rowid DESC${c}`).all(...a),l=ir(e,d.map(p=>p.dispatch_id)),u=or(e,d.filter(p=>p.handed_on_to).map(p=>p.dispatch_id));return d.map(p=>{let _=l.get(p.dispatch_id)??null,m=p.handed_on_to?null:p.raw_agent_terminal_handle,f=p.handed_on_to?null:p.raw_pane_key;return{dispatchId:p.dispatch_id,taskId:p.task_id,runId:p.run_id,parentTaskId:p.parent_task_id,workerState:p.worker_state,dispatchStatus:p.dispatch_status,workerStage:p.worker_stage,agentTerminalHandle:m,paneKey:f,worktreeId:p.worktree_id,terminalState:tr({workerState:p.worker_state,agentTerminalHandle:m,resource:_}),pendingInput:p.pending_input===1,pendingApproval:p.pending_approval===1,terminationReason:p.termination_reason,resource:_,handedOn:p.handed_on_to?{toDispatchId:p.handed_on_to,resource:u.get(p.dispatch_id)??null}:null,coordinatedFrom:p.coordinated_from,createdAt:p.created_at,databaseId:p.database_id}})}function Pe(e,t){return t.length===0?[]:e.db.prepare(`SELECT * FROM federated_dispatches
        WHERE dispatch_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify([...t]))}var Ut="(ownership_state = 'released' OR release_state = 'released')",re=`ORDER BY ${Ut}, updated_at DESC, rowid DESC LIMIT 1`,vm=`
    CREATE INDEX IF NOT EXISTS idx_worker_terminal_resources_handle_current
      ON worker_terminal_resources(terminal_handle, ${Ut} DESC, updated_at);
    CREATE INDEX IF NOT EXISTS idx_worker_terminal_resources_incarnation_current
      ON worker_terminal_resources(process_incarnation, ${Ut} DESC, updated_at)
      WHERE process_incarnation IS NOT NULL`;var Re="structured:";var Ur=`EXISTS (
  SELECT 1 FROM dispatch_contexts d
  WHERE d.assignee_orca_session_id = s.value
    AND d.process_incarnation = '${Re}' || s.value
)`,$a=`
  SELECT s.key AS session_index, ${I(le,"r")},
    CASE WHEN r.id IS NULL THEN 1 ELSE ${Ur} END AS recorded_worker
  FROM json_each(?1) AS s
  LEFT JOIN worker_terminal_resources r ON r.rowid = (
    SELECT rowid FROM worker_terminal_resources
    WHERE process_incarnation = '${Re}' || s.value
    ${re}
  )
  WHERE r.id IS NOT NULL OR ${Ur}`;function He(e,t){let n=[...new Set(t)];if(n.length===0)return[];let r=e.db.prepare($a).all(JSON.stringify(n)),o=n.map(i=>({sessionId:i,resource:null,recordedWorker:!1}));for(let i of r){let a=o[i.session_index];if(a.recordedWorker=i.recorded_worker===1,i.id!==null){let{session_index:s,recorded_worker:c,...d}=i;a.resource=d}}return o}var Ba=/^[A-Za-z0-9_-]{8,128}$/,$r=e=>typeof e=="string"&&Ba.test(e);var $t="structworker_";function Ae(e){return typeof e=="string"&&e.startsWith($t)}var qa=["term_",$t];function Br(e){return qa.some(t=>e.startsWith(t))}var x="orca_session_id:";function Bt(e){return $r(e)&&!Br(e)}function qr(e){let t=`${x}${e}`;if(!Ka(t))throw new Error(`Not an Orca session id: ${e}`);return t}function ke(e){if(!e?.startsWith(x))return null;let t=e.slice(x.length);return Bt(t)?t:null}function Ka(e){return ke(e)!==null}var Kr=500,ja=`
  SELECT s.value AS session_id, d.id AS dispatch_id
    FROM json_each(?1) s
    JOIN dispatch_contexts d ON d.rowid IN (
      SELECT rowid FROM dispatch_contexts
       WHERE creator_orca_session_id = s.value
       ORDER BY rowid DESC LIMIT ?2
    )
   WHERE d.creator_turn_source = 'connector'`;function jr(e,t,n){let r={candidates:[],federated:[],chatParties:[]};if(t.length===0)return r;let o=new Map;for(let d of e.db.prepare(ja).all(JSON.stringify([...new Set(t)]),Le))typeof d.session_id=="string"&&typeof d.dispatch_id=="string"&&o.set(d.dispatch_id,d.session_id);if(o.size===0)return r;let i=[...o.keys()],a=[];for(let d=0;d<i.length;d+=Kr)a.push(...W(e,{dispatchIds:i.slice(d,d+Kr)}));let s=Z(e,a.map(d=>d.dispatchId)),c=a.flatMap(d=>{let l=s.get(d.dispatchId),u=o.get(d.dispatchId);return!l||!u||za(d,l,n)?[]:[{sessionId:u,row:d,attention:l}]});return{candidates:c,federated:Pe(e,c.map(d=>d.row.dispatchId)),chatParties:Ga(e,c)}}function Ga(e,t){return He(e,t.flatMap(({row:n})=>{let r=n.agentTerminalHandle?ke(n.agentTerminalHandle):null;return r?[r]:[]}))}function za(e,t,n){if(e.workerState==="stopped"||e.workerState==="abandoned")return!0;let r=_t({attemptOutcome:Rt(t,n).outcome,workerState:e.workerState,dispatchStatus:e.dispatchStatus});return r==="succeeded"||r==="failed"}function Gr(e){let t={};for(let n of e)n.terminalState&&(t[n.terminalState]=(t[n.terminalState]??0)+1);return{total:e.length,counts:t}}function zr(e,t){if(t.mode==="unpaged"){let l=W(e,{runId:t.runId,terminalState:t.terminalState,limit:t.maxSnapshotRows+1});if(l.length>t.maxSnapshotRows)return{kind:"error",code:"worker_list_snapshot_too_large",message:`Legacy worker-list results support at most ${t.maxSnapshotRows} rows; update the client to use pagination.`};let u=t.terminalState?De(e,{runId:t.runId,terminalState:t.terminalState}):Gr(l);return{kind:"ok",rows:l,inventory:u}}if(t.mode==="v3_snapshot"){let l=W(e,{dispatchIds:t.dispatchIds});return l.length!==t.dispatchIds.length||l.some((u,p)=>u.dispatchId!==t.dispatchIds[p])?{kind:"error",code:"worker_list_cursor_expired",message:Ht}:{kind:"ok",rows:l}}let n=t.snapshot,r=t.after,o;if(t.legacyCursor){let l=Ot(e,t.legacyCursor);if(!l)return{kind:"error",code:"invalid_argument",message:`Unknown worker-list cursor ${t.legacyCursor}.`};let u=ve(e,t.runId);if(!u)return{kind:"empty"};n=u,r=l,o=l}else if(!n){let l=ve(e,t.runId);if(!l)return{kind:"empty"};n=l}let i=!t.hasCursor&&t.terminalState?t.maxSnapshotRows+1:t.limit+1,a;try{a=W(e,{runId:t.runId,terminalState:t.terminalState,snapshot:n,after:r,limit:i})}catch(l){if(l instanceof D)return{kind:"error",code:l.code,message:l.message};throw l}let s=!t.hasCursor&&!!t.terminalState&&"databaseId"in n;if(s&&a.length>t.maxSnapshotRows)return{kind:"error",code:"worker_list_snapshot_too_large",message:`Filtered worker-list snapshots support at most ${t.maxSnapshotRows} rows.`};let c=s&&a.length>t.limit,d;return t.needsInventory&&!c&&(d=!t.hasCursor&&!t.terminalState&&a.length<=t.limit?Gr(a):De(e,{runId:t.runId,terminalState:t.terminalState,snapshot:n})),{kind:"ok",rows:a,snapshot:n,...o?{resolvedLegacyAfter:o}:{},...d?{inventory:d}:{}}}function Jr(e,t){return Pt(e,t).map(n=>W(e,{runId:t,dispatchIds:n}))}function oe(e){if(typeof e!="string")return null;let t=Date.parse(e.includes("T")?e:`${e.replace(" ","T")}Z`);return Number.isFinite(t)?t:null}var Ja="local";var mf=Object.freeze({kind:"local",id:Ja});var Xa=3e4;function Xr(e,t,n){if(n.origins.has(e.dispatch_id))return n.startedAtByOrigin.get(e.dispatch_id);let r=H(t.hostScope??e.host_scope).kind;if(r!=="absent"&&r!=="local")return;if(t.createdAt!==null)return t.createdAt;let o=oe(e.created_at)??oe(e.fallback_created_at??null),i=oe(e.completed_at);return e.state==="failed"&&o!==null&&i!==null&&i>=o&&i-o<=Xa?i:o??void 0}function Yr(e,t){try{let n=JSON.parse(e);if(!Array.isArray(n))return null;for(let r of n)if(typeof r=="object"&&r!==null&&"kind"in r&&r.kind==="worktree"&&"id"in r&&r.id===t&&"action"in r&&(r.action==="created_child"||r.action==="created_top_level")){let o="createdAt"in r&&typeof r.createdAt=="number"&&Number.isFinite(r.createdAt)?r.createdAt:null,i="hostScope"in r&&typeof r.hostScope=="string"?r.hostScope:null;return{createdAt:o,hostScope:i}}return null}catch{return null}}function Ya(e){return e.ownership_state==="external"&&e.release_state==="not_requested"&&e.retained_reason==="external_terminal"}function Qa(e){return(e.worker_state!==null||e.remote_state!==null)&&(e.worker_state===null||At.has(e.worker_state))&&(e.remote_state===null||At.has(e.remote_state))&&(e.context_status===null||kt.has(e.context_status))}function Ue(e,t){let n=t.filter(Ya);if(n.length===0)return new Set;let r=[...new Set(n.map(a=>a.owner_dispatch_id))],o=e.db.prepare(`SELECT target.value AS owner, w.state AS worker_state, r.state AS remote_state,
              d.status AS context_status
         FROM json_each(?) AS target
         LEFT JOIN worker_dispatches AS w ON w.dispatch_id = target.value
         LEFT JOIN remote_dispatch_attachments AS r ON r.dispatch_id = target.value
         LEFT JOIN dispatch_contexts AS d ON d.id = target.value`).all(JSON.stringify(r)),i=new Set(o.filter(Qa).map(a=>a.owner));return new Set(n.filter(a=>i.has(a.owner_dispatch_id)).map(a=>a.id))}var $=`COALESCE(worktree_id, CASE WHEN json_valid(start_options)
  THEN json_extract(start_options, '$.resolvedWorktreeId') END)`,U=`t.id, t.origin_dispatch_id, t.owner_dispatch_id,
  t.prior_owner_dispatch_ids, t.created_at, t.host_scope, t.worktree_id, t.ownership_state,
  t.release_state, t.retained_reason, t.process_incarnation, t.release_completed_at`,Df=`
  CREATE INDEX IF NOT EXISTS idx_worker_dispatches_worktree
    ON worker_dispatches((${$}))
    WHERE (${$}) IS NOT NULL`;function Qr(e,t){let n=t?[...new Set(t)]:null;if(n&&n.length===0)return new Map;let r=Va(e,n);if(r.length===0)return new Map;let o=ed(e,n,r),i=new Map;for(let s of r){let c=o.owners.has(s.dispatch_id),d=Yr(s.effects,s.worktree_id);if(!c&&!o.origins.has(s.dispatch_id)){let p=H(d?.hostScope??s.host_scope).kind;if(p!=="absent"&&p!=="local")continue}let l=i.get(s.worktree_id)??{startedAt:null,held:!1,releasedWithoutTerminal:!1},u=d!==null;if(d){let p=Xr(s,d,o);p!==void 0&&(l.startedAt=Math.max(l.startedAt??0,p))}if(c)l.held||=o.heldOwners.has(s.dispatch_id);else{let p=o.handedOff.has(s.dispatch_id),_=_e.includes(s.state);u&&s.stage==="released"&&s.terminal_handle===null&&_&&(l.releasedWithoutTerminal=!0),l.held||=!p&&(s.terminal_handle!==null||!_||u&&s.stage!=="released")}i.set(s.worktree_id,l)}let a=new Map;for(let[s,c]of i)c.startedAt!==null&&a.set(s,{workerStartedAt:c.startedAt,released:!c.held&&(o.releasedWorktreeIds.has(s)||c.releasedWithoutTerminal)&&!o.heldWorktreeIds.has(s)});return a}function Va(e,t){if(t===null)return e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, d.completed_at, d.host_scope,
                w.effects, w.agent_terminal_handle AS terminal_handle,
                (${$}) AS worktree_id
           FROM worker_dispatches AS w
           LEFT JOIN dispatch_contexts AS d ON d.id = w.dispatch_id
          WHERE (${$}) IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)
         UNION ALL
         SELECT dispatch_id, state, stage, created_at, NULL AS completed_at, NULL AS host_scope,
                effects, terminal_handle, worktree_id
           FROM remote_dispatch_attachments WHERE worktree_id IS NOT NULL`).all();let n=JSON.stringify(t);return e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, d.completed_at, d.host_scope,
              w.effects, w.agent_terminal_handle AS terminal_handle,
              (${$}) AS worktree_id
         FROM json_each(?) AS target
         CROSS JOIN worker_dispatches AS w
           ON (${$}) = target.value
         LEFT JOIN dispatch_contexts AS d ON d.id = w.dispatch_id
        WHERE NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)
       UNION ALL
       SELECT r.dispatch_id, r.state, r.stage, r.created_at, NULL AS completed_at, NULL AS host_scope,
              r.effects, r.terminal_handle, r.worktree_id
         FROM json_each(?) AS target
         CROSS JOIN remote_dispatch_attachments AS r
           ON r.worktree_id = target.value`).all(n,n)}function Za(e,t,n){if(t===null)return e.db.prepare(`SELECT ${U} FROM worker_terminal_resources AS t`).all();let r=[...new Set(n.map(l=>l.dispatch_id))],o=[...new Set(n.map(l=>l.terminal_handle).filter(l=>!!l))],i=JSON.stringify(t),a=JSON.stringify(r),s=o.length>0?`
       UNION
       SELECT ${U}
         FROM json_each(?) AS target
         CROSS JOIN worker_terminal_resources AS t
           ON t.terminal_handle = target.value`:"",c=`SELECT ${U}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.worktree_id = target.value
               UNION
               SELECT ${U}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.origin_dispatch_id = target.value
               UNION
               SELECT ${U}
                 FROM json_each(?) AS target
                 CROSS JOIN worker_terminal_resources AS t
                   ON t.owner_dispatch_id = target.value${s}`,d=o.length>0?[i,a,a,JSON.stringify(o)]:[i,a,a];return e.db.prepare(c).all(...d)}function ed(e,t,n){let r=Za(e,t,n),o=Ue(e,r),i={origins:new Set,startedAtByOrigin:new Map,owners:new Set,heldOwners:new Set,handedOff:new Set,releasedWorktreeIds:new Set,heldWorktreeIds:new Set};for(let a of r){i.origins.add(a.origin_dispatch_id);let s=oe(a.created_at),c=H(a.host_scope).kind;s!==null&&(c==="absent"||c==="local")&&i.startedAtByOrigin.set(a.origin_dispatch_id,Math.max(i.startedAtByOrigin.get(a.origin_dispatch_id)??0,s)),i.owners.add(a.owner_dispatch_id);let d=a.release_state!=="released"&&!o.has(a.id);d&&i.heldOwners.add(a.owner_dispatch_id);for(let l of dr(a.prior_owner_dispatch_ids)??[])i.handedOff.add(l);a.worktree_id!==null&&a.release_state==="released"?i.releasedWorktreeIds.add(a.worktree_id):a.worktree_id!==null&&d&&i.heldWorktreeIds.add(a.worktree_id)}return i}var td="('worker_done', 'escalation', 'merge_ready', 'handoff', 'decision_gate', 'question')";function Vr(e=""){return`m.type = 'question'
    AND EXISTS (
      SELECT 1
        FROM question_threads AS q
        CROSS JOIN peer_runs AS pr ON unlikely(pr.run_id = q.run_id)
        CROSS JOIN dispatch_contexts AS d ON unlikely(d.id = q.dispatch_id)
        LEFT JOIN worker_dispatches AS w ON unlikely(w.dispatch_id = q.dispatch_id)
        CROSS JOIN federation_relay_items AS r
          ON r.dispatch_id = pr.conversation_id
         AND r.direction = 'to_home'
         AND unlikely(r.message_id = m.id)
         AND r.kind = 'worker_mail'
         AND r.acked_at IS NOT NULL
       WHERE unlikely(q.message_id = m.id)
         ${e}
         AND +q.status = 'closed'
         AND m.to_handle = 'run:' || pr.run_id
         AND +d.status IN ('failed', 'circuit_broken')
         AND (w.state IS NULL OR +w.state IN ('failed', 'stopped', 'abandoned'))
    )`}function Zr(e,t){let n=JSON.stringify(t),r=e.db.prepare(`SELECT w.dispatch_id, w.state, w.stage, w.created_at, w.effects,
              w.agent_terminal_handle AS terminal_handle,
              (${$}) AS worktree_id
         FROM json_each(?) AS target
         CROSS JOIN worker_dispatches AS w
           ON (${$}) = target.value
        WHERE NOT EXISTS (SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = w.dispatch_id)`).all(n),o=e.db.prepare(`SELECT r.dispatch_id, r.state, r.stage, r.created_at, r.effects, r.terminal_handle, r.worktree_id
         FROM json_each(?) AS target
         CROSS JOIN remote_dispatch_attachments AS r
           ON r.worktree_id = target.value`).all(n),i=e.db.prepare(`SELECT ${U}
         FROM json_each(?) AS target
         CROSS JOIN worker_terminal_resources AS t
           ON t.worktree_id = target.value`).all(n);if(r.length===0&&o.length===0&&i.length===0)return null;let a=new Map,s=new Set,c=(g,E)=>{s.add(E);let h=a.get(g);h||(h=new Set,a.set(g,h)),h.add(E)};for(let g of r)c(g.worktree_id,g.dispatch_id);for(let g of o)c(g.worktree_id,g.dispatch_id);for(let g of i)g.worktree_id&&(c(g.worktree_id,g.origin_dispatch_id),c(g.worktree_id,g.owner_dispatch_id));let d=JSON.stringify([...s]),l=[];s.size>0&&(l=e.db.prepare(`SELECT ${U}
           FROM json_each(?) AS target
           CROSS JOIN worker_terminal_resources AS t
             ON t.owner_dispatch_id = target.value
         UNION
         SELECT ${U}
           FROM json_each(?) AS target
           CROSS JOIN worker_terminal_resources AS t
             ON t.origin_dispatch_id = target.value`).all(d,d));let u=new Map,p=new Set,_=new Set,m=new Set;if(s.size>0){let g=e.db.prepare(`SELECT d.id, d.run_id, d.status, d.assignee_handle, d.assignee_orca_session_id,
                d.creator_orca_session_id, d.origin_ref, d.host_scope, d.created_at, d.completed_at,
                r.coordinator_orca_session_id
           FROM json_each(?) AS target
           CROSS JOIN dispatch_contexts AS d ON d.id = target.value
           LEFT JOIN runs AS r ON r.id = d.run_id`).all(d);for(let h of g)u.set(h.id,h);for(let h of e.db.prepare(`SELECT DISTINCT q.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN question_threads AS q INDEXED BY idx_questions_dispatch_status
             ON q.dispatch_id = target.value AND q.status = 'pending'`).all(d))p.add(String(h.dispatch_id));for(let h of e.db.prepare(`SELECT DISTINCT q.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN remote_questions AS q INDEXED BY idx_remote_questions_dispatch_status
             ON q.dispatch_id = target.value AND q.status = 'pending'`).all(d))p.add(String(h.dispatch_id));for(let h of e.db.prepare(`SELECT DISTINCT r.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN federation_relay_items AS r INDEXED BY idx_federation_relay_unacked
             ON r.direction = 'to_home' AND r.dispatch_id = target.value
          WHERE r.acked_at IS NULL`).all(d))_.add(String(h.dispatch_id));for(let h of e.db.prepare(`SELECT DISTINCT u.dispatch_id
           FROM json_each(?) AS target
           CROSS JOIN unread_worker_report_dispatches AS u
             ON u.dispatch_id = target.value
           LEFT JOIN messages AS m ON unlikely(m.id = u.message_id)
          WHERE m.id IS NULL
             OR NOT (${Vr("AND +q.dispatch_id = u.dispatch_id")})`).all(d))_.add(String(h.dispatch_id));let E=nd(s,u,r,o);if(E.size>0)for(let h of e.db.prepare(`SELECT DISTINCT m.from_handle
             FROM json_each(?) AS target
             CROSS JOIN messages AS m INDEXED BY idx_messages_unread_worker_reports
               ON m.from_handle = target.value
            WHERE m.read = 0
              AND m.delivery_contract <> 'audit_only'
              AND m.type IN ${td}
              AND NOT (${Vr()})`).all(JSON.stringify([...E])))m.add(String(h.from_handle))}let f=Ue(e,[...i,...l]);return{localDispatches:r,remoteAttachments:o,worktreeTerminals:i,dispatchTerminals:l,dispatchMetaById:u,dispatchIdsByWorktree:a,pendingQuestionDispatches:p,unreadReportDispatches:_,unreadReportHandles:m,unheldExternalTerminalIds:f}}function nd(e,t,n,r){let o=new Set;for(let i of e){o.add(`dispatch:${i}`);let a=t.get(i);a?.assignee_handle&&o.add(a.assignee_handle),a?.assignee_orca_session_id&&Bt(a.assignee_orca_session_id)&&o.add(qr(a.assignee_orca_session_id))}for(let i of[...n,...r])i.terminal_handle&&o.add(i.terminal_handle);return o}function eo(e,t,n){let r=n?.get(t);if(r)return r;let o=e.dispatch(t);if(!o)return;let i=o,a=l=>e.ownedResource(l)??e.formerResource(l),s=new Set([i.id]),c=l=>{for(let u of s)n?.set(u,l);return l},d=a(i.id);for(let l=o;!d&&l.follow_up_of_dispatch_id;){let u=e.dispatch(l.follow_up_of_dispatch_id);if(!u||s.has(u.id))break;s.add(u.id),l=u,d=a(u.id)}for(;;){let l=n?.get(i.id);if(l)return c({latest:l.latest,resource:l.resource??d});let u=d&&d.owner_dispatch_id!==i.id?d:void 0,p=e.followUp(i.id)??(u?e.dispatch(u.owner_dispatch_id):void 0);if(!p||s.has(p.id))return c({latest:i,resource:d});s.add(p.id),i=p,d=a(p.id)??d}}var rd="turn_failure",qt=`{"provenance":"${rd}",`;function $e(e){return e?.startsWith(qt)===!0}function to(e,t){return($e(e)?null:e)??($e(t)?t??null:null)}function no(e){return`substr(${e}, 1, ${qt.length}) = '${qt}'`}function Kt(e){return`CASE WHEN ${no(e)} THEN NULL ELSE ${e} END`}var ro=`COALESCE(
  ${Kt("t.result")},
  CASE WHEN ${no("d.last_failure")} THEN d.last_failure END)`;var oo=["note","tip","important","warning","caution"],$f=["dataCallout",...oo];function io(e){return oo.find(t=>t===e)??null}var id="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",jt="#{1,6}(?:\\s|$)|(?:-[\\t ]*){3,}$|(?:_[ \\t]*){3,}$|(?:\\*[ \\t]*){3,}$",so=[`</?(?:${id})(?: +|/?>|$)`,"<(?:script|pre|style|textarea|!--)"].join("|"),eh=new RegExp(`^ {0,3}(?:${jt})`),th=new RegExp(`^ {0,3}(?:${jt}|(?:=+|-+)[ \\t]*$)`),nh=new RegExp(`^ {0,3}(?:(?:[*+-]|\\d{1,9}[.)])(?:[ \\t]|$)|${so})`,"i"),sd=new RegExp(`^ {0,3}(?:${jt}|(?:[*+-]|1[.)])[ \\t]|${so})`,"i");function ao(e){return sd.test(e)||e.startsWith(">")||e.startsWith("```")||e.startsWith("~~~")}function co(e,t){let n=t;for(;e[n]==="`";)n+=1;return n}var ad=/^ {0,3}>/,dd=/^ {0,3}>[ \t]*$/,cd=/^ {0,3}>[^\p{L}\p{N}]*[\p{L}\p{N}]/u,ld=/^ {0,3}>(\t| ?)(.*)$/,ud=/^ {0,3}(?:=+|-+)[ \t]*$/;function lo(e,t){let n=/^>(?:\t| {1,4})\[!([a-z]+)\][ \t]*$/i.exec(e[t])?.[1].toLowerCase();if(io(n)===null||ad.test(e[t-1]??""))return!1;let r=t+1;for(;dd.test(e[r]??"");)r+=1;return cd.test(e[r]??"")&&(r>t+1||!pd(e,r))}function pd(e,t){for(let n=t;n<e.length;n+=1){let r=ld.exec(e[n]),o=r?(r[1]==="	"?"  ":"")+r[2]:"";if(ud.test(o))return!0;if(!o.trim()||ao(o.replace(/^ {1,3}(?! )/,"")))return!1}return!1}var Be=String.raw`\*\*(?<=[/\\]\*\*)(?=[/\\]|\.\w)`,_d=/(["'])!?((?! )(?=(?:[^\s"'*]| )*\*)[\p{L}\p{M}\p{N}_.,{}@~$/?*[\] -]+)(?<! )(?=\1)/gu;function uo(e,t){if(!e.includes("*")||!(e.includes('"')||e.includes("'")))return e;let n=-1;return e.replace(_d,(r,o,i,a)=>{if(a===n||i.includes(" ")&&(/[\p{L}\p{N}]/u.test(e[a-1]??"")||/(?:^| )(?:[*_]+[^\s*_/.]|(?=[*_])\S*[^\s*_/][*_]+(?: |$))/.test(i)))return r;if(a>0&&/^(?:[*_].*[*_]$|\*{1,2}\.)/.test(i)&&!/[\s,=+[]/.test(e[a-1])){let s=e.lastIndexOf(o,a-1);if(s>n&&(e[a-1]!=="("||/[*_]/.test(e[s-1]))&&(s===0||/[\s*_([{]/.test(e[s-1]))&&!/^[\s,)\]}]|^:$/.test(e.slice(s+1,a)))return r}return/[^/]\*\*|\*\*(?!\/|$|\.[\p{L}\p{N}_])/u.test(i)||!/(?:^|\/)\*{1,2}\/.|\/\*{1,2}$|(?:^|\/)\*{1,2}\.[\p{L}\p{M}\p{N}_.,{}-]+$|(?:^|\/)\*\.(?:[\p{L}\p{M}\p{N}_ -]+\.)*\*$/u.test(i)?r:(n=a+r.length,t(r))})}function gd(e,t){let n=0;for(let r=t-1;r>=0&&e.charCodeAt(r)===92;r-=1)n+=1;return n%2===1}function po(e,t){if(!e.includes("`"))return e;let n=[],r=[],o=new Map;for(let c=e.indexOf("`");c!==-1;c=e.indexOf("`",c)){let d=n.length;n.push(c);let l=co(e,c);r.push(l);let u=l-c,p=o.get(u);p||(p=[],o.set(u,p)),p.push(d),c=l}let i=new Map,a=[],s=0;for(let c=0;c<n.length;){let d=n[c],l=r[c],u=gd(e,d)?d+1:d,p=l-u;if(p===0){c+=1;continue}let _=o.get(p);if(!_){c+=1;continue}let m=i.get(p)??0;for(;m<_.length&&_[m]<=c;)m+=1;if(i.set(p,m),m>=_.length){c+=1;continue}let f=_[m],g=e.slice(l,n[f]);g.startsWith(" ")&&g.endsWith(" ")&&/[^ ]/.test(g)&&(g=g.slice(1,-1)),a.push(e.slice(s,u),t(g,e.slice(u,r[f]))),s=r[f],c=f+1}return a.push(e.slice(s)),a.join("")}function _o(e){return new Map(e.split(" ").map(t=>[t.slice(0,-1),t.slice(-1)]))}var uh=_o(`amp& lt< gt> quot" apos' nbsp\xA0 ndash\u2013 mdash\u2014 hellip\u2026 lsquo\u2018 rsquo\u2019 sbquo\u201A ldquo\u201C rdquo\u201D bdquo\u201E laquo\xAB raquo\xBB lsaquo\u2039 rsaquo\u203A middot\xB7 bull\u2022 copy\xA9 reg\xAE trade\u2122 times\xD7 deg\xB0 euro\u20AC pound\xA3 yen\xA5 cent\xA2 sect\xA7 para\xB6 rarr\u2192 larr\u2190 rArr\u21D2 lArr\u21D0 Rarr\u21A0 Larr\u219E Lt\u226A Gt\u226B`),ph=_o(['excl! QUOT" num# dollar$ percnt% AMP& lpar( rpar) ast* midast* plus+ comma, period. sol/',"colon: semi; LT< equals= GT> quest? commat@ lbrack[ lsqb[ bsol\\ rbrack] rsqb] Hat^ UnderBar_","lowbar_ DiacriticalGrave` grave` lbrace{ lcub{ VerticalLine| verbar| vert| rbrace} rcub}","NonBreakingSpace\xA0 iexcl\xA1 curren\xA4 brvbar\xA6 Dot\xA8 DoubleDot\xA8 die\xA8 uml\xA8 COPY\xA9 ordf\xAA not\xAC","shy\xAD REG\xAE circledR\xAE macr\xAF strns\xAF PlusMinus\xB1 plusmn\xB1 pm\xB1 sup2\xB2 sup3\xB3 DiacriticalAcute\xB4","acute\xB4 micro\xB5 CenterDot\xB7 centerdot\xB7 Cedilla\xB8 cedil\xB8 sup1\xB9 ordm\xBA frac14\xBC frac12\xBD half\xBD frac34\xBE","iquest\xBF Agrave\xC0 Aacute\xC1 Acirc\xC2 Atilde\xC3 Auml\xC4 Aring\xC5 angst\xC5 AElig\xC6 Ccedil\xC7 Egrave\xC8 Eacute\xC9","Ecirc\xCA Euml\xCB Igrave\xCC Iacute\xCD Icirc\xCE Iuml\xCF ETH\xD0 Ntilde\xD1 Ograve\xD2 Oacute\xD3 Ocirc\xD4 Otilde\xD5 Ouml\xD6","Oslash\xD8 Ugrave\xD9 Uacute\xDA Ucirc\xDB Uuml\xDC Yacute\xDD THORN\xDE szlig\xDF agrave\xE0 aacute\xE1 acirc\xE2 atilde\xE3","auml\xE4 aring\xE5 aelig\xE6 ccedil\xE7 egrave\xE8 eacute\xE9 ecirc\xEA euml\xEB igrave\xEC iacute\xED icirc\xEE iuml\xEF eth\xF0","ntilde\xF1 ograve\xF2 oacute\xF3 ocirc\xF4 otilde\xF5 ouml\xF6 div\xF7 divide\xF7 oslash\xF8 ugrave\xF9 uacute\xFA ucirc\xFB uuml\xFC","yacute\xFD thorn\xFE yuml\xFF","Alpha\u0391 Beta\u0392 Gamma\u0393 Delta\u0394 Epsilon\u0395 Zeta\u0396 Eta\u0397 Theta\u0398 Iota\u0399 Kappa\u039A Lambda\u039B Mu\u039C Nu\u039D Xi\u039E","Omicron\u039F Pi\u03A0 Rho\u03A1 Sigma\u03A3 Tau\u03A4 Upsilon\u03A5 Phi\u03A6 Chi\u03A7 Psi\u03A8 Omega\u03A9 alpha\u03B1 beta\u03B2 gamma\u03B3 delta\u03B4","epsilon\u03B5 zeta\u03B6 eta\u03B7 theta\u03B8 iota\u03B9 kappa\u03BA lambda\u03BB mu\u03BC nu\u03BD xi\u03BE omicron\u03BF pi\u03C0 rho\u03C1 sigmaf\u03C2 sigma\u03C3","tau\u03C4 upsilon\u03C5 phi\u03C6 chi\u03C7 psi\u03C8 omega\u03C9 thetasym\u03D1 upsih\u03D2 piv\u03D6","OElig\u0152 oelig\u0153 Scaron\u0160 scaron\u0161 Yuml\u0178 fnof\u0192 circ\u02C6 tilde\u02DC ensp\u2002 emsp\u2003 thinsp\u2009","zwnj\u200C zwj\u200D lrm\u200E rlm\u200F dagger\u2020 Dagger\u2021 permil\u2030 prime\u2032 Prime\u2033 oline\u203E frasl\u2044","image\u2111 weierp\u2118 real\u211C alefsym\u2135 uarr\u2191 darr\u2193 harr\u2194 crarr\u21B5 uArr\u21D1 dArr\u21D3 hArr\u21D4 forall\u2200 part\u2202 exist\u2203","empty\u2205 nabla\u2207 isin\u2208 notin\u2209 ni\u220B prod\u220F sum\u2211 minus\u2212 lowast\u2217 radic\u221A prop\u221D infin\u221E ang\u2220 and\u2227 or\u2228","cap\u2229 cup\u222A int\u222B there4\u2234 sim\u223C cong\u2245 asymp\u2248 ne\u2260 equiv\u2261 le\u2264 ge\u2265 sub\u2282 sup\u2283 nsub\u2284 sube\u2286 supe\u2287 oplus\u2295","otimes\u2297 perp\u22A5 sdot\u22C5 lceil\u2308 rceil\u2309 lfloor\u230A rfloor\u230B loz\u25CA spades\u2660 clubs\u2663 hearts\u2665 diams\u2666 lang\u27E8","rang\u27E9","check\u2713 checkmark\u2713 cross\u2717 malt\u2720 maltese\u2720 sext\u2736 VerticalSeparator\u2758 lbbrk\u2772 rbbrk\u2773"].join(" "));var go=/[A-Za-z0-9]/,mo=/\w/;function fo(e,t){if(t>0&&mo.test(e[t-1]))return-1;for(let n=t+2;n<e.length;n+=1){if(go.test(e[n])||e[n]==="_"&&n>t+2&&go.test(e[n+1]??""))continue;if(e[n]!=="_"||e[n+1]!=="_"||n<=t+2)return-1;let r=n+2;return mo.test(e[r]??"")||/^[A-Z][a-z]+$/.test(e.slice(t+2,n))?-1:r}return-1}var Gt="",zt="",md=new RegExp(`${Gt}(\\d+)${zt}`,"g"),fd=new RegExp(`[${Gt}${zt}]`,"g"),ho=String.raw`[/\\](?=\*(?![/\\]|\.\w))`,hd=new RegExp(String.raw`(^|[^\w*/\\]|${ho})\*((?:[^\s*][^*]*?)?(?:[^\s*/\\]|${ho}))\*(?=[^\w*]|$)`,"g"),Sd=String.raw`(?<=\d)\*\*(?=[A-Za-z0-9])|(?<=[A-Za-z])\*\*(?=\d)`,Ed=new RegExp(String.raw`(?!${Be}|${Sd})\*\*(?=\S)((?:${Be}|(?!\*\*).)+?)(?<=\S)(?!${Be})\*\*`,"g"),Rd=8,Ad=/(?<![\p{L}\p{M}\p{N}_])_([^\s_](?:[^_]*?[^\s_])?)_(?![\p{L}\p{M}\p{N}_])/gu,kd=/(?<![\p{L}\p{N}_])__(?=\S)((?:(?!__).)+?)(?<=\S)__(?!_*[\p{L}\p{N}])/gu,Td=/\s/;function ie(e,t,n){let r=e.indexOf(t,n);return r===-1?e.length:r}function wd(e){if(!e.includes("]("))return e;let t=[],n=[],r=[],o=[],i=0,a=ie(e,"[",0),s=ie(e,"]",0),c=ie(e,"\\",0);for(let u=0;;){a<u&&(a=ie(e,"[",u)),s<u&&(s=ie(e,"]",u)),c<u&&(c=ie(e,"\\",u));let p=Math.min(a,s,c);if(p===e.length)break;if(u=p+1,p===c){(e[p+1]==="["||e[p+1]==="]")&&(o.push(t.length),t.push(-1),n.push(p+1)),u=p+2;continue}if(p===a){r.push(t.length),t.push(-1),n.push(p+1);continue}let _=r.pop(),m=p+1;if(_===void 0||e[m]!=="(")continue;let f=-1;if(m>=i){let E=0,h="",k=m+1;for(;k<e.length;k++){let A=e[k];if(A==="\\")k++;else if(h)A===h&&(h="");else if(A==="("){if(E!==0)break;E=1}else if(A===")"){if(E===0){f=k;break}E=0}else(A==='"'||A==="'")&&E===0&&Td.test(e[k-1])&&(h=A)}i=k}if(f===-1&&(f=e.indexOf(")",m+1)),f===-1)break;let g=n[_]-1;t[_]=e[g-1]==="!"?g-1:g;for(let E=o.at(-1);E!==void 0&&E>_;E=o.at(-1))t[E]=n[E]-1,o.pop();t.push(p),n.push(f+1),u=f+1}let d="",l=0;for(let u=0;u<t.length;u++)t[u]!==-1&&(d+=e.slice(l,t[u]),l=n[u]);return d+e.slice(l)}function Od(e){let t=e;for(let n=0;n<Rd;n++){let r=t.replace(Ed,"$1");if(r===t)break;t=r}return t}function bd(e,t){return Od(uo(wd(e),t)).replace(kd,(n,r,o,i)=>fo(i,o)===o+n.length?n:r).replace(Ad,"$1").replace(hd,"$1$2")}function yd(e){return e.replace(/^(?:>(?=[\s>]|$)\s*)+/,"").replace(/^(?:#{1,6}(?:\s+|$)|(?:[-*+]|\d+[.)])(?:\s+|$)(?:\[[ xX]\]\s+|(?:>(?=[\s>]|$)\s*)+)?)/,"")}function Nd(e,t,n,r){let o=[],i=s=>`${Gt}${o.push(s)-1}${zt}`,a=r(n(e.replace(fd,""),i).trim());return(t?t(a):bd(a,i)).replace(md,(s,c)=>o[Number(c)]??"").trim()}function So(e,{lineLimit:t,skipLine:n,inline:r,codeSpans:o=po,blockMarks:i=yd,keepAlertMarker:a=!1}={}){let s=e.split(/\r?\n/);for(let[c,d]of s.entries()){let l=n?.test(d)||!a&&lo(s,c)?"":Nd(d.slice(0,t),r,o,i);if(l)return l}return""}var Eo=80,Id=160,Cd=4e3;function qe(e){let t=Jt(e.taskTitle,Eo)||Ld(e.spec),n=Jt(e.displayName,Id)||t;return{taskTitle:t,displayName:n}}function Ld(e){return Jt(So(e,{lineLimit:Cd})||e,Eo)}function Jt(e,t){if(!e)return"";let n=e.trim().replace(/\s+/g," ");return n?n.length<=t?n:`${xd(n.slice(0,t-3)).trimEnd()}...`:""}function xd(e){if(e.length===0)return e;let t=e.charCodeAt(e.length-1);return t>=55296&&t<=56319?e.slice(0,-1):e}var Dd=I(gt),vd=gt.map(e=>e==="result"?"NULL AS result":e).join(", "),Wd=`WITH RECURSIVE chain(id) AS (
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
SELECT ${ht}
  FROM dispatch_contexts
 WHERE id IN (SELECT id FROM chain)`,Md=`SELECT ${P}
  FROM worker_terminal_resources
 WHERE owner_dispatch_id IN (SELECT value FROM json_each(?))`,Fd=`SELECT p.dispatch_id, p.resource_id
  FROM worker_terminal_resource_prior_owners p
  JOIN worker_terminal_resources r ON r.id = p.resource_id
 WHERE p.dispatch_id IN (SELECT value FROM json_each(?))
 ORDER BY r.updated_at DESC`,Pd=`SELECT ${P}
  FROM worker_terminal_resources
 WHERE id IN (SELECT value FROM json_each(?))`,Hd=`SELECT ${ht}
  FROM dispatch_contexts
 WHERE id IN (SELECT value FROM json_each(?))`,Ud=`SELECT ${Dd}
  FROM tasks
 WHERE id IN (SELECT value FROM json_each(?))`,$d=`SELECT ${vd}
  FROM tasks
 WHERE id IN (SELECT value FROM json_each(?))`,Bd=`SELECT ${Xn}
  FROM worker_dispatches
 WHERE dispatch_id IN (SELECT value FROM json_each(?))`,qd=`SELECT ${Et}
  FROM federated_dispatches
 WHERE dispatch_id IN (SELECT value FROM json_each(?))`,Kd=`SELECT ${I(P.split(", "),"r")}
  FROM json_each(?) AS h
  JOIN worker_terminal_resources r ON r.rowid = (
    SELECT rowid FROM worker_terminal_resources
     WHERE terminal_handle = h.value
     ${re}
  )`,jd=`SELECT d.id, ${ro} AS result
  FROM dispatch_contexts d LEFT JOIN tasks t ON t.id = d.task_id
  WHERE d.id IN (SELECT value FROM json_each(?))`;function Ro(e,t,n){let r=n??new Map,o=new Map,i=new Map,a=new Map,s=new Map,c=new Set,d=[...new Set(t)].filter(u=>!r.has(u));for(;d.length>0;){let u=e.db.prepare(Wd).all(JSON.stringify(d));for(let g of d)c.add(g);let p=[];for(let g of u)o.has(g.id)||(o.set(g.id,g),p.push(g.id)),c.add(g.id),g.follow_up_of_dispatch_id&&i.set(g.follow_up_of_dispatch_id,g);if(p.length===0)break;let _=e.db.prepare(Md).all(JSON.stringify(p));for(let g of _)a.set(g.owner_dispatch_id,g);let m=p.filter(g=>!a.has(g)),f=new Set;if(m.length>0){let g=e.db.prepare(Fd).all(JSON.stringify(m)),E=new Map;for(let k of g)E.has(k.dispatch_id)||E.set(k.dispatch_id,k.resource_id);let h=[...new Set(E.values())];if(h.length>0){let k=e.db.prepare(Pd).all(JSON.stringify(h)),A=new Map(k.map(C=>[C.id,C]));for(let[C,j]of E){let G=A.get(j);G&&(s.set(C,G),c.has(G.owner_dispatch_id)||f.add(G.owner_dispatch_id))}}}d=[...f]}let l={dispatch:u=>o.get(u),ownedResource:u=>a.get(u),formerResource:u=>s.get(u),followUp:u=>i.get(u)};for(let u of t)eo(l,u,r);return{lineages:r,dispatches:o}}function Ke(e,t,n={}){let r=[...new Set(t)],o=new Map(n.existingDispatches),i=r.filter(m=>!o.has(m));if(i.length>0){let m=e.db.prepare(Hd).all(JSON.stringify(i));for(let f of m)o.set(f.id,f)}let a=new Set(n.extraTaskIds??[]);for(let m of r){let f=o.get(m)?.task_id;f&&a.add(f)}let s=new Map,c=n.compactTasks?new Map:void 0,d=n.compactTasks&&n.includeTaskResults!==!1?new Map:void 0;if(a.size>0){let m=n.includeTaskResults===!1?$d:Ud,f=e.db.prepare(m).all(JSON.stringify([...a]));for(let g of f)if(n.compactTasks){let E=qe({spec:g.spec,taskTitle:g.task_title,displayName:g.display_name});c.set(g.id,E.taskTitle||E.displayName||null),d&&g.result!==null&&!$e(g.result)&&d.set(g.id,g.result?xe(g.result):null),s.set(g.id,{...g,spec:"",result:null})}else s.set(g.id,g)}let l=new Map,u=new Map;if(r.length>0){let m=e.db.prepare(Bd).all(JSON.stringify(r));for(let g of m)l.set(g.dispatch_id,g);let f=e.db.prepare(qd).all(JSON.stringify(r));for(let g of f)u.set(g.dispatch_id,g)}let p=new Map,_=[...new Set(n.structuredHandlesToFetch??[])];if(_.length>0){let m=e.db.prepare(Kd).all(JSON.stringify(_));for(let f of m)p.set(f.terminal_handle,f)}return{dispatches:o,tasks:s,...c?{taskTitles:c}:{},...d?{taskSummaries:d}:{},workerDispatches:l,federatedDispatches:u,resourcesByHandle:p}}function Ao(e,t){let n=[...new Set(t)],r=new Map;if(n.length===0)return r;let o=e.db.prepare(jd).all(JSON.stringify(n));for(let i of o)r.set(i.id,i.result);return r}function Jd(e){return`(${e}.task_settled_here = 0 AND ${Xt(e)})`}function Xt(e){return`(${e}.status IN ('pending', 'dispatched') AND (${e}.task_settled_here = 0 OR ${e}.stop_owed = 1)
    AND (${e}.worker_state IS NULL
      OR ${e}.worker_state NOT IN ('succeeded', 'failed', 'stopped', 'abandoned'))
    AND EXISTS (SELECT 1 FROM main.remote_run_links link
      WHERE link.conversation_id = ${e}.conversation_id AND link.state = 'open')
    AND NOT EXISTS (SELECT 1 FROM main.dispatch_contexts d WHERE d.id = ${e}.dispatch_id))`}var To=`main.remote_dispatches rd INDEXED BY idx_remote_dispatches_active_creator_session
  JOIN main.tasks t ON t.id = rd.task_id AND t.run_id = rd.run_id
  WHERE rd.creator_orca_session_id = sessions.value AND ${Jd("rd")}`,Wh=`FROM json_each(?) AS sessions CROSS JOIN ${To}`,ko="unixepoch(rd.progress_updated_at, 'subsec')",Xd=`CASE WHEN ${ko} <= unixepoch('now', 'subsec')
  THEN round(${ko} * 1000) ELSE 0 END`,Yd=`CASE
  WHEN rd.worker_state IN ('start_unknown', 'stop_unknown') THEN
    unixepoch(rd.updated_at, 'subsec') > unixepoch('now', 'subsec') - ${36e5/1e3}
  WHEN rd.worker_state IN ('starting', 'stopping') OR rd.status = 'pending' THEN 1
  ELSE max(coalesce(unixepoch(rd.updated_at, 'subsec'), 0) * 1000, ${Xd})
    > unixepoch('now', 'subsec') * 1000 - ${864e5} END`,wo=`SELECT sessions.value AS creator_orca_session_id,
  (SELECT rd.dispatch_id FROM ${To} AND ${Yd} LIMIT 1) AS id FROM json_each(?) AS sessions`;var Oo=["dispatch_id","conversation_id","run_id","environment_id","task_id","status","worker_state","last_failure","agent","last_report","dispatched_at","completed_at","progress_note","progress_updated_at","stop_owed","stop_count","stop_attempt","stop_retries","stop_retry_at","stop_last_error","task_settled_here","created_at","updated_at","creator_orca_session_id","creator_pane_key","creator_handle","creator_turn_source","asker_proven","worktree_id"],Qd=v()(Oo),Vd=I(Oo,"record"),Zd=v()(["message_id","conversation_id","run_id","environment_id","dispatch_id","taken_by","awaiting","ended"]),Ph=v()(["conversation_id","run_id","environment_id","peer_fingerprint","home_fingerprint","pairing_revision","peer_run_id","server_name","state","cancel_key","cancel_attempt","cancel_retries","cancel_retry_at","last_imported_sequence","last_error","created_at"]),Hh=v()(["message_id","conversation_id","server_key","environment_id","root_session","bot_id","payload","state","created_at"]);var je=`(rd.worker_state IN ('succeeded', 'failed', 'stopped', 'abandoned')
        OR (rd.worker_state IS NULL AND rd.status NOT IN ('pending', 'dispatched')))`,bo=`
  SELECT message_id, status, told FROM question_threads
  UNION ALL
  SELECT q.message_id,
    CASE WHEN q.ended = 'answered' THEN 'answered'
      WHEN ${je} THEN 'closed'
      ELSE 'pending' END AS status,
    NULLIF(q.ended, 'answered') AS told
  FROM remote_owned_questions q LEFT JOIN remote_dispatches rd ON rd.dispatch_id = q.dispatch_id`,yo=`SELECT message_id FROM (${bo}) WHERE status = 'pending'`;function No(e){let t=e.db.prepare(`SELECT status, told FROM (${bo}) WHERE message_id = ?`);return n=>t.get(n)}function Io(e){return`('${x}' || ${e})`}function ec(e){return`(CASE WHEN ${e}.coordinator_orca_session_id_generation = ${e}.consumer_generation
    THEN ${e}.coordinator_orca_session_id END)`}function tc(e){return Io(ec(e))}function Co(e){return`(${e}.coordinator_handle, ${tc(e)})`}var nc=["succeeded","failed","stopped","abandoned"];var Lo=["pending","dispatched"];function xo(e){return e.worker_state===null?!Lo.includes(e.status):nc.includes(e.worker_state)}function Do(e){return Lo.includes(e.status)}var RS=`UPDATE remote_owned_questions SET held_by = ?3
  WHERE message_id = ?1 AND dispatch_id = ?2 AND EXISTS (SELECT 1 FROM runs r
    WHERE r.id = run_id AND ?3 IN ${Co("r")})`;var vo=`WITH local_recent AS (
    SELECT id, created_at, rowid AS seq, creator_turn_source, 0 AS remote
    FROM dispatch_contexts INDEXED BY idx_dispatch_creator_orca_session_id
    WHERE creator_orca_session_id = ?1 ORDER BY rowid DESC LIMIT ?2
  ), remote_recent AS (
    SELECT dispatch_id AS id, created_at, rowid AS seq, creator_turn_source, 1 AS remote
    FROM remote_dispatches rd INDEXED BY idx_remote_dispatches_creator_session
    WHERE creator_orca_session_id = ?1
      AND NOT EXISTS (SELECT 1 FROM dispatch_contexts d WHERE d.id = rd.dispatch_id)
    ORDER BY rowid DESC LIMIT ?2
  ), recent AS (
    SELECT id, created_at, seq, creator_turn_source, remote FROM local_recent
    UNION ALL SELECT id, created_at, seq, creator_turn_source, remote FROM remote_recent
    ORDER BY created_at DESC, seq DESC, id DESC LIMIT ?2
  ), eligible AS (
    SELECT id, created_at, seq, creator_turn_source, remote FROM recent
    UNION SELECT id, created_at, rowid, creator_turn_source, 0
      FROM dispatch_contexts INDEXED BY idx_dispatch_active_creator_orca_session
      WHERE creator_orca_session_id = ?1 AND status IN ('pending', 'dispatched')
    UNION SELECT dispatch_id, created_at, rowid, creator_turn_source, 1
      FROM remote_dispatches rd INDEXED BY idx_remote_dispatches_active_creator_session
      WHERE creator_orca_session_id = ?1 AND ${Xt("rd")}
  ), ranked AS (
    SELECT id, remote, row_number() OVER (ORDER BY created_at DESC, seq DESC, id DESC) - 1 AS position
    FROM eligible WHERE ?3 = 0 OR creator_turn_source = 'connector'
  )
  SELECT ids.id, ids.position, rd.dispatch_id, rd.task_id, rd.run_id, rd.environment_id,
  rd.status, rd.worker_state, rd.last_failure, rd.agent, rd.progress_note, rd.progress_updated_at,
  rd.task_settled_here, rd.created_at, rd.updated_at, rd.worktree_id, rd.last_report,
  link.state AS link_state, t.task_title, t.display_name,
  CASE WHEN COALESCE(trim(t.task_title), '') = '' THEN t.spec END AS spec,
  CASE WHEN p.dispatch_id = rd.dispatch_id THEN t.completed_at END AS task_completed_at,
  CASE WHEN p.dispatch_id = rd.dispatch_id AND t.status IN ('completed', 'failed')
    THEN t.result END AS task_result,
  EXISTS (SELECT 1 FROM remote_owned_questions q JOIN messages m ON m.id = q.message_id
    WHERE q.run_id = rd.run_id AND q.dispatch_id = rd.dispatch_id AND q.ended IS NULL) AS pending_question
  FROM ranked ids
  LEFT JOIN remote_dispatches rd ON ids.remote = 1 AND rd.dispatch_id = ids.id AND rd.creator_orca_session_id = ?1
  LEFT JOIN remote_run_links link ON link.conversation_id = rd.conversation_id
  LEFT JOIN tasks t ON t.id = rd.task_id AND t.run_id = rd.run_id
  LEFT JOIN remote_placements p ON p.task_id = rd.task_id AND p.state = 'accepted'`;function Wo(e){let t=[],n=[],r=[];for(let o of e)n[o.position]=o.id,o.dispatch_id===null?t.push(o.id):r[o.position]=oc(o);return{dispatchIds:t,paired:r.length?{order:n,workers:r.filter(Boolean)}:void 0}}function rc(e,t){if(!(t!=="unverifiable"||!Do(e)||e.task_settled_here||e.link_state!=="open")){if(e.worker_state==="stopping")return"stopping";if(!(e.worker_state==="start_unknown"||e.worker_state==="stop_unknown")&&(e.worker_state==="starting"||e.status==="pending"))return"starting"}}function oc(e){let t=xo(e),n=e.link_state==="closed",r=t?e.worker_state==="succeeded"||e.worker_state===null&&e.status==="completed"?"completed":e.worker_state==="stopped"?"stopped":"failed":n?"failed":"unverifiable",o=rc(e,r),i=qe({spec:e.spec??"",taskTitle:e.task_title,displayName:e.display_name}),a=to(e.task_result,e.last_failure)||e.last_report,s=e.status==="dispatched"&&!e.task_settled_here&&r==="unverifiable"&&e.progress_note;return{dispatchId:e.dispatch_id,taskId:e.task_id,runId:e.run_id,title:i.taskTitle||i.displayName||e.task_id,agent:e.agent,state:r,...o?{phase:o}:{},activity:"unknown",pendingQuestion:!n&&!t&&e.pending_question===1,liveness:t&&e.worker_state!=="abandoned"?"exited":"unverifiable",host:"remote",hostEnvironmentId:e.environment_id,worktreeId:e.worktree_id,address:null,paneKey:null,chatSessionId:null,summary:a?xe(a):null,...s?{progressNote:s,progressUpdatedAt:pe(e.progress_updated_at)}:{},startedAt:pe(e.created_at)??Date.now(),settledAt:t?pe(e.updated_at):n?pe(e.task_completed_at):null}}var ic=`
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
  ORDER BY rowid DESC`;function Ge(e,t,n){if("paneKeys"in t&&t.orcaSessionIds.length===0&&t.paneKeys.length===0)return[];let r="session"in t?{sql:vo,args:[t.session,n,Number(t.connectorOnly)]}:"remoteDockSessions"in t?{sql:wo,args:[JSON.stringify(t.remoteDockSessions)]}:{sql:ic,args:[JSON.stringify(t.orcaSessionIds),JSON.stringify(t.paneKeys),n]},o=e.db.prepare(r.sql),i="session"in t&&t.stream?t.stream(o,...r.args):o.all(...r.args);if("session"in t)return Wo(i);let a=[];for(let s of i)typeof s!="object"||s===null||!("id"in s)||typeof s.id!="string"||a.push({id:s.id,creatorOrcaSessionId:"creator_orca_session_id"in s&&typeof s.creator_orca_session_id=="string"?s.creator_orca_session_id:null,creatorPaneKey:"creator_pane_key"in s&&typeof s.creator_pane_key=="string"?s.creator_pane_key:null,creatorTurnSource:"creator_turn_source"in s&&s.creator_turn_source==="connector"?"connector":null});return a}function Mo(e,t,n){let{dispatchIds:r,paired:o}="dispatchIds"in t?{dispatchIds:t.dispatchIds,paired:void 0}:Ge(e,{...t,stream:n},Le),i=r.length>0?W(e,{dispatchIds:[...r]}):[];if(i.length===0)return{paired:o,rows:[],attentionFacts:new Map,federatedDispatches:[],chatParties:[]};let a=i.map(c=>c.dispatchId),s=i.flatMap(c=>{let d=c.agentTerminalHandle?ke(c.agentTerminalHandle):null;return d?[d]:[]});return{paired:o,rows:i,attentionFacts:Zn(Z(e,a),t.now),federatedDispatches:Pe(e,a),chatParties:s.length>0?He(e,s):[]}}function Fo(e,t){let n=Ro(e,t),r=new Map,o=new Map;for(let a of t){let s=n.lineages.get(a);s&&(r.set(a,s),o.set(s.latest.id,s.latest))}let i=Ke(e,[...o.keys()],{existingDispatches:o,includeTaskResults:!1,compactTasks:!0});return{lineages:r,rows:i}}var sc=`WITH matched_handles AS (
  SELECT ?5 AS handle WHERE ?5 IS NOT NULL
  UNION
  SELECT terminal_handle AS handle
    FROM worker_terminal_resources
   WHERE process_incarnation = ?4 AND process_incarnation IS NOT NULL
), candidate_ids AS (
  SELECT id
    FROM dispatch_contexts
   WHERE assignee_orca_session_id = ?2 AND assignee_orca_session_id IS NOT NULL
  UNION
  SELECT id
    FROM dispatch_contexts
   WHERE assignee_handle = ?3
  UNION
  SELECT dispatch_id AS id
    FROM worker_dispatches
   WHERE agent_terminal_handle = ?3 AND agent_terminal_handle IS NOT NULL
  UNION
  SELECT owner_dispatch_id AS id
    FROM worker_terminal_resources
   WHERE process_incarnation = ?4 AND process_incarnation IS NOT NULL
  UNION
  SELECT d.id
    FROM matched_handles h
    CROSS JOIN dispatch_contexts d INDEXED BY idx_dispatch_assignee_handle
      ON d.assignee_handle = h.handle
  UNION
  SELECT w.dispatch_id AS id
    FROM matched_handles h
    CROSS JOIN worker_dispatches w INDEXED BY idx_worker_dispatches_agent_terminal_handle
      ON w.agent_terminal_handle = h.handle AND w.agent_terminal_handle IS NOT NULL
)
SELECT d.id AS dispatch_id,
       d.host_scope AS dispatch_host_scope,
       COALESCE(w.agent_terminal_handle, d.assignee_handle) AS raw_agent_terminal_handle,
       COALESCE(w.worktree_id, r.worktree_id) AS worktree_id,
       ${ge} AS handed_on_to,
       EXISTS (
         SELECT 1 FROM federated_dispatches f WHERE f.dispatch_id = d.id
       ) AS is_federated,
       r.terminal_handle AS owned_terminal_handle,
       r.pane_key AS owned_pane_key,
       r.process_incarnation AS owned_process_incarnation,
       r.worktree_id AS owned_worktree_id,
       r.host_scope AS owned_host_scope
  FROM candidate_ids c
  CROSS JOIN dispatch_contexts d ON d.id = c.id
  LEFT JOIN worker_dispatches w ON w.dispatch_id = d.id
  LEFT JOIN worker_terminal_resources r ON r.owner_dispatch_id = d.id
 WHERE d.creator_orca_session_id = ?1
   AND d.creator_turn_source = 'connector'
 ORDER BY d.created_at DESC, d.rowid DESC, d.id DESC`,ac=`SELECT terminal_handle, pane_key, process_incarnation, worktree_id, host_scope
  FROM worker_terminal_resources
 WHERE terminal_handle = ?
 ${re}`;function Po(e,t){let n=`${x}${t.workerSessionId}`,r=`${Re}${t.workerSessionId}`,o=e.db.prepare(sc).all(t.creatorSessionId,t.workerSessionId,n,r,t.structuredHandle);if(o.length===0)return[];let i=new Map,a=s=>{if(i.has(s))return i.get(s)??null;let d=e.db.prepare(ac).get(s)??null;return i.set(s,d),d};return o.map(s=>{let c=s.owned_terminal_handle!==null?{terminal_handle:s.owned_terminal_handle,pane_key:s.owned_pane_key,process_incarnation:s.owned_process_incarnation,worktree_id:s.owned_worktree_id,host_scope:s.owned_host_scope}:null,d=s.raw_agent_terminal_handle,l=d&&Ae(d)&&c?.terminal_handle!==d?a(d):null;return{dispatchId:s.dispatch_id,dispatchHostScope:s.dispatch_host_scope,rawAgentTerminalHandle:d,worktreeId:s.worktree_id,handedOn:s.handed_on_to!==null,isFederated:s.is_federated===1,ownedResource:c,handleResource:l}})}function Ho({db:e},t){return e.prepare(`WITH RECURSIVE chain(id, earlier) AS (
         SELECT id, follow_up_of_dispatch_id FROM dispatch_contexts
           WHERE status IN ('pending', 'dispatched')
         UNION SELECT d.id, d.follow_up_of_dispatch_id
           FROM chain JOIN dispatch_contexts d ON d.id = chain.earlier)
       SELECT id FROM chain LIMIT ?`).all(t).map(n=>String(n.id))}var dc=new Set(["last_failure","origin_ref","chat_lineage","effects","residual_resources","start_options","last_error","prior_owner_dispatch_ids","resume_session","spec","result","progress_note"]);function ze(e,t){return t.map(n=>{let r=e==="t"&&n==="result"?`(${Kt("t.result")})`:`${e}.${n}`;return dc.has(n)?`ifnull(length(${r}) || substr(${r}, 1, 24) || substr(${r}, -24), '~')`:`ifnull(${r}, '~')`}).join(" || char(31) || ")}var cc=`SELECT j.key AS i,
  (SELECT ${ze("d",mt)} FROM dispatch_contexts d WHERE d.id = json_extract(j.value, '$.d'))
  || char(30) || ifnull((SELECT ${ze("w",ft)} FROM worker_dispatches w WHERE w.dispatch_id = json_extract(j.value, '$.d')), '-')
  || char(30) || ifnull((SELECT ${ze("r",le)} FROM worker_terminal_resources r WHERE r.id = json_extract(j.value, '$.r')), '-')
  || char(30) || ifnull((SELECT group_concat(o.id) FROM worker_terminal_resources o WHERE o.owner_dispatch_id = json_extract(j.value, '$.d')), '-')
  || char(30) || ifnull((SELECT ${ze("t",["spec","task_title","display_name","result"])} FROM dispatch_contexts td JOIN tasks t ON t.id = td.task_id WHERE td.id = json_extract(j.value, '$.d')), '-')
  || char(30) || EXISTS(SELECT 1 FROM dispatch_contexts f WHERE f.follow_up_of_dispatch_id = json_extract(j.value, '$.d'))
  || char(30) || EXISTS(SELECT 1 FROM federated_dispatches fd WHERE fd.dispatch_id = json_extract(j.value, '$.d')) AS print,
  EXISTS(SELECT 1 FROM dispatch_contexts f WHERE f.follow_up_of_dispatch_id = json_extract(j.value, '$.d')) AS has_follow_up,
  (SELECT reason FROM worker_dock_facts WHERE dispatch_id = json_extract(j.value, '$.d')) AS reason
  FROM json_each(?) j`;function lc(e){return`${e.dispatchId}\0${e.resourceId??""}`}function Uo(e,t){let n=[...new Set(t.map(lc))];if(n.length===0)return new Map;let r=n.map(o=>{let[i,a]=o.split("\0");return{d:i,r:a||null}});try{let o=e.db.prepare(cc).all(JSON.stringify(r)),i=new Map;for(let a of o)typeof a.print=="string"&&i.set(n[Number(a.i)],{print:uc(a.print),reason:typeof a.reason=="string"?a.reason:null,hasFollowUp:Number(a.has_follow_up)===1});return i}catch{return new Map}}function uc(e){let t=3735928559,n=1103547991;for(let r=0;r<e.length;r++){let o=e.charCodeAt(r);t=Math.imul(t^o,2654435761),n=Math.imul(n^o,1597334677)}return t=Math.imul(t^t>>>16,2246822507)^Math.imul(n^n>>>13,3266489909),n=Math.imul(n^n>>>16,2246822507)^Math.imul(t^t>>>13,3266489909),4294967296*(2097151&n)+(t>>>0)}function $o(e,t){let n=new Map;try{let r=Ao(e,t);for(let o of t)n.set(o,pc(r.get(o)??null))}catch{}return n}function pc(e){if(!e?.trim())return null;try{let t=JSON.parse(e);if(t&&typeof t=="object"&&"subject"in t){let n="body"in t&&typeof t.body=="string"?t.body:null;return{subject:String(t.subject??""),body:n}}}catch{}return{subject:e.trim(),body:null}}var _c=`SELECT r.dispatch_id, r.environment_id, r.task_id, r.status,
  r.worker_state, r.agent, r.task_settled_here, r.progress_note, r.progress_updated_at,
  r.created_at, r.updated_at, t.spec, t.task_title, t.display_name,
  l.state AS link_state, l.server_name
  FROM remote_dispatches r JOIN tasks t ON t.id = r.task_id
  LEFT JOIN remote_run_links l ON l.conversation_id = r.conversation_id
  WHERE r.dispatch_id IN (SELECT value FROM json_each(?))`;function Bo(e,t){return e.db.prepare(_c).all(JSON.stringify(t))}function qo(e,t){let n=t.length?e.db.prepare(`SELECT f.dispatch_id, f.reason FROM json_each(?) selected
      CROSS JOIN worker_dock_facts f ON f.dispatch_id = selected.value WHERE f.reason IS NOT NULL`).all(JSON.stringify(t)):[];return new Map(n.map(r=>[String(r.dispatch_id),String(r.reason)]))}var gc=500,mc=1024*1024;function Ko(e,{messageId:t,mailbox:n,runId:r,pendingQuestions:o,limit:i,beforeSequence:a}){let s=[],c=[];t!==void 0&&(s.push("messages.id = ?"),c.push(t)),r!==void 0&&(s.push("run_id = ?"),c.push(r)),n!==void 0&&(s.push("to_handle = ?"),c.push(n)),a!==void 0&&(s.push("sequence < ?"),c.push(a));let d=s.length?`WHERE ${s.join(" AND ")}`:"",l=o?`(${yo}) CROSS JOIN messages ON id = message_id`:"messages",u=e.db.prepare(`SELECT ${Yn} FROM ${l} ${d} ORDER BY sequence DESC LIMIT ?`).iterate(...c,i),p=No(e),_=[],m=0;for(let f of u){let{answer_sender_snapshot:g,reply_to:E,...h}=er(f);if(m+=fc(h),_.length===gc||_.length>0&&m>mc)return{messages:_,more:!0};let k=h.type==="question"?p(h.id):void 0;_.push(k?{...h,question_status:k.status,question_told:k.told}:h)}return{messages:_,more:!1}}function fc(e){let t=0;for(let n of Object.values(e))t+=typeof n=="string"?n.length:0;return t}var Jo=`WITH boxes AS (
  SELECT value FROM json_each(?1)
  UNION ALL
  SELECT 'run:' || r.id FROM json_each(?3) a
  CROSS JOIN runs r ON r.legacy = 0 AND unlikely(r.coordinator_orca_session_id = +a.value)
  WHERE r.coordinator_orca_session_id_generation = r.consumer_generation
)`,Go="m.created_at < datetime('now', '-1 day')";function zo(e,t,n,r){return e.db.prepare(`${Jo}
         SELECT m.id, m.sequence, o.outcome IS NOT NULL AS answered, ${Go} AS old
         FROM bot_requests r INDEXED BY idx_bot_requests_to_bot
         LEFT JOIN bot_request_outcomes o ON o.message_id = r.message_id
         CROSS JOIN messages m ON m.id = r.message_id
         WHERE r.to_bot_id = ?2 AND r.purpose = 'handoff' AND o.ended_at IS NULL
           AND m.type = 'handoff' AND m.read = 1 AND m.to_handle IN (SELECT value FROM boxes)
           AND (o.outcome IN ('answered', 'posted') OR
             (o.outcome IS NULL AND json_valid(r.record) AND json_extract(r.record, '$.limitTurn') IS NULL
               AND NOT (${Go} AND EXISTS (
                 SELECT 1 FROM peer_mail_messages p
                 JOIN peer_mail_conversations c ON c.conversation_id = p.conversation_id
                 WHERE p.message_id = m.id AND c.role = 'peer'))))`).all(t,n,r)}function Xo(e,t){return e.db.prepare(`WITH chat AS (SELECT value FROM json_each(?)),
       owned AS (
         SELECT r.id FROM chat a
         CROSS JOIN runs r ON r.legacy = 0 AND unlikely(r.coordinator_orca_session_id = +a.value)
         WHERE r.coordinator_orca_session_id_generation = r.consumer_generation
       )
       SELECT 1 FROM remote_dispatches rd
       JOIN remote_run_links l ON l.conversation_id = rd.conversation_id AND l.state = 'open'
       WHERE (rd.creator_orca_session_id IN chat OR rd.run_id IN owned)
         AND rd.task_settled_here = 0 AND ${je} IS NOT TRUE
       UNION ALL
       SELECT 1 FROM remote_run_links l INDEXED BY idx_remote_run_links_open
       CROSS JOIN remote_placements p ON p.conversation_id = l.conversation_id
       WHERE l.state = 'open' AND p.state = 'reserved' AND p.never_sent_at IS NULL
         AND (p.creator_orca_session_id IN chat OR p.run_id IN owned)
       LIMIT 1`).get(t)!==void 0}var Yo=e=>JSON.stringify(e.map(t=>t.slice(x.length)));function Qo(e,{handles:t}){return Xo(e,Yo(t))}function Vo(e,{botId:t,handles:n,reports:r,idle:o,own:i=[]}){if(!n.every(S=>S.startsWith(x)))return null;let a=JSON.stringify(n),s=Yo(n),c=r.length===0?[]:e.db.prepare(`WITH chat AS (SELECT value FROM json_each(?))
       SELECT DISTINCT h.id, h.sequence FROM json_each(?) taken
       CROSS JOIN messages m ON m.id = taken.value
       CROSS JOIN attempt_observation_facts f ON f.id = 'worker_report:' || m.id
       CROSS JOIN message_dispatch_provenance p ON p.message_id = m.id AND p.dispatch_id = f.dispatch_id
       CROSS JOIN dispatch_contexts d ON d.id = f.dispatch_id AND d.task_id = f.task_id
       CROSS JOIN tasks t ON t.id = d.task_id
       CROSS JOIN runs r ON r.id = d.run_id
       CROSS JOIN messages h ON h.id = d.handoff_message_id
       CROSS JOIN bot_requests b ON b.message_id = h.id
       WHERE m.type = 'worker_done' AND m.read = 1 AND m.run_id = r.id AND m.to_handle = 'run:' || r.id
         AND f.facet = 'worker_report' AND json_valid(f.payload)
         AND json_extract(f.payload, '$.status') = 'accepted'
         AND json_extract(f.payload, '$.outcome') = 'succeeded'
         AND d.status = 'completed' AND t.status = 'completed'
         AND NOT EXISTS (SELECT 1 FROM dispatch_contexts newer
                          WHERE newer.task_id = d.task_id AND newer.rowid > d.rowid)
         AND d.creator_orca_session_id IN chat
         AND r.coordinator_orca_session_id_generation = r.consumer_generation
         AND r.coordinator_orca_session_id IN chat
         AND b.to_bot_id = ? AND b.purpose = 'handoff' AND h.read = 1
         AND NOT EXISTS (SELECT 1 FROM bot_request_outcomes o WHERE o.message_id = h.id)
         AND (h.to_handle IN (SELECT value FROM json_each(?)) OR (h.to_handle = 'run:' || h.run_id AND EXISTS (
           SELECT 1 FROM runs origin WHERE origin.id = h.run_id
             AND origin.coordinator_orca_session_id_generation = origin.consumer_generation
             AND origin.coordinator_orca_session_id IN chat)))`).all(s,JSON.stringify(r),t,a),d;if(c.length===0&&(!o||(d=zo(e,a,t,s),d.length===0))||Xo(e,s))return null;let l=e.db.prepare(`${Jo}
       SELECT CASE WHEN m.type <> 'status' OR (m.reply_to IS NULL AND m.thread_id IS NULL AND (
                     NOT EXISTS (SELECT 1 FROM bot_requests b WHERE b.message_id = m.id)
                     OR EXISTS (SELECT 1 FROM structured_mail_sends s WHERE s.message_id = m.id)))
                   THEN m.id END AS id, m.type, p.dispatch_id, d.handoff_message_id, child.sequence AS child,
              CASE WHEN json_valid(c.record) THEN json_extract(c.record, '$.answersRequest') END AS parent_id,
              EXISTS (SELECT 1 FROM structured_mail_sends s WHERE s.message_id = m.id) AS reserved
       FROM boxes box
       CROSS JOIN messages m INDEXED BY idx_messages_unread_current_inbox_type ON m.to_handle = box.value
       LEFT JOIN message_dispatch_provenance p ON p.message_id = m.id
       LEFT JOIN dispatch_contexts d ON d.id = p.dispatch_id
       LEFT JOIN bot_requests c ON c.message_id = COALESCE(m.reply_to, m.thread_id) AND c.from_bot_id = ?2
         AND c.purpose IN ('question', 'handoff')
       LEFT JOIN messages child ON child.id = c.message_id
       WHERE m.read = 0 AND m.delivery_contract = 'current_delivery'
         AND m.type IN ('worker_done', 'escalation', 'status', 'merge_ready', 'handoff', 'decision_gate', 'question')
         AND NOT (m.id IN (SELECT value FROM json_each(?4))
           AND EXISTS (SELECT 1 FROM structured_mail_sends s WHERE s.message_id = m.id))
       UNION ALL
       SELECT NULL, 'active', d.id, d.handoff_message_id, NULL, NULL, 0
       FROM json_each(?3) a
       CROSS JOIN dispatch_contexts d INDEXED BY idx_dispatch_active_creator_orca_session
         ON d.creator_orca_session_id = +a.value
       WHERE d.status IN ('pending', 'dispatched')
       UNION ALL
       SELECT NULL, 'active', d.id, d.handoff_message_id, NULL, NULL, 0
       FROM json_each(?3) a
       CROSS JOIN runs r ON r.coordinator_orca_session_id = +a.value
       CROSS JOIN dispatch_contexts d ON d.run_id = r.id
       WHERE d.status IN ('pending', 'dispatched')
         AND d.creator_orca_session_id IS NOT r.coordinator_orca_session_id
       UNION ALL
       SELECT NULL, 'child', NULL, NULL, child.sequence, json_extract(c.record, '$.answersRequest'), 0
       FROM json_each(?1) a
       CROSS JOIN open_bot_requests o ON o.from_handle = a.value
       CROSS JOIN bot_requests c ON c.message_id = o.message_id AND c.from_bot_id = ?2
       CROSS JOIN messages child ON child.id = c.message_id
       WHERE c.purpose <> 'handoff' OR json_extract(c.record, '$.group') IS NULL
       LIMIT ?5`).all(a,t,s,JSON.stringify(i),51);if(l.length>50)return null;let u=l.some(S=>S.type==="active");if(c.length===0&&u)return null;let p=new Set,_=[],m=!1,f=0;for(let S of l){if(typeof S.child=="number"){if(typeof S.parent_id!="string")return null;f=Math.max(f,S.child),p.add(S.parent_id)}if(S.type!=="status"&&(S.dispatch_id||S.type==="worker_done"||S.type==="escalation")){if(typeof S.handoff_message_id!="string")return null;p.add(S.handoff_message_id)}else if(S.type!=="status"||S.dispatch_id&&!S.handoff_message_id)continue;typeof S.id=="string"&&(_.push(S.id),(S.type!=="status"||S.reserved===1)&&(m=!0))}let g=new Set(i),E=S=>S.flatMap(({id:we,sequence:rn})=>typeof we=="string"&&typeof rn=="number"&&rn>f&&!p.has(we)&&!g.has(we)?[we]:[]),h=E(c);if(!(o&&!u&&!(h.length>0&&m)))return h.length>0?{ids:h,otherReports:_}:null;let A=d??zo(e,a,t,s),C=new Set(h),j=E(A).filter(S=>!C.has(S));if(j.length===0)return h.length>0?{ids:h,otherReports:_}:null;let G=new Set(A.filter(S=>S.answered===1).map(S=>S.id)),ki=new Set(A.filter(S=>S.old===1).map(S=>S.id)),nn=j.filter(S=>!G.has(S));return{ids:[...h,...nn],answered:j.filter(S=>G.has(S)),old:nn.filter(S=>ki.has(S)),otherReports:[]}}function Zo(e,{mailboxes:t,runId:n}){let r=n===void 0?"":"AND run_id = ?";return e.db.prepare(`SELECT value FROM json_each(?)
        WHERE EXISTS (SELECT 1 FROM messages WHERE to_handle = value ${r})
        ORDER BY key`).all(JSON.stringify(t),...n===void 0?[]:[n]).map(o=>String(o.value))}var ei=["mail_eligible","mail_unread","mail_chat_held","mail_enter_pending","mail_offered_unread","mail_never_offered","questions_eligible","questions_taken","questions_unread_without_taker","workers_succeeded","workers_failed","workers_stopped","workers_abandoned","workers_failed_circuit_broken","workers_failed_settled_report","workers_failed_worktree_creating","workers_failed_worktree_created","workers_failed_setup_start","workers_failed_setup_wait","workers_failed_terminal_create","workers_failed_terminal_creating","workers_failed_terminal_readying","workers_failed_agent_readiness","workers_failed_dispatch_input","workers_failed_turn_observation","workers_failed_process_exited","workers_failed_agent_session_lost","workers_failed_released","workers_failed_accepted","workers_failed_retained_chat_before_brief","workers_failed_remote_attach","workers_failed_worktree_resolve"],ti=["chat_completed","chat_failed","chat_cancelled","chat_open","terminal_completed","terminal_failed","terminal_cancelled","terminal_open","prelaunch_completed","prelaunch_failed","prelaunch_cancelled","prelaunch_open","failed_missing_code","failed_unrecognized_code"];var hc=[/\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g,/\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,/(?<![A-Za-z0-9])glpat-[A-Za-z0-9_-]{20,}(?:\.[0-9a-zA-Z]{2}\.[0-9a-zA-Z]{7,})?/g,/\bsk-[A-Za-z0-9_-]{20,}\b/g,/\bxox[baprse]-[A-Za-z0-9-]{10,}/g,/(?<![A-Za-z0-9])xapp-\d-[A-Za-z0-9-]{10,}/g,/(?<![A-Za-z0-9_-])(?:xai-|lin_api_)[A-Za-z0-9]{40,}(?![A-Za-z0-9_-])/g,vt(20)],Sc=[/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,/-----BEGIN PGP PRIVATE KEY BLOCK-----[\s\S]*?(?:-----END PGP PRIVATE KEY BLOCK-----|$)/g,new RegExp(String.raw`(?<=\s)(?=[\w.~+[-])(?<=${xt(String.raw`\s`)})${Dt(20)}`,"gi")];var K=String.raw`(?:[A-Za-z0-9_]+_)?(?:token|access[_-]?token|refresh[_-]?token|api[_-]?key|client[_-]?secret|secret|password|account[_-]?key|access[_-]?key|private[_-]?key)`;var Yt=String.raw`(?:\\?["'])?\s*[:=]`,Ec=String.raw`[\s,;&{]{0,8}\\?["']?\b${K}${Yt}`,wE=new RegExp(`^${K}$`,"i");var OE=new RegExp(String.raw`\b(?:(${K})${Yt}(?!${te})|authorization${Yt}(?=\s*${fe}\s))\s*`,"gi"),bE=new RegExp(String.raw`(?!${Ec}\s*[^=,;&\s])[^&\s,;]+`,"iy"),oi=String.raw`(?:\\?["']|[\u201d\u2019\u300d\u300f])?`,se=String.raw`${oi}(?:\s*[:=\uff1a\uff1d])+`,ii=String.raw`[\uff0c\u3002\uff1b\u3001\uff01\uff1f\u2026\uff08\uff09\u201d\u2019\u300d\u300f](?:[\s\u3040-\u9fff\uac00-\ud7a3]|$)`,Rc=String.raw`\s*\d{1,5}(?:[\s,;\u3040-\u9fff\uac00-\ud7a3]|${ii}|$)`,Ac=String.raw`(?:\u5bc6[\u7801\u78bc\u94a5\u9470]|\u91d1\u9470|\u53e3\u4ee4|\u4ee4\u724c|\u6b0a\u6756|\u30d1\u30b9(?:\u30ef\u30fc\u30c9|\u30d5\u30ec\u30fc\u30ba)|\ube44\ubc00\ubc88\ud638|\uc554\ud638(?:\s?\ubb38\uad6c)?|(?:\u30c8\u30fc\u30af\u30f3|\ud1a0\ud070)(?!${se}${Rc}))`,Je=String.raw`(?:${Ac}|\b${K}(?=${oi}\s*[\uff1a\uff1d]))`,Qt=String.raw`api ?(?:\u30ad\u30fc|\ud0a4)`,kc=new RegExp(String.raw`(${Je}|${Qt})${se}(?!${te})\s*`,"gi"),Te="\uE000",si=String.raw`${Te}(?:["'\x60]?${w}[:=])?${w}`,yE=new RegExp(`${kc.source}|${si}`,"gi"),ai=String.raw`\u2019(?=[\w\u00c0-\u052f])`,NE=new RegExp(String.raw`\u201c[^\r\n\u201d]*\u201d?|\u2018[^\r\n\u2019]*(?:${ai}[^\r\n\u2019${Te}]*)*\u2019?|\u300c[^\r\n\u300d]*\u300d?|\u300e[^\r\n\u300f]*\u300f?|(?:(?!${Je}${se}|${ii})[^&\s,;${Te}])+`,"iy"),IE=[Je,Qt].map(e=>new RegExp(String.raw`${e}${se}(?:([\u201c\u2018\u300c\u300e])(?:(?<=\u201c)[^\u201c\u201d]*|(?<=\u2018)[^\u2018\u2019]*|(?<=\u300c)[^\u300c\u300d]*|(?<=\u300e)[^\u300e\u300f]*))?$`,"i")),CE=new RegExp(String.raw`^ (?:\ubb38\uad6c|\u30ad\u30fc|\ud0a4)${se}`),LE=new RegExp(String.raw`(?:${Je}|${Qt})${se}\u2018[^\u2018\u2019]*(?:${ai}[^\r\n\u2018\u2019${Te}]*)*$`,"i");var Tc=new RegExp(String.raw`(?<!["'\x60])${Ct}`,"gu"),xE=new RegExp(String.raw`\b(?:${K}(?:[:=]|\\?$)|Bearer$)`,"i"),DE=new RegExp(String.raw`(?<!["'\x60])${Lt}`,"gu"),vE=new RegExp(`${Ct}$`,"u");var WE=[/(["'`])file:\/\/(?:(?!\1)[^<>\n\r])+\1/gi,/\bfile:\/\/[^\s"'`<>)]+/gi,new RegExp(It,"gi"),new RegExp(yr,"gi"),/(["'`])\/[A-Za-z0-9._-]+\/(?:(?!\1)[^<>\n\r])+\1/g,/(["'`])[A-Za-z]:\\(?:(?!\1)[^<>\n\r])+\1/gi,/(["'`])\\\\[^\\\s"'`<>\n\r)]+\\(?:(?!\1)[^<>\n\r])+\1/gi,Tc,/(?<![A-Za-z0-9./])\/[A-Za-z0-9._-]+\/(?:\\ |[^\s"'`<>)]*(?<!\\(?= )))/g,/(?<![A-Za-z0-9])[A-Za-z]:\\(?:\\ |[^\s"'`<>\n\r)]*)/gi,/\\\\[^\\\s"'`<>\n\r)]+\\(?:\\ |[^\s"'`<>\n\r)]*)/gi,/%(?:USERPROFILE|APPDATA|LOCALAPPDATA|HOMEDRIVE|HOMEPATH)%[^\s"'`<>)]*/gi],ni=String.raw`(?:(?<![A-Za-z0-9._/+~-])~(?:[\\/](?!\.)|\[redacted-path)|(?<![A-Za-z0-9])[A-Z]:(?:\/|\[redacted-path))`,ME=[new RegExp(String.raw`(["'\x60])${ni}(?:(?!\1)[^<>\n\r])+\1`,"gi"),new RegExp(String.raw`${ni}(?:\\ |[^\s"'\x60<>)])+`,"gi"),/\[redacted-path\](?:\\ [^\s"'`<>)]*)+/g],FE=new RegExp(`${Te}["'\`]?[:=]?$`),PE=new RegExp(String.raw`\b(?:${K}|authorization|bearer)(?:\\?["'\x60])?[:=]?\\?$`,"i"),ri=String.raw`(?:\\?["'\x60])?${w}[:=]`,wc=String.raw`(?=${w}${fe}(?!\S)${w}\S)`,Oc=String.raw`(?=${w}[A-Za-z0-9._~+/-]{20})`,HE=new RegExp(String.raw`(?:${K}${ri}|authorization${ri}${wc}|bearer${Oc})${w}(?!\\ )[^\s,;&]`,"iy"),UE=new RegExp(String.raw`(?<=\[redacted(?:-path|-secret)?\])${si}`,"g");var Xe={noDispatchHost:"No Orca window was available to launch the automation.",unevaluableSchedule:"Orca could not evaluate this automation and skipped the occurrence.",noRunnableHost:"This automation has no host to run on.",wslMoveInProgress:"This automation's project is moving to its WSL host, so Orca skipped this run. Runs resume when the move finishes.",wslMoveOwnedByHost:"This automation's project now runs on its WSL host, which runs this automation there. Orca no longer runs this local copy.",managedHostServer:"Needs migration to {{host}}",missedGraceWindow:"This run was past its missed-run grace window when Orca next checked.",targetMissing:"The automation host is no longer registered, so this automation has nowhere to run.",targetReplaced:"The automation host was removed and re-registered, so this automation must be re-adopted before it can run.",workspaceHostAmbiguous:"The automation workspace spans more than one host, so Orca cannot tell which one to run it on.",legacyTwinHosts:"This automation was saved before Orca tracked which host it runs on, and its project is on more than one host. Open the automation and pick the host it should run on.",targetUnavailable:"Automation run target is no longer available.",remoteSchedulingUnavailable:"Remote-server automation scheduling is not available from this Orca client yet. Run this automation on the remote server or update Orca when durable remote scheduling is available.",projectSetupMissing:"Project is not set up on the selected automation host anymore.",projectSetupNotReady:"Project setup on the selected automation host is {{setupState}}.",targetSetupMismatch:"Automation run target no longer matches the selected project host setup.",repoUnavailable:"Repository for the selected automation host is no longer available.",repoDetached:"Repository is no longer attached to the selected automation host.",projectPathChanged:"Project path for the selected automation host has changed.",automationChanged:"The automation changed before this run could launch.",destinationChanged:"The automation destination changed before this run could launch.",hooksReviewBlocked:'The agent is waiting for someone to review new or changed hooks ("Hooks need review"). Open this run and trust them, or remove them. Scheduled runs keep going and succeed once nothing needs review.',agentNeverStarted:"Automation agent never started after the prompt was submitted.",agentNoCompletion:"Automation agent did not report completion.",agentInterrupted:"The agent was interrupted before it finished this run.",agentStoppedOnError:"{{agent}} stopped on an error before it finished this run.",watchTimedOut:"Orca stopped watching this run after 6h without a completion signal.",agentDidNotReceiveQueuedPrompt:"{{agent}} did not receive this queued prompt. Open the chat before running again.",agentCouldNotConfirmPromptOpenChatRunningItAgain:"{{agent}} could not confirm this run's prompt. Open the chat before running it again.",agentCouldNotConfirmPromptOpenChat:"{{agent}} could not confirm this run's prompt. Open the chat before running again.",agentCouldNotConfirmPromptOpenRun:"{{agent}} could not confirm this run's prompt. Open the run before trying again.",agentInterruptedOpenChat:"{{agent}} was Interrupted. Open the chat or run the automation again.",agentDidNotComplete:"{{agent}} did not complete this run. Open the chat and try again.",agentDidNotStartSlept:"{{agent}} did not start (the machine may have slept or startup timed out), so it never received this run's prompt. Run the automation again.",agentResultNotRecorded:"Orca restarted before this run's result was recorded. Open {{agent}}'s chat to see how it ended.",agentCommandMissing:"Automation agent did not start; this host could not run its command ({{missingCommandLine}}).",agentNoResultWithin6h:"{{agent}} did not report a result within 6 hours. Open the chat before running again.",agentUnconfirmedAfterRestart:"{{agent}} could not confirm this run after Orca restarted. Open its workspace before running again.",agentStoppedReporting:"{{agent}} stopped reporting this run's result. Open the chat before running again.",runCancelled:"Cancelled before Orca saw it finish.",wslDistroStopped:"The WSL distro {{distro}} is stopped, so this scheduled run did not start it. Start the distro or use Run now; later runs go ahead while it runs.",wslBridgeOffline:"Projects in {{distro}} opened from Windows are offline. Move them to the {{distro}} host, or remove them from Orca. If {{distro}} uses WSL 1, convert it first: {{command}}",wslBridgeOfflineDrive:"Windows-drive projects opened through {{distro}} are offline. Open them at their Windows drive path, or remove them from Orca.",wslBridgeOfflineDriveWorkspace:"This workspace is inside {{distro}}, which Orca no longer opens from Windows. Remove it from Orca (its files stay in {{distro}}), or open it from a WSL terminal.",botsOff:"Bots are turned off in Settings, so Orca skipped this run.",botsOffByTeam:"Bots are turned off by your team, so Orca skipped this run.",botMissing:"The bot this automation runs as no longer exists.",botFolderMissing:"The bot's folder is no longer available.",botPaused:"{{bot}} is paused, so Orca skipped this run.",earlierRunQueued:"An earlier scheduled run was still waiting to start, so Orca skipped this one.",mailSenderNotConfirmed:"A new email matched this rule, but Orca could not confirm its sender from Gmail's checks, so it was skipped.",chatMoveInProgress:"This chat is being moved. No message was sent.",sessionBusy:"Session busy",gitIndexLocked:"Git's index.lock file is blocking this workspace, so Orca skipped this run. Wait for Git to finish. If no Git command is running here, delete the file and try again. To find it, run this in the workspace: git rev-parse --git-path index.lock",precheckDidNotExit:"Precheck did not exit within {{seconds}} s.",newWorkspaceDidNotStart:"The new workspace and its agent did not start within {{seconds}} s.",chatDidNotTakeRun:"The agent's chat did not take this run within {{seconds}} s.",terminalDidNotStart:"The agent's terminal did not start within {{seconds}} s."};var di=Xe.runCancelled;var Vt="profile_state_automation_runs",ci="profile_state_automation_runs_meta",li="automationRuns";var ui="array";var pi=1e4,M=e=>typeof e=="string"&&e.length>0;function Ye(e,t){if(t)throw new Error(`${e} scan limit exceeded`)}function Zt(e,t){return{usage_day:e,...Object.fromEntries(t.map(n=>[n,0]))}}function en(e,t){let n=Zt(t.usageDay,ti);if(e.prepare(`SELECT presence FROM ${ci} WHERE domain = ?`).get(li)?.presence!==ui)return{empty:!0,payload:n};let o=Date.parse(t.usageDay),i=e.prepare(`SELECT 1 FROM ${Vt} ORDER BY ordinal DESC LIMIT 1 OFFSET ?`).get(pi);Ye("automation runs",i);let a=e.prepare(`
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
      FROM ${Vt}
      ORDER BY ordinal DESC
      LIMIT ?
    ) r
    WHERE CASE
      WHEN json_valid(r.payload) THEN
        json_extract(r.payload, '$.createdAt') >= ?
        AND json_extract(r.payload, '$.createdAt') < ?
    END
  `),s=0;for(let c of a.iterate(di,pi,o,o+864e5)){let d=M(c.chat)?"chat":M(c.session)||M(c.pane)||M(c.pty)?"terminal":typeof c.launched!="number"?"prelaunch":c.kind==="chat"?"chat":"terminal",l=c.error_code;if(c.status==="completed")n[`${d}_completed`]++;else if(c.status==="pending"||c.status==="dispatching"||c.status==="dispatched")n[`${d}_open`]++;else{if(c.status!=="dispatch_failed")continue;if(c.cancelled===1||l==="runCancelled")n[`${d}_cancelled`]++;else if(n[`${d}_failed`]++,!M(l))n.failed_missing_code++;else if(Object.hasOwn(Xe,l)){let u=`failed_code_${l}`;n[u]=(n[u]??0)+1}else n.failed_unrecognized_code++}s++}return{empty:s===0,payload:n}}var _i=2e4,gi=5e3,yc=e=>e==="reply"||e.startsWith("session:")||e.startsWith("terminal:");function Nc(e){if(e!=null&&typeof e!="string")return!1;let t=H(e);return t.kind==="absent"||t.kind==="local"&&t.scope?.kind!=="wsl"}function mi(e,t){Object.hasOwn(e,t)&&typeof e[t]=="number"&&(e[t]+=1)}function fi({db:e},t){let n=Number(e.prepare("SELECT julianday(?) AS start").get(t.usageDay)?.start),r=n+1,o=r-1/24,i=Zt(t.usageDay,ei),a=["SELECT taken_by FROM bot_requests WHERE purpose = 'question' AND message_id = ?","SELECT taken_by FROM question_threads WHERE message_id = ?","SELECT taken_by FROM remote_owned_questions WHERE message_id = ?"].map(u=>e.prepare(u)),s=e.prepare(`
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
  `),c=!1;for(let u of s.iterate(_i,o)){if(typeof u.jd=="number"&&u.jd<n){c=!0;break}if(u.delivery_contract!=="current_delivery"||u.type==="heartbeat")continue;i.mail_eligible++;let p=u.read===0;if(i.mail_unread+=p?1:0,u.res===1)i.mail_chat_held++;else if(p){let _=typeof u.pend=="number"&&u.pend>0?"mail_enter_pending":u.delivered_at!==null?"mail_offered_unread":"mail_never_offered";i[_]++}if(u.type==="question"&&typeof u.id=="string"){i.questions_eligible++;let _=new Set(a.map(f=>f.get(u.id)?.taken_by).filter(M)),m=_.size===1?[..._][0]:void 0;u.res!==1&&m&&yc(m)?i.questions_taken++:p&&i.questions_unread_without_taker++}}if(!c){let u=e.prepare("SELECT 0 AS older FROM messages ORDER BY sequence DESC LIMIT 1 OFFSET ?").get(_i-1);Ye("mail",u)}let d=e.prepare(`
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
  `);for(let u of d.iterate(n,r,n))u.state==="failed"?(i.workers_failed++,typeof u.fk=="string"&&mi(i,`workers_failed_${u.fk}`)):typeof u.state=="string"&&mi(i,`workers_${u.state}`);if(t.includeWin32Claude){i.win32_claude_terminal_workers=0,i.win32_claude_terminal_brief_fetched=0,i.win32_claude_terminal_readiness_or_input_failed=0;let u=e.prepare(`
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
    `),p=!1;for(let _ of u.iterate(gi,o)){if(typeof _.jd=="number"&&_.jd<n){p=!0;break}_.claude===1&&!(_.skip_unfetched===1&&!M(_.fetched))&&M(_.handle)&&!Ae(_.handle)&&!_.handle.startsWith("orca_session_id:")&&Nc(_.host_scope)&&(i.win32_claude_terminal_workers++,i.win32_claude_terminal_brief_fetched+=M(_.fetched)?1:0,i.win32_claude_terminal_readiness_or_input_failed+=_.ri_failed===1?1:0)}if(!p){let _=e.prepare("SELECT 0 AS older FROM worker_dispatches ORDER BY rowid DESC LIMIT 1 OFFSET ?").get(gi-1);Ye("Windows workers",_)}}return{empty:!Object.values(i).some(u=>typeof u=="number"&&u>0),payload:i}}function hi(e){return e instanceof Error?e.message:String(e)}Kn("orca-orchestration-reader");var Ic=5e3,Cc=-16384,ae=null,tn=new Ce;function Ei(e){return new Ln(e,{readonly:!0,fileMustExist:!0,timeout:Ic})}function Lc(e){if(ae?.path!==e){Ve();let t=Ei(e);t.pragma(`cache_size = ${Cc}`),ae={path:e,connection:{db:t}}}return ae.connection}function Ri(e){let t=e.read==="automationRunsDailyOutcomes",n=null;try{t&&(n=Ei(e.path));let r=n?{db:n}:Lc(e.path);r.db.exec("BEGIN");try{return{id:e.id,ok:!0,value:xc(r,e)}}finally{r.db.exec("COMMIT")}}catch(r){return t||Ve(),{id:e.id,ok:!1,error:hi(r)}}finally{try{n?.close()}catch{}}}function xc(e,t){switch(t.read){case"peerWorkerReportPage":return jn(e,t.args);case"consumedWorkerReports":return Gn(e,t.args);case"connectorWorkerCandidates":return jr(e,t.args.sessionIds,t.args.now);case"workerTerminalListPage":return zr(e,t.args);case"workerReportWaitRows":return Jr(e,t.args.runId);case"workerCreatedWorktrees":return Qr(e,t.args.worktreeIds);case"botOrchestrationRows":return Zr(e,t.args.worktreeIds);case"dispatchesCreatedByAny":return Ge(e,t.args.creators,t.args.recentLimit);case"dispatchWorkerListing":return Mo(e,t.args,(n,...r)=>n.iterate(...r));case"localConnectorWorkerCandidates":return Po(e,t.args);case"dispatchWorkerRows":return Ke(e,t.args.dispatchIds,{structuredHandlesToFetch:t.args.structuredHandles,compactTasks:!0});case"workerLineageRows":return Fo(e,t.args.dispatchIds);case"followUpLineageIds":return Ai(e,t.args.dispatchIds);case"unsettledDispatchChains":return Ho(e,t.args.limit);case"serverOwnedWorkerRows":return Bo(e,t.args.dispatchIds);case"unreadReportDispatches":return e.db.prepare(`SELECT DISTINCT dispatch_id FROM unread_worker_report_dispatches
             WHERE dispatch_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(t.args.dispatchIds)).map(n=>String(n.dispatch_id));case"workerAttentionInputs":return Z(e,t.args.dispatchIds);case"linkedWorkerPrints":return Uo(e,t.args.kept);case"linkedWorkerReportsAndReasons":return{reports:$o(e,t.args.reportDispatchIds),reasons:qo(e,t.args.reasonDispatchIds)};case"botItemCommentMail":{let n=e.db.prepare("SELECT to_handle, read FROM messages WHERE id = ?").get(t.args.messageId);return typeof n?.to_handle=="string"?{to_handle:n.to_handle,read:Number(n.read)}:null}case"inboxReply":return Ko(e,t.args);case"workerHandoffs":return Vo(e,t.args);case"remoteWorkPending":return Qo(e,t.args);case"mailboxesHoldingMail":return Zo(e,t.args);case"orchestrationDailyOutcomes":return fi(e,t.args);case"automationRunsDailyOutcomes":return en(e.db,t.args)}}var Dc=`WITH RECURSIVE chain(id) AS (
  SELECT value FROM json_each(?)
  UNION
  SELECT d.follow_up_of_dispatch_id
    FROM dispatch_contexts d
    JOIN chain c ON d.id = c.id
   WHERE d.follow_up_of_dispatch_id IS NOT NULL
)
SELECT id FROM chain`,vc=`SELECT id
  FROM worker_terminal_resources
 WHERE owner_dispatch_id IN (SELECT value FROM json_each(?))
UNION
SELECT resource_id AS id
  FROM worker_terminal_resource_prior_owners
 WHERE dispatch_id IN (SELECT value FROM json_each(?))`,Wc=`SELECT origin_dispatch_id AS id
  FROM worker_terminal_resources
 WHERE id IN (SELECT value FROM json_each(?))
UNION
SELECT owner_dispatch_id AS id
  FROM worker_terminal_resources
 WHERE id IN (SELECT value FROM json_each(?))
UNION
SELECT dispatch_id AS id
  FROM worker_terminal_resource_prior_owners
 WHERE resource_id IN (SELECT value FROM json_each(?))`;function Ai(e,t){let n=new Set,r=new Set,o=(a,s)=>{let c=[];for(let d of a)typeof d.id=="string"&&d.id&&!s.has(d.id)&&(s.add(d.id),c.push(d.id));return c},i=[...new Set(t.filter(Boolean))];for(;i.length>0;){let a=o(e.db.prepare(Dc).all(JSON.stringify(i)),n);if(a.length===0)break;let s=JSON.stringify(a),c=o(e.db.prepare(vc).all(s,s),r);if(c.length===0)break;let d=JSON.stringify(c),l=e.db.prepare(Wc).all(d,d,d);i=[];for(let u of l)typeof u.id=="string"&&u.id&&!n.has(u.id)&&i.push(u.id)}return[...n]}function Ve(){tn.clear();let e=ae;ae=null;try{e?.connection.db.close()}catch{}}var Qe=Si.parentPort;Qe&&(Qe.on("message",e=>{tn.clear(),Qe.postMessage(Ri(e)),tn.schedule(()=>ae?.connection.db??null)}),Qe.on("close",Ve));0&&(module.exports={closeOrchestrationReader,handleOrchestrationRead,readFollowUpLineageIds});
