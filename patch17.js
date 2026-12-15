/* OTOP: หมวดสินค้า — ลำดับ (เลื่อนขึ้น/ลง) + สถานะ เปิด/ปิดการขาย */
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 {a:"S=clone(DEF),T=[]",r:"S=clone(DEF),__s17=(window.__otS=()=>S),T=[]"},
 {a:"function render(){",r:"function render(){try{window.__cat17&&window.__cat17()}catch(e){}"},
 {a:"function cartAdd(pid){",r:"function cartAdd(pid){if(window.__catOff17&&window.__catOff17(pid))return;"},
 {a:"const APP_TM='17:40';",r:"const APP_TM='18:10';"}
]);
(function(){
 function st(){try{return window.__otS&&window.__otS()}catch(e){return null}}
 function cats(){var S=st();return S&&Array.isArray(S.categories)?S.categories:null}
 function isOff(c){if(!c)return false;var v=c.off;return v===true||v===1||v==='1'||String(v).toLowerCase()==='true'}
 function sortCats(){
  var L=cats();if(!L)return;
  var idx=new Map();L.forEach(function(c,i){idx.set(c,i)});
  L.sort(function(a,b){var oa=+a.ord>0?+a.ord:1e9,ob=+b.ord>0?+b.ord:1e9;return oa-ob||idx.get(a)-idx.get(b)});
 }
 function catOfProduct(pid){
  var S=st();if(!S||!Array.isArray(S.products))return null;
  var p=S.products.find(function(x){return x&&x.id===pid});if(!p)return null;
  var L=cats()||[];return L.find(function(c){return c.id===p.cat})||null;
 }
 function msg(m,c){try{window.toast?window.toast(m,c||''):alert(m)}catch(e){}}
 function save(){
  var L=cats();if(!L)return;
  L.forEach(function(c,i){c.ord=i+1});
  if(typeof window.saveM==='function')window.saveM('categories');
 }
 window.__catOff17=function(pid){
  var c=catOfProduct(pid);
  if(isOff(c)){msg('หมวด "'+c.name+'" ปิดการขายอยู่ — เปิดได้ที่ แฟ้มทะเบียน › หมวดสินค้า','bad');return true}
  return false;
 };
 window.__cat17=function(){sortCats();sched()};

 var tmr=0,obs=null,obsEl=null;
 function sched(){clearTimeout(tmr);tmr=setTimeout(enhance,0)}
 function watch(){
  var v=document.getElementById('view');
  if(!v||v===obsEl)return;
  if(obs)obs.disconnect();
  obsEl=v;obs=new MutationObserver(function(){if(!busy)sched()});
  obs.observe(v,{childList:true,subtree:true});
  if(!v.__c17){v.__c17=1;v.addEventListener('click',onClick,true)}
 }
 var busy=false;
 function enhance(){
  busy=true;
  try{watch();regCat();pos()}catch(e){console.warn('cat17',e)}
  busy=false;
 }
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]})}

 /* ---- แฟ้มหมวดสินค้า ---- */
 function regCat(){
  var t=document.querySelector('table[data-sk="reg.cat"]');
  if(!t||t.dataset.c17)return;
  var L=cats();if(!L)return;
  t.dataset.c17='1';
  t.classList.remove('sortable');
  var hr=t.querySelector('thead tr');
  if(hr){
   hr.querySelectorAll('th').forEach(function(th){var b=th.querySelector('button.sb');if(b)th.textContent=th.getAttribute('data-l')||b.textContent.replace('↕','')});
   var th0=document.createElement('th');th0.className='n';th0.textContent='ลำดับ';th0.setAttribute('data-l','ลำดับ');th0.style.width='64px';
   hr.insertBefore(th0,hr.firstChild);
   var ths=document.createElement('th');ths.textContent='สถานะ';ths.setAttribute('data-l','สถานะ');
   hr.insertBefore(ths,hr.lastElementChild);
  }
  var tb=t.querySelector('tbody');if(!tb)return;
  var rows=[].slice.call(tb.querySelectorAll('tr'));
  var byId={};
  rows.forEach(function(tr){var b=tr.querySelector('[data-act="slRen"],[data-act="slDel"]');if(b)byId[b.getAttribute('data-arg')]=tr});
  L.forEach(function(c,i){
   var tr=byId[c.id];if(!tr)return;
   tb.appendChild(tr);
   var td0=document.createElement('td');td0.className='n';td0.setAttribute('data-l','ลำดับ');
   td0.innerHTML='<b>'+(i+1)+'</b>';
   tr.insertBefore(td0,tr.firstChild);
   var off=isOff(c);
   var tds=document.createElement('td');tds.setAttribute('data-l','สถานะ');
   tds.innerHTML='<button type="button" class="mini'+(off?' bad':'')+'" data-c17="tog" data-id="'+esc(c.id)+'" title="กดเพื่อสลับสถานะ" style="'+(off?'':'color:#1f9d55;border-color:#1f9d55')+'">'+(off?'○ ปิดการขาย':'● เปิดการขาย')+'</button>';
   var last=tr.lastElementChild;tr.insertBefore(tds,last);
   if(off)tr.style.opacity='.6';
   var mv=document.createElement('span');mv.style.cssText='display:inline-flex;gap:4px;margin-right:6px';
   mv.innerHTML='<button type="button" class="mini" data-c17="up" data-id="'+esc(c.id)+'" title="เลื่อนขึ้น" aria-label="เลื่อนขึ้น"'+(i===0?' disabled style="opacity:.35"':'')+'>▲</button>'+
    '<button type="button" class="mini" data-c17="dn" data-id="'+esc(c.id)+'" title="เลื่อนลง" aria-label="เลื่อนลง"'+(i===L.length-1?' disabled style="opacity:.35"':'')+'>▼</button>';
   last.insertBefore(mv,last.firstChild);
  });
  var card=t.closest('.card');
  if(card&&!card.querySelector('.c17hint')){
   var h=document.createElement('div');h.className='c17hint';
   h.style.cssText='font-size:.85em;opacity:.75;margin:4px 0 8px';
   h.textContent='กด ▲ ▼ เพื่อเลื่อนลำดับ (ระบบจัดเลขลำดับให้อัตโนมัติ) · ลำดับนี้ใช้เรียงปุ่มหมวดตอนบันทึกการขาย · หมวดที่ "ปิดการขาย" จะไม่แสดงในหน้าขาย';
   var sc=t.closest('.scroll')||t;sc.parentNode.insertBefore(h,sc);
  }
 }
 var svT=0;
 function saveLater(){clearTimeout(svT);svT=setTimeout(function(){svT=0;save()},1200)}
 window.addEventListener('pagehide',function(){if(svT){clearTimeout(svT);svT=0;save()}});
 function move(L,i,j){
  var x=L[j];L[j]=L[i];L[i]=x;
  L.forEach(function(c,k){c.ord=k+1});
  var t=document.querySelector('table[data-sk="reg.cat"]'),tb=t&&t.querySelector('tbody');
  if(tb){
   var byId={};[].forEach.call(tb.querySelectorAll('tr'),function(tr){var b=tr.querySelector('[data-c17="tog"]');if(b)byId[b.getAttribute('data-id')]=tr});
   L.forEach(function(c,k){var tr=byId[c.id];if(!tr)return;tb.appendChild(tr);
    var n=tr.firstElementChild;if(n)n.innerHTML='<b>'+(k+1)+'</b>';
    var u=tr.querySelector('[data-c17="up"]'),d=tr.querySelector('[data-c17="dn"]');
    if(u){u.disabled=k===0;u.style.opacity=k===0?'.35':''}
    if(d){d.disabled=k===L.length-1;d.style.opacity=k===L.length-1?'.35':''}
    if(c.id===L[j].id){tr.style.transition='background .6s';tr.style.background='rgba(80,160,255,.18)';setTimeout(function(){tr.style.background=''},500)}
   });
  }
  saveLater();
 }
 function onClick(e){
  var b=e.target.closest&&e.target.closest('[data-c17]');if(!b)return;
  e.preventDefault();e.stopPropagation();
  if(b.disabled)return;
  var L=cats();if(!L)return;
  var id=b.getAttribute('data-id'),i=L.findIndex(function(c){return c.id===id});if(i<0)return;
  var a=b.getAttribute('data-c17');
  if(a==='up'&&i>0)move(L,i,i-1);
  else if(a==='dn'&&i<L.length-1)move(L,i,i+1);
  else if(a==='tog'){var c=L[i];c.off=isOff(c)?0:1;save();msg((c.off?'ปิดการขาย':'เปิดการขาย')+' หมวด "'+c.name+'" แล้ว',c.off?'':'ok')}
 }

 /* ---- หน้าขาย: ซ่อนหมวด/สินค้าที่ปิดการขาย ---- */
 function pos(){
  var L=cats();if(!L)return;
  var offIds={},any=false;
  L.forEach(function(c){if(isOff(c)){offIds[c.id]=1;any=true}});
  document.querySelectorAll('[data-act="posCat"]').forEach(function(b){
   var id=b.getAttribute('data-arg');var hide=!!(id&&offIds[id]);
   if(hide!==(b.style.display==='none'))b.style.display=hide?'none':'';
  });
  var S=st();if(!S||!Array.isArray(S.products))return;
  var pc={};S.products.forEach(function(p){if(p)pc[p.id]=p.cat});
  document.querySelectorAll('[data-act="cartAdd"]').forEach(function(b){
   var hide=any&&!!offIds[pc[b.getAttribute('data-arg')]];
   if(hide!==(b.style.display==='none'))b.style.display=hide?'none':'';
  });
 }
})();
