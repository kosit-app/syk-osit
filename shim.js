/* OTOP (เปิดเร็ว: จำข้อมูลไว้ในเครื่อง แล้วซิงก์กับ Google Sheet เบื้องหลัง): เก็บข้อมูลใน Google Sheet ผ่าน Apps Script */
(function(){
var subs={},cache={},ver={},pending=[],timer=null,busy=false,pullP=null,seen={};
var LS='otop_db_v1',srv={};try{var sv=JSON.parse(localStorage.getItem(LS)||'null');if(sv&&sv.ver&&sv.srv){ver=sv.ver;srv=sv.srv;for(var c0 in srv)cache[c0]=srv[c0].slice()}}catch(e){}
var saveT=null;function save(){clearTimeout(saveT);saveT=setTimeout(function(){try{localStorage.setItem(LS,JSON.stringify({ver:ver,srv:srv}))}catch(e){try{localStorage.removeItem(LS)}catch(_){}}},300)}
var META={fromCache:false,hasPendingWrites:false};
var API='https://script.google.com/macros/s/AKfycbyNGl7WDO17EGbiDHpKJTyo3iSqQYNi-jy14fuzRCZFXFkbdj0c_bGXuyWckT61hHniAQ/exec';
function call(fn,arg){return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:fn,arg:arg})}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(j){if(!j.ok)throw new Error(j.e);return j.r}).catch(function(e){throw {code:'unavailable',message:String(e&&e.message||e)}})}
function mk(id,j){var d;try{d=JSON.parse(j)}catch(e){d={}}return {id:id,exists:true,data:function(){return d},metadata:META}}
function snap(c){var docs=(cache[c]||[]).map(function(x){return mk(x[0],x[1])});return {docs:docs,size:docs.length,empty:!docs.length,metadata:META,docChanges:function(){return []}}}
function emit(c){(subs[c]||[]).forEach(function(f){try{f(snap(c))}catch(e){console.error(e)}})}
function pull(){if(pullP)return pullP;pullP=call('dbPull',ver).then(function(r){for(var c in r){ver[c]=r[c].v;srv[c]=r[c].docs;cache[c]=r[c].docs.slice();emit(c)}save();for(var k in subs){if(!seen[k]){seen[k]=1;if(!cache[k]){cache[k]=[];emit(k)}}}}).catch(function(e){console.warn('pull',e)}).then(function(){pullP=null});return pullP}
function enqueue(op){return new Promise(function(res,rej){pending.push({op:op,res:res,rej:rej});if(!timer)timer=setTimeout(flush,250)})}
function flush(){timer=null;if(busy){timer=setTimeout(flush,250);return}var b=[],size=0;while(pending.length&&b.length<150&&size<1500000){var x=pending.shift();size+=(x.op.json||'').length;b.push(x)}if(!b.length)return;busy=true;
call('dbBatch',b.map(function(x){return x.op})).then(function(){b.forEach(function(x){x.res()})},function(e){b.forEach(function(x){x.rej(e)})}).then(function(){busy=false;show();if(pending.length)flush();else pull()})}
function local(c,id,j){var a=cache[c]=cache[c]||[];var i=-1;for(var k=0;k<a.length;k++)if(a[k][0]===id){i=k;break}if(j===null){if(i>=0)a.splice(i,1)}else if(i>=0)a[i]=[id,j];else a.push([id,j])}
function rid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
var bar=null,fails=0;
function show(){try{var n=pending.length+(busy?1:0);if(!bar){bar=document.createElement('div');bar.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99;background:#18794a;color:#fff;padding:8px 16px;border-radius:999px;font:600 14px Sarabun,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25)';document.body.appendChild(bar)}
 if(fails){bar.style.background='#b3261e';bar.textContent='บันทึกลง Google Sheet ไม่สำเร็จ '+fails+' รายการ กรุณาลองใหม่'}else if(n){bar.style.background='#18794a';bar.textContent='กำลังบันทึกลง Google Sheet… อย่าเพิ่งปิดหน้านี้ (เหลือ '+pending.length+' รายการ)'}bar.style.display=(n||fails)?'block':'none'}catch(e){}}
function fast(p){show();if(pending.length>3){p.catch(function(e){fails++;console.error('save failed',e);show()});return Promise.resolve()}return p}
window.addEventListener('beforeunload',function(e){if(pending.length||busy){e.preventDefault();e.returnValue='';return ''}});
function docRef(c,id){return {id:id,path:c+'/'+id,
 get:function(){var a=cache[c]||[];for(var k=0;k<a.length;k++)if(a[k][0]===id)return Promise.resolve(mk(id,a[k][1]));return Promise.resolve({id:id,exists:false,data:function(){},metadata:META})},
 set:function(d){var j=JSON.stringify(d);local(c,id,j);return fast(enqueue({op:'set',col:c,id:id,json:j}))},
 update:function(d){var a=cache[c]||[],o={};for(var k=0;k<a.length;k++)if(a[k][0]===id){try{o=JSON.parse(a[k][1])}catch(e){}}for(var key in d)o[key]=d[key];return this.set(o)},
 delete:function(){local(c,id,null);return fast(enqueue({op:'del',col:c,id:id}))},
 acquire:function(){return Promise.resolve({acquired:true})},
 onSnapshot:function(next){var self=this;return colRef(c).onSnapshot(function(){self.get().then(next)})},
 collection:function(){throw new TypeError('subcollections not supported')}}}
function colRef(c){var q={path:c,
 doc:function(id){return docRef(c,id||rid())},
 add:function(d){var r=docRef(c,rid());return r.set(d).then(function(){return r})},
 get:function(){return pull().then(function(){return snap(c)})},
 where:function(){return q},orderBy:function(){return q},limit:function(){return q},
 onSnapshot:function(next){(subs[c]=subs[c]||[]).push(next);if(cache[c])setTimeout(function(){next(snap(c))},0);if(!seen[c]||!cache[c])pull();return function(){subs[c]=(subs[c]||[]).filter(function(f){return f!==next})}}};return q}
var db={doc:function(p){var s=String(p).split('/');return docRef(s.slice(0,-1).join('/'),s[s.length-1])},collection:colRef};
window.claude={use:function(n){return Promise.resolve(n==='db'?db:null)}};
setInterval(function(){if(!pending.length&&!busy&&document.visibilityState!=='hidden')pull()},15000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')pull()});
})();
