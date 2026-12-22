/* patch49: ย้าย 2 เมนูจากแอปบัญชีงานงิ้ว (kosit-app/claude-red-dragon, public/index.html) มาใช้กับข้อมูลบัญชีของ SKY
   - รายงานบัญชี 5 แบบ   : เมนู 3 (#gl-five) และ เมนู 4 (#rpt-five)
   - รายการเคลื่อนไหว     : เมนู 3 (#gl-mov) ค้นหา/แก้ไขทุกเอกสารที่ลงบัญชี
   ฟังก์ชัน P49 ด้านล่างไม่ได้ทำงานในไฟล์นี้ แต่ถูกแปลงเป็นข้อความแล้วแทรกลงในโค้ดแอป จึงเรียก S, T, C, V, ACT, MENUS ฯลฯ ของแอปได้
   ข้อมูลอ่านจากบัญชีแยกประเภท C.L (คำนวณจากเอกสารทุกชนิด) ไม่มีฐานข้อมูลใหม่ */
(function(){
function P49(getS){
/* ---------- ตัวแปลงข้อมูล SKY → รูปแบบ ผังบัญชี + ใบสำคัญ ---------- */
const CATS={1:['สินทรัพย์',1],2:['หนี้สิน',-1],3:['ทุน',-1],4:['รายได้',-1],5:['ค่าใช้จ่าย',1]};
const TYCAT={A:'1',L:'2',E:'3',I:'4',X:'5'},TMS=MON;
const LT=['sale','buy','jv','pay','recv','rcv','mfg','mfgd','conv','adj','cpay','close'];
const TYPES=Object.fromEntries(LT.map(k=>[k,TXN[k]]));TYPES.open='ยอดยกมา';
let root=null;
const $=(s,r)=>(r||root).querySelector(s),$$=(s,r)=>[...(r||root).querySelectorAll(s)];
const say=(m,k)=>toast(m,k==='err'?'bad':'');
const money=n=>fm(r2(n)||0);
const thd=d=>fd(d);
const nameOf=x=>x||'';
let mCL=null,mAcc=null,M={accounts:{},list:[],used:new Set()};
/* สร้างใหม่เฉพาะเมื่อแอปคำนวณบัญชีใหม่ (C.L) หรือผังบัญชีเปลี่ยน */
function model(){const A=getS().accounts;if(mCL===C.L&&mAcc===A)return M;mCL=C.L;mAcc=A;
 const accounts={},used=new Set(),G=new Map(),tx=new Map(TA().map(t=>[t.id,t]));
 for(const a of A){const cat=TYCAT[a.type]||String(a.code)[0],c=String(a.code);accounts[c]={name:a.name,cat,tag:cat==='1'&&/^11/.test(c)?'cash':cat==='1'&&/^12/.test(c)?'ar':cat==='2'&&/^21/.test(c)?'ap':''}}
 for(const l of C.L){used.add(l.acc);if(!accounts[l.acc])accounts[l.acc]={name:'(ไม่พบบัญชี)',cat:CATS[String(l.acc)[0]]?String(l.acc)[0]:'5',tag:''};
  const k=l.tid||('open:'+(l.ob||l.memo));let e=G.get(k);
  if(!e){const t=tx.get(l.tid);let who=t?pn('creditors',t.party)||pn('debtors',t.party)||'':'';const desc=(t&&t.note)||l.memo||'';if(who&&desc.includes(who))who='';
   e={id:k,date:l.d||'',docNo:l.no||'',type:t?t.type:'open',who,desc,by:t?t.by||'':'',t,lines:[]};G.set(k,e)}
  e.lines.push({acc:l.acc,dr:l.dr,cr:l.cr,desc:l.memo||''})}
 const list=[...G.values()].map((e,i)=>[e,i]).sort((a,b)=>a[0].date<b[0].date?-1:a[0].date>b[0].date?1:a[1]-b[1]).map(x=>x[0]);
 return M={accounts,list,used}}
const S={get accounts(){return model().accounts}};
const entries=()=>model().list.slice();
const usedAcc=c=>model().used.has(c);
const accName=c=>S.accounts[c]?.name||'(ไม่พบบัญชี)';
const catOf=c=>S.accounts[c]?.cat||String(c)[0];
const accs=()=>Object.entries(S.accounts).map(([code,a])=>({code,...a})).sort((a,b)=>a.code.localeCompare(b.code));
const side=c=>(CATS[catOf(c)]||[,1])[1];
const total=e=>r2(e.lines.reduce((s,l)=>s+(+l.dr||0),0));
/* ยอดของเอกสาร: ใช้ยอดหน้าบิล (บิลขายมีบรรทัดต้นทุนขายด้วย ถ้ารวมเดบิตทั้งหมดจะเกินยอดบิล) */
const docAmt=e=>{const v=e.t?txAmt(e.t):null;return v==null?total(e):r2(v)};
function balances(from,to){const b={};for(const e of model().list){if(from&&e.date<from)continue;if(to&&e.date>to)continue;for(const l of e.lines){const x=b[l.acc]||(b[l.acc]={dr:0,cr:0});x.dr+=l.dr;x.cr+=l.cr}}return b}
const bal=(b,c)=>{const x=b[c];return x?r2((x.dr-x.cr)*side(c)):0};
const matchE=(e,q)=>!q||[e.docNo,e.who,e.desc,...e.lines.map(l=>l.desc+' '+l.acc+' '+accName(l.acc))].join(' ').toLowerCase().includes(q.toLowerCase());
const accOptions=v=>'<option value="">— เลือกบัญชี —</option>'+accs().map(a=>`<option value="${esc(a.code)}"${a.code===v?' selected':''}>${esc(a.code)} ${esc(a.name)}</option>`).join('');
const canEdE=e=>!!(e&&e.t&&canEd(e.t));
function saveFile(name,data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
function exportCSV(tbl,name){if(!tbl)return say('ไม่มีข้อมูล','err');saveFile(name+'.csv','\ufeff'+[...tbl.rows].map(r=>[...r.cells].filter(c=>!c.classList.contains('p49a')).map(c=>'"'+(c.innerText??c.textContent).replace(/\s+/g,' ').trim().replace(/"/g,'""')+'"').join(',')).join('\r\n'))}
/* เลขที่เอกสาร: กดดูเดบิต/เครดิตด้วยหน้าต่างของ patch42 */
const noPop=e=>`<b class="dpno" tabindex="0" role="button" data-dpno="${esc(e.docNo)}" title="กดเพื่อดูรายการเดบิต/เครดิต">${esc(e.docNo)}</b>`;

/* ---------- รายงานบัญชี 5 แบบ ---------- */
const p2=n=>String(n).padStart(2,'0');
const lastDay=(y,m)=>`${y}-${p2(m)}-${p2(new Date(y,m,0).getDate())}`;
const thm=k=>{if(!k)return'';const[y,m]=k.split('-');return`${TMS[+m-1]} ${+y+543}`};
const isLeft=c=>side(c)>0,eff=(c,s)=>(s==='dr')===isLeft(c)?1:-1,effSign=(c,s)=>eff(c,s)>0?'+':'−';
const accLabel=c=>`<span class="acode">${esc(c)}</span> ${esc(accName(c))}`;
const whoDesc=e=>[e.who,e.desc].filter(Boolean).join(' — ');
const rpVal=id=>$('#'+id).value;
const rpList=t=>accs().filter(a=>RP_BOOKS[t][1](a));
const swapNote=sw=>sw?' · <span class="neg">สลับช่วงให้แล้ว</span>':'';
function rpYears(){const ys=new Set([+today().slice(0,4)]);for(const e of entries())if(e.date)ys.add(+e.date.slice(0,4));const a=[...ys].sort((x,y)=>x-y),out=[];for(let y=a[a.length-1]+1;y>=a[0]-1;y--)out.push(y);return out}
function rpFill(id,opts,def){const s=$('#'+id),v=s.value;if(s.dataset.mon!==undefined&&/^\d{4}-\d{2}$/.test(v)&&!opts.some(o=>o[0]===v))opts=[...opts,[v,thm(v)]]; // เดือนที่พิมพ์เองนอกรายการ ให้คงไว้
s.innerHTML=opts.map(([k,l])=>`<option value="${k}">${l}</option>`).join('');s.value=opts.some(o=>o[0]===v)?v:def}
function rpHead(title,sub,chip,csv){$('#rHead').innerHTML=`<div><h3>${title}</h3><p class="mute sm">${sub}</p></div><div class="rhr">${chip||''}${csv===false?'':'<button type="button" class="lnk" data-rcsv="1">ดาวน์โหลด CSV</button>'}</div>`}
const RP_TABS=[['txn','รายการบัญชี(+- =)'],['drcr','รายการบัญชี(Dr, Cr)'],['total','สรุปยอด(รายวัน/รายเดือน)'],['multi','สรุปยอดรายบัญชี(รายเดือน/ปี,+-bal)'],['bs','สถานะงบดุล']];
const RP_BOOKS={1:['สมุดบัญชีเงินสดและธนาคาร',a=>a.tag==='cash'],2:['บัญชีลูกหนี้',a=>a.tag==='ar'],3:['บัญชีเจ้าหนี้',a=>a.tag==='ap'],4:['บัญชีรายได้',a=>a.cat==='4'],5:['บัญชีค่าใช้จ่าย',a=>a.cat==='5'],6:['สมุดบัญชีทั่วไป',()=>true]};
const RP_AGG={day:'รายวัน',month:'รายเดือน',year:'รายปี'};
let rpTab='txn',rpLast=null;
const reportsView={mount(m){m.innerHTML=`<div class="band"><div class="head"><h2>รายงานบัญชี 5 แบบ</h2><p class="lead" id="rsub"></p></div>
 <div class="card rcard">
  <div class="rtabs" role="tablist" aria-label="รูปแบบรายงาน">${RP_TABS.map(([k,n],i)=>`<button type="button" class="rtab" role="tab" data-tab="${k}"><small>${i+1}</small>${n}</button>`).join('')}</div>
  <div class="rtool">
   <label id="fType" class="wide">หมวดบัญชี<select id="rType">${Object.entries(RP_BOOKS).map(([k,[n]])=>`<option value="${k}">${k}. ${n}</option>`).join('')}</select></label>
   <label id="fAgg">ประเภทรายงาน<select id="rAgg"><option value="day">รวมยอดรายวัน</option><option value="month" selected>รวมยอดรายเดือน</option><option value="year">รวมยอดรายปี</option></select></label>
   <label id="fDMode">ช่วงเวลา<select id="rDMode"><option value="year">ปี</option><option value="month">เดือน</option><option value="mrange">จากเดือน – เดือน</option><option value="day">ระบุช่วงวันที่ – วันที่</option></select></label>
   <label id="fFrom">ตั้งแต่ เดือน/ปี<select id="rFrom" data-mon></select></label>
   <label id="fTo">ถึง เดือน/ปี<select id="rTo" data-mon></select></label>
   <label id="fDFrom">ตั้งแต่วันที่<input type="date" id="rDFrom" data-mon="start"></label>
   <label id="fDTo">ถึงวันที่<input type="date" id="rDTo" data-mon="end"></label>
   <label id="fMonth">เดือน<select id="rMonth" data-mon></select></label>
   <label id="fYear">ปี (พ.ศ.)<select id="rYear"></select></label>
   <label id="fAcc" class="wide">หัวบัญชี<select id="rAcc"></select></label>
   <label id="fDate">ณ วันที่<input type="date" id="rDate"></label>
  </div>
  <form class="rtool" id="rSearch" role="search"><label class="grow">ค้นหาข้อความในรายการบัญชี · ใช้ช่วงเวลาและหัวบัญชีเดียวกับรายงานด้านบน<input type="search" id="rQ" placeholder="เช่น ค่าจ้าง, 5101, 5,000, S-2026-0001" autocomplete="off"></label><button class="btn pri" type="submit">ค้นหา</button></form>
  <div id="rRes"></div>
  <div class="reph" id="rHead"></div><div class="scroll rbody" id="rBody"></div>
 </div></div>`;
 const t=today();$('#rDFrom').value=t.slice(0,8)+'01';$('#rDTo').value=t;$('#rDate').value=t;
 const clear=()=>{rpLast=null;$('#rRes').innerHTML=''};
 $('.rtabs',m).onclick=ev=>{const b=ev.target.closest('[data-tab]');if(!b)return;rpTab=b.dataset.tab;clear();reportsView.refresh()};
 for(const id of['rDMode','rAgg','rFrom','rTo','rDFrom','rDTo','rType','rMonth','rYear','rAcc','rDate'])$('#'+id).addEventListener('change',()=>{clear();reportsView.refresh()});
 $('#rSearch').onsubmit=ev=>{ev.preventDefault();rpSearch()};
 $('#rRes').onclick=ev=>{if(ev.target.closest('[data-rclose]'))clear()};
 $('#rHead').onclick=ev=>{if(ev.target.closest('[data-rcsv]'))exportCSV($('#rBody table'),'รายงานบัญชี - '+RP_TABS.find(x=>x[0]===rpTab)[1])}},
 refresh(){rpSetup();({txn:rpTxn,drcr:rpDrcr,total:rpTotal,multi:rpMulti,bs:rpBs})[rpTab]();if(rpLast)rpRunSearch()}};

function rpSetup(){const tab=rpTab,t=+rpVal('rType')||1;
 const txn=tab==='txn',dc=tab==='drcr',tot=tab==='total',multi=tab==='multi',bs=tab==='bs';
 // แท็บ 1–4 ใช้ "ช่วงเวลา" (rDMode) ร่วมกัน — แล้วแสดงช่องเลือกเดือน/ปี/เดือน–เดือน/วันที่–วันที่ ตามที่เลือก · แท็บ 3–4 เลือกประเภทรายงาน (รายวัน/เดือน/ปี) ก่อน
 const per=!bs,mode=per?rpVal('rDMode'):'';
 $$('.rtabs [data-tab]').forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});
 const i=RP_TABS.findIndex(x=>x[0]===tab);$('#rsub').textContent=`${i+1}. ${RP_TABS[i][1]}`;
 const hide=(id,h)=>{$('#'+id).hidden=h};
 hide('fDFrom',mode!=='day');hide('fDTo',mode!=='day');hide('fType',bs||dc);hide('fAgg',!tot);hide('fFrom',mode!=='mrange');hide('fTo',mode!=='mrange');
 hide('fDMode',!per);hide('fMonth',mode!=='month');hide('fYear',mode!=='year');hide('fAcc',bs||multi);hide('fDate',!bs);hide('rSearch',tot||multi);
 perFill('r');
 if(!bs){const all=t===6||dc,list=rpList(all?6:t);rpFill('rAcc',[['',all?'ทุกหัวบัญชี':'ทุกหัวบัญชีในหมวด'],...list.map(a=>[esc(a.code),`${esc(a.code)} ${esc(a.name)}`])],'')}}
/* เติมตัวเลือก เดือน/ปี ของชุดช่วงเวลา (P = คำนำหน้า id: r = รายงานบัญชี, m = รายการเคลื่อนไหว) */
function perFill(P){const ys=rpYears(),cy=today().slice(0,4),cm=today().slice(0,7),mons=[];for(const y of[...ys].reverse())for(let k=1;k<=12;k++)mons.push([`${y}-${p2(k)}`,thm(`${y}-${p2(k)}`)]);
 rpFill(P+'Month',mons,cm);rpFill(P+'From',mons,cy+'-01');rpFill(P+'To',mons,cm);rpFill(P+'Year',ys.map(y=>[String(y),String(y+543)]),cy)}
function rpPeriod(mode,P='r'){if(mode==='month'){const v=rpVal(P+'Month')||today().slice(0,7),[y,m]=v.split('-').map(Number);return{from:v+'-01',to:lastDay(y,m),label:'ประจำเดือน '+thm(v)}}
 const y=+rpVal(P+'Year')||+today().slice(0,4);return{from:y+'-01-01',to:y+'-12-31',label:'ประจำปี พ.ศ. '+(y+543)}}
/* แท็บ 1–4: ช่วงเวลาตาม rDMode — ปี/เดือน ใช้ rpPeriod · จากเดือน–เดือน ใช้ rFrom–rTo · ระบุช่วงวันที่ ใช้ วันที่–วันที่ */
function rpDcPeriod(P='r'){const mode=rpVal(P+'DMode');
 if(mode==='mrange'){const r=rpRange('month',P);return{from:r.from,to:r.to,sw:r.sw,label:r.a===r.b?'ประจำเดือน '+thm(r.a):`${thm(r.a)} – ${thm(r.b)}`}}
 if(mode!=='day')return{...rpPeriod(mode,P),sw:false};const r=rpRange('day',P);return{from:r.from,to:r.to,sw:r.sw,label:''}}
/* ช่วงวันที่: รายวัน/Dr-Cr ใช้ วันที่–วันที่ · รายเดือน/รายปี ใช้ เดือน/ปี–เดือน/ปี (สลับให้ถ้ากลับด้าน) */
function rpRange(agg,P='r'){const td=today();if(agg==='day'){let from=rpVal(P+'DFrom')||td.slice(0,8)+'01',to=rpVal(P+'DTo')||td;const sw=from>to;if(sw)[from,to]=[to,from];return{a:from.slice(0,7),b:to.slice(0,7),from,to,by:+to.slice(0,4),sw,txt:`${thd(from)} – ${thd(to)}`}}
 let a=rpVal(P+'From')||td.slice(0,4)+'-01',b=rpVal(P+'To')||td.slice(0,7);const sw=a>b;if(sw)[a,b]=[b,a];const[by,bm]=b.split('-').map(Number),from=a+'-01',to=lastDay(by,bm);
 return{a,b,from,to,by,sw,txt:`${thm(a)} – ${thm(b)} · ${thd(from)} – ${thd(to)}`}}
function rpKeys(agg,a,b,by,found){const keys=[];if(agg==='day')return Object.keys(found).sort();
 if(agg==='month'){let[y,m]=a.split('-').map(Number);while(`${y}-${p2(m)}`<=b){keys.push(`${y}-${p2(m)}`);if(++m>12){m=1;y++}}}else for(let y=+a.slice(0,4);y<=by;y++)keys.push(String(y));return keys}

/* 1. รายการบัญชี(+- =): ยอดคงเหลือสะสมของหมวดหรือหัวบัญชี รายเดือน/รายปี */
function rpTxn(){const t=+rpVal('rType')||1,f=rpVal('rAcc'),p=rpDcPeriod(),td=today();
 const E=entries().filter(e=>e.date>=p.from&&e.date<=p.to),before=balances('',addDays(p.from,-1)),rows=[];let open=null,run=0;
 if(t===6&&!f){const R={};for(const e of E){let first=true;for(const l of e.lines){if(!l.acc||!(+l.dr||+l.cr))continue;if(!(l.acc in R))R[l.acc]=bal(before,l.acc);R[l.acc]=r2(R[l.acc]+((+l.dr||0)-(+l.cr||0))*side(l.acc));rows.push({e,l,bal:R[l.acc],first});first=false}}}
 else{const set=new Set(f?[f]:rpList(t).map(a=>a.code));run=r2([...set].reduce((s,c)=>s+bal(before,c),0));open=run;
  for(const e of E){let first=true;const other=[...new Set(e.lines.map(l=>l.acc).filter(c=>c&&!set.has(c)))];for(const l of e.lines){if(!set.has(l.acc)||!(+l.dr||+l.cr))continue;run=r2(run+((+l.dr||0)-(+l.cr||0))*side(l.acc));rows.push({e,l,bal:run,first,other});first=false}}}
 const sd=r2(rows.reduce((s,r)=>s+(+r.l.dr||0),0)),sc=r2(rows.reduce((s,r)=>s+(+r.l.cr||0),0));let n=0,body='';
 const amt=(r,k)=>{const v=+r.l[k]||0;return v?`<td class="r ${eff(r.l.acc,k)>0?'plus':'minus'}">${money(v)}<span class="eff">${effSign(r.l.acc,k)}</span></td>`:'<td></td>'};
 if(rows.length){if(open!==null)body+=`<tr class="open"><td class="rn">${++n}</td><td class="nw">${thd(p.from)}</td><td></td><td colspan="2">ยอดยกมา</td><td></td><td></td><td class="r">${money(open)}</td></tr>`;
  body+=rows.map(r=>`<tr class="${r.first?'':'cont'}"><td class="rn">${++n}</td><td class="nw">${r.first?thd(r.e.date):''}</td><td class="nw">${r.first?`<b>${esc(r.e.docNo)}</b>`:''}</td><td class="acc">${accLabel(r.l.acc)}</td>
   <td>${esc(r.l.desc||(r.first?whoDesc(r.e):''))}${r.other&&r.other.length?`<small>คู่บัญชี ${r.other.map(c=>esc(c+' '+accName(c))).join(', ')}</small>`:''}</td>${amt(r,'dr')}${amt(r,'cr')}<td class="r">${money(r.bal)}</td></tr>`).join('')}
 else body=`<tr class="nores"><td class="rn">1</td><td class="msg" colspan="7">ไม่พบข้อมูลในช่วงที่เลือก</td></tr>`;
 const carry=rows.length&&open!==null?`<tr><td class="rn"></td><td colspan="6">ยอดคงเหลือยกไป ณ ${thd(p.to<td||td<p.from?p.to:td)}</td><td class="r">${money(run)}</td></tr>`:'';
 rpHead(`${RP_BOOKS[t][0]}${f?' · '+esc(f+' '+accName(f)):''}`,`${p.label?p.label+' · ':''}${thd(p.from)} – ${thd(p.to)}${swapNote(p.sw)}${t===6&&!f?' · ยอดคงเหลือแยกตามหัวบัญชีของแต่ละบรรทัด':''}`,`<span class="badge">${rows.length?new Set(rows.map(r=>r.e.id)).size+' เอกสาร':'ไม่พบข้อมูล'}</span>`);
 $('#rBody').innerHTML=`<table class="sheet"><thead><tr><th class="rn"></th><th>วันที่</th><th>เลขที่</th><th>หัวบัญชี</th><th>รายละเอียด</th><th class="r">เดบิต (Dr)</th><th class="r">เครดิต (Cr)</th><th class="r">ยอดคงเหลือ</th></tr></thead><tbody>${body}</tbody>
  <tfoot><tr><td class="rn"></td><td colspan="4">ยอดรวมเดบิต / ยอดรวมเครดิต</td><td class="r">${money(sd)}</td><td class="r">${money(sc)}</td><td></td></tr>${carry}</tfoot></table>
  <p class="rnote">+ / − หลังตัวเลข คือผลต่อยอดของหัวบัญชีนั้น: สินทรัพย์และค่าใช้จ่ายเพิ่มขึ้นเมื่อเดบิต · หนี้สิน ทุน และรายได้เพิ่มขึ้นเมื่อเครดิต</p>`}

/* 2. รายการบัญชี(Dr, Cr): เอกสารแต่ละใบ แสดงหัวบัญชีฝั่งเดบิตและเครดิต วันที่–วันที่ */
function rpDrcr(){const{from,to,sw,label}=rpDcPeriod(),c=rpVal('rAcc');
 const list=entries().filter(e=>e.date>=from&&e.date<=to&&(!c||e.lines.some(l=>l.acc===c)));let n=0,sum=0,sDr=0,sCr=0;
 const cell=(e,k)=>{const ls=e.lines.filter(l=>l.acc&&+l[k]);return ls.map(l=>`<div${c&&l.acc===c?' class="hl"':''}>${accLabel(l.acc)}${ls.length>1?` <span class="mute nw">${money(l[k])}</span>`:''}</div>`).join('')};
 let body=list.map(e=>{const tt=total(e);sum+=tt;if(c)for(const l of e.lines)if(l.acc===c){sDr+=+l.dr||0;sCr+=+l.cr||0}
  return`<tr><td class="rn">${++n}</td><td class="nw">${thd(e.date)}</td><td class="nw">${noPop(e)}<small>${esc(TYPES[e.type]||'')}</small></td><td>${cell(e,'dr')}</td><td>${cell(e,'cr')}</td><td>${esc(whoDesc(e))}${e.by?`<small>บันทึกโดย ${esc(nameOf(e.by))}</small>`:''}</td><td class="r">${money(tt)}</td></tr>`}).join('');
 if(!body)body=`<tr class="nores"><td class="rn">1</td><td class="msg" colspan="6">ไม่พบข้อมูลในช่วงที่เลือก</td></tr>`;
 const cName=c?esc(c+' '+accName(c)):'';
 const extra=c?`<tr><td class="rn"></td><td colspan="5">เฉพาะ ${cName}: ยอดเดบิต (Dr) ${money(sDr)} · ยอดเครดิต (Cr) ${money(sCr)}</td><td></td></tr>`:'';
 rpHead(`รายการบัญชี (Dr, Cr) · ${c?cName:'ทุกหัวบัญชี'}`,`${label?label+' · ':''}${thd(from)} – ${thd(to)}${swapNote(sw)}`,`<span class="badge">${list.length} เอกสาร</span>`);
 $('#rBody').innerHTML=`<table class="sheet"><thead><tr><th class="rn"></th><th>วันที่</th><th>เลขที่</th><th>หัวบัญชี Dr</th><th>หัวบัญชี Cr</th><th>รายละเอียด</th><th class="r">ยอดเดบิต = เครดิต</th></tr></thead>
  <tbody>${body}</tbody><tfoot><tr><td class="rn"></td><td colspan="5">รวมทั้งช่วง ${list.length} เอกสาร</td><td class="r">${money(sum)}</td></tr>${extra}</tfoot></table>`}

/* 3. สรุปยอด: เดบิต / เครดิตรวม รายวัน รายเดือน หรือรายปี ในช่วงที่เลือก */
function rpTotal(){const t=+rpVal('rType')||1,f=rpVal('rAcc'),agg=rpVal('rAgg')||'month',p=rpDcPeriod(),{from,to,sw}=p,a=from.slice(0,7),b=to.slice(0,7),by=+to.slice(0,4),all=t===6&&!f;
 const txt=`${p.label?p.label+' · ':''}${thd(from)} – ${thd(to)}`;
 const codes=all?[]:(f?[f]:rpList(t).map(x=>x.code)),set=new Set(codes),left=codes.length?isLeft(codes[0]):true;
 const before=balances('',addDays(from,-1));let run=r2(codes.reduce((s,c)=>s+bal(before,c),0));const open=run;
 const keyOf=d=>agg==='day'?d:agg==='month'?d.slice(0,7):d.slice(0,4),B={};
 for(const e of entries()){if(e.date<from||e.date>to)continue;let dr=0,cr=0;for(const l of e.lines)if(all||set.has(l.acc)){dr+=+l.dr||0;cr+=+l.cr||0}if(!dr&&!cr)continue;
  const k=keyOf(e.date),x=B[k]||(B[k]={n:0,dr:0,cr:0});x.n++;x.dr=r2(x.dr+dr);x.cr=r2(x.cr+cr)}
 const keys=rpKeys(agg,a,b,by,B);
 const label=k=>{if(agg==='day')return thd(k);if(agg==='month'){const m0=k+'-01',m1=lastDay(+k.slice(0,4),+k.slice(5)),f0=m0<from?from:m0,t0=m1>to?to:m1;return`${thm(k)}${f0!==m0||t0!==m1?`<small>${thd(f0)} – ${thd(t0)}</small>`:''}`}const f0=k+'-01-01'<from?from:k+'-01-01',t0=k+'-12-31'>to?to:k+'-12-31';return`ปี ${+k+543}${f0!==k+'-01-01'||t0!==k+'-12-31'?`<small>${thd(f0)} – ${thd(t0)}</small>`:''}`};
 const sgn=v=>Math.abs(v)<.005?'':v>0?'plus':'minus',fmtCh=v=>Math.abs(v)<.005?'–':`${v>0?'+':'−'}${money(Math.abs(v))}`,z=v=>v?money(v):'–';
 let n=0,body='',sn=0,sd=0,sc=0;const cols=all?5:7;
 if(!all)body+=`<tr class="open"><td class="rn">${++n}</td><td class="per">${thd(from)}</td><td colspan="4">ยอดยกมา</td><td class="r">${money(open)}</td></tr>`;
 for(const k of keys){const x=B[k]||{n:0,dr:0,cr:0};sn+=x.n;sd=r2(sd+x.dr);sc=r2(sc+x.cr);
  if(all){body+=`<tr><td class="rn">${++n}</td><td class="per">${label(k)}</td><td class="r">${x.n||'–'}</td><td class="r">${z(x.dr)}</td><td class="r">${z(x.cr)}</td></tr>`;continue}
  const ch=r2(left?x.dr-x.cr:x.cr-x.dr);run=r2(run+ch);
  body+=`<tr><td class="rn">${++n}</td><td class="per">${label(k)}</td><td class="r">${x.n||'–'}</td><td class="r ${x.dr?(left?'plus':'minus'):''}">${z(x.dr)}</td><td class="r ${x.cr?(left?'minus':'plus'):''}">${z(x.cr)}</td><td class="r ${sgn(ch)}">${fmtCh(ch)}</td><td class="r">${money(run)}</td></tr>`}
 if(!keys.length)body+=`<tr class="nores"><td class="rn">${++n}</td><td class="msg" colspan="${cols-1}">ไม่พบข้อมูลในช่วงที่เลือก</td></tr>`;
 const net=r2(left?sd-sc:sc-sd);
 const foot=all?`<tr><td class="rn"></td><td>รวมทั้งช่วง</td><td class="r">${sn}</td><td class="r">${money(sd)}</td><td class="r">${money(sc)}</td></tr>`
  :`<tr><td class="rn"></td><td>รวมทั้งช่วง</td><td class="r">${sn}</td><td class="r">${money(sd)}</td><td class="r">${money(sc)}</td><td class="r ${sgn(net)}">${fmtCh(net)}</td><td class="r">${money(run)}</td></tr>`;
 const hDr=all?'':left?'plus':'minus',hCr=all?'':left?'minus':'plus';
 const head=`<th class="rn"></th><th>${agg==='day'?'วันที่':agg==='month'?'เดือน/ปี':'ปี'}</th><th class="r">จำนวนเอกสาร</th><th class="r ${hDr}">เดบิต (Dr)</th><th class="r ${hCr}">เครดิต (Cr)</th>${all?'':'<th class="r">เปลี่ยนแปลงสุทธิ</th><th class="r">ยอดคงเหลือ</th>'}`;
 rpHead(`สรุปยอด${RP_AGG[agg]} · ${RP_BOOKS[t][0]}${f?' · '+esc(f+' '+accName(f)):''}`,`${txt}${agg==='day'?' · แสดงเฉพาะวันที่มีรายการ':''}${swapNote(sw)}`,`<span class="badge">${sn} เอกสาร</span>`);
 $('#rBody').innerHTML=`<table class="sheet"><thead><tr>${head}</tr></thead><tbody>${body}</tbody><tfoot>${foot}</tfoot></table>`+
  (all?'<p class="rnote">สมุดบัญชีทั่วไปทุกหัวบัญชี: ทุกเอกสารมีเดบิตและเครดิตเท่ากัน จึงแสดงเฉพาะยอดรวม เลือกหัวบัญชีเพื่อดูยอดเปลี่ยนแปลงและยอดคงเหลือ</p>':'')}

/* 4. สรุปยอดรายบัญชี: แต่ละหัวบัญชีในหมวด — รวมเดบิต รวมเครดิต ในช่วงที่เลือก และยอดคงเหลือ ณ วันสุดท้ายของช่วง */
function rpMulti(){const t=+rpVal('rType')||1,p=rpDcPeriod(),{from,to,sw}=p;
 const list=rpList(t).sort((x,y)=>x.cat.localeCompare(y.cat)||x.code.localeCompare(y.code)),set=list.map(x=>x.code),inSet=new Set(set);
 const title=`สรุปยอดรายบัญชี · ${RP_BOOKS[t][0]}`,sub=`${p.label?p.label+' · ':''}${thd(from)} – ${thd(to)} · ยอดคงเหลือ ณ ${thd(to)}${swapNote(sw)}`;
 if(!set.length){rpHead(title,'ไม่มีหัวบัญชีในหมวดนี้','',false);$('#rBody').innerHTML='';return}
 const end=balances('',to),D={},C={},ids=new Set();
 for(const e of entries()){if(e.date<from||e.date>to)continue;for(const l of e.lines){if(!inSet.has(l.acc))continue;const dr=+l.dr||0,cr=+l.cr||0;if(!dr&&!cr)continue;D[l.acc]=r2((D[l.acc]||0)+dr);C[l.acc]=r2((C[l.acc]||0)+cr);ids.add(e.id)}}
 const z=v=>Math.abs(v)<.005?'–':money(v),amt=(c,k,v)=>v?`<td class="r ${eff(c,k)>0?'plus':'minus'}">${money(v)}<span class="eff">${effSign(c,k)}</span></td>`:'<td class="r">–</td>';
 const cats=[...new Set(list.map(x=>x.cat))],multiCat=cats.length>1,T={dr:0,cr:0,bal:0};let n=0,body='';
 for(const g of cats){const S={dr:0,cr:0,bal:0};
  if(multiCat)body+=`<tr class="grp g${g}"><td class="rn"></td><td colspan="5">${g}xxx · ${esc(CATS[g][0])}</td></tr>`;
  for(const a of list.filter(x=>x.cat===g)){const c=a.code,dr=D[c]||0,cr=C[c]||0,b=bal(end,c);S.dr=r2(S.dr+dr);S.cr=r2(S.cr+cr);S.bal=r2(S.bal+b);
   body+=`<tr${!dr&&!cr?' class="idle"':''}><td class="rn">${++n}</td><td class="nw"><b>${esc(c)}</b></td><td>${esc(a.name)}</td>${amt(c,'dr',dr)}${amt(c,'cr',cr)}<td class="r">${z(b)}</td></tr>`}
  if(multiCat)body+=`<tr class="sub"><td class="rn"></td><td colspan="2">รวม ${esc(CATS[g][0])}</td><td class="r">${z(S.dr)}</td><td class="r">${z(S.cr)}</td><td class="r">${z(S.bal)}</td></tr>`;
  T.dr=r2(T.dr+S.dr);T.cr=r2(T.cr+S.cr);T.bal=r2(T.bal+S.bal)}
 const oneSide=set.every(c=>isLeft(c)===isLeft(set[0]));
 rpHead(title,sub,`<span class="badge">${set.length} หัวบัญชี · ${ids.size} เอกสาร</span>`);
 $('#rBody').innerHTML=`<table class="sheet"><thead><tr><th class="rn"></th><th>รหัสบัญชี</th><th>ชื่อบัญชี</th><th class="r">รวมยอด Dr</th><th class="r">รวมยอด Cr</th><th class="r">คงเหลือ ณ ${thd(to)}</th></tr></thead><tbody>${body}</tbody>
  <tfoot><tr><td class="rn"></td><td colspan="2">รวมทั้งหมด</td><td class="r">${money(T.dr)}</td><td class="r">${money(T.cr)}</td><td class="r">${oneSide?money(T.bal):''}</td></tr></tfoot></table>
  <p class="rnote">+ / − หลังตัวเลข คือผลต่อยอดของหัวบัญชีนั้น: สินทรัพย์และค่าใช้จ่ายเพิ่มขึ้นเมื่อเดบิต · หนี้สิน ทุน และรายได้เพิ่มขึ้นเมื่อเครดิต · แถวสีจาง = ไม่มีรายการในช่วงที่เลือก${oneSide?'':' · หมวดนี้มีหัวบัญชีทั้งฝั่งซ้ายและฝั่งขวา จึงไม่รวมยอดคงเหลือทุกหมวดเข้าด้วยกัน (ดูยอดรวมแยกตามหมวด)'}</p>`}

/* 5. สถานะงบดุล: ฝั่งซ้าย (สินทรัพย์ + ค่าใช้จ่าย) = ฝั่งขวา (หนี้สิน + ทุน + รายได้) ณ วันที่ที่เลือก */
function rpBs(){const date=rpVal('rDate')||today(),bb=balances('',date),tot={};
 const grp=g=>{let sub=0;const rows=accs().filter(a=>a.cat===g).map(a=>{const v=bal(bb,a.code);sub+=v;const z=Math.abs(v)<.005;
   return`<tr${z?' class="zero"':''}><td class="code">${esc(a.code)}</td><td>${esc(a.name)}</td><td class="r">${z?'–':money(v)}</td></tr>`}).join('');tot[g]=r2(sub);
  return`<div class="grp g${g}"><div class="grp-h"><span class="tag">${g}xxx</span>${CATS[g][0]}</div><table class="bs-t">${rows}<tr class="sub"><td></td><td>รวม${CATS[g][0]}</td><td class="r">${money(sub)}</td></tr></table></div>`};
 const L=grp('1')+grp('5'),R=grp('2')+grp('3')+grp('4'),tl=r2(tot[1]+tot[5]),tr=r2(tot[2]+tot[3]+tot[4]),ok=tl===tr;
 rpHead('สถานะงบดุล',`ณ วันที่ ${thd(date)}`,`<span class="badge ${ok?'ok':'bad'}">${ok?'✓ สมดุล ซ้าย = ขวา':'ไม่สมดุล ต่างกัน '+money(tl-tr)}</span>`,false);
 $('#rBody').innerHTML=`<div class="bs"><div class="bs-col lc"><div class="bs-side">ฝั่งซ้าย · สินทรัพย์ และ ค่าใช้จ่าย</div>${L}</div><div class="bs-tot lt"><span>รวมฝั่งซ้าย</span><b>${money(tl)}</b></div>
  <div class="bs-col rcol"><div class="bs-side">ฝั่งขวา · หนี้สิน ทุน และ รายได้</div>${R}</div><div class="bs-tot rt"><span>รวมฝั่งขวา</span><b>${money(tr)}</b></div></div>`}

/* ค้นหา: ใช้ช่วงเวลา/หัวบัญชีเดียวกับรายงานที่เปิดอยู่ (1, 2, 5) */
function rpSearch(){const raw=rpVal('rQ').trim();if(!raw){say('พิมพ์ข้อความที่ต้องการค้นหาก่อน','err');$('#rQ').focus();return}
 const t=+rpVal('rType')||1,f=rpVal('rAcc'),accTxt=f?f+' '+accName(f):'';let from=null,to,scope,set=null;
 if(rpTab==='bs'){to=rpVal('rDate')||today();scope=`สถานะงบดุล · ทุกรายการถึงวันที่ ${thd(to)}`}
 else if(rpTab==='drcr'){const r=rpDcPeriod();from=r.from;to=r.to;set=f?[f]:null;scope=`รายการบัญชี (Dr, Cr) · ${r.label?r.label+' ':''}${thd(from)} – ${thd(to)} ·${accTxt||'ทุกหัวบัญชี'}`}
 else{const p=rpDcPeriod();from=p.from;to=p.to;set=f?[f]:t===6?null:rpList(t).map(a=>a.code);scope=`${RP_BOOKS[t][0]} · ${p.label?p.label+' ':''}(${thd(from)} – ${thd(to)}) ·${accTxt||(t===6?'ทุกหัวบัญชี':'ทุกหัวบัญชีในหมวด')}`}
 rpLast={raw,from,to,set,scope};rpRunSearch()}
function rpRunSearch(){const q=rpLast;if(!q)return;const terms=q.raw.toLowerCase().replace(/,/g,'').split(/\s+/).filter(Boolean);
 const hits=entries().reverse().filter(e=>(!q.from||e.date>=q.from)&&e.date<=q.to&&(!q.set||e.lines.some(l=>q.set.includes(l.acc)))).filter(e=>{
  const s=[e.docNo,e.who,e.desc,TYPES[e.type],thd(e.date),e.date,nameOf(e.by),total(e),money(total(e)),...e.lines.map(l=>`${l.acc} ${accName(l.acc)} ${l.desc||''} ${+l.dr||+l.cr||''} ${money(+l.dr||+l.cr)}`)].join(' ').toLowerCase().replace(/,/g,'');
  return terms.every(x=>s.includes(x))});
 const sum=r2(hits.reduce((s,e)=>s+total(e),0));
 $('#rRes').innerHTML=`<div class="rres"><div class="rrh"><b>ผลการค้นหา ${hits.length} รายการ</b><button type="button" class="lnk" data-rclose="1">ปิดผลการค้นหา ✕</button></div>
  <p class="mute sm" style="margin:0 0 10px">คำค้น “${esc(q.raw)}” · ${esc(q.scope)}${hits.length?` · ยอดเดบิตรวม <b>${money(sum)}</b> บาท`:''}</p>
  ${hits.length?`<div class="scroll"><table class="sheet"><thead><tr><th>วันที่</th><th>เลขที่</th><th>รายละเอียด</th><th>การลงบัญชี</th><th class="r">ยอดเดบิต = เครดิต</th><th class="p49a"></th></tr></thead><tbody>${hits.slice(0,200).map(e=>`<tr><td class="nw">${thd(e.date)}</td><td class="nw">${noPop(e)}<small>${esc(TYPES[e.type]||'')}</small></td><td>${esc(whoDesc(e))}</td>
   <td>${e.lines.filter(l=>l.acc&&(+l.dr||+l.cr)).map(l=>`<div${+l.cr?' class="crl"':''}>${+l.dr?'Dr':'Cr'} ${accLabel(l.acc)} <span class="mute nw">${money(+l.dr||+l.cr)}</span></div>`).join('')}</td><td class="r">${money(total(e))}</td><td class="p49a">${e.t?vw(e.t)+ed(e.t):''}</td></tr>`).join('')}</tbody></table></div>
   ${hits.length>200?`<p class="rnote">แสดง 200 รายการล่าสุดจาก ${hits.length} รายการ พิมพ์คำให้เจาะจงขึ้นเพื่อลดจำนวน</p>`:''}`:`<p class="emp">ไม่พบรายการบัญชีที่มีคำว่า “${esc(q.raw)}” ในช่วงที่เลือก</p>`}</div>`}

/* ---------- รายการเคลื่อนไหว ---------- */
let mvSort={k:'date',d:1},mvEdit=null,mvHi=null;
const mvDoc=e=>canEdE(e)?`<button type="button" class="doclnk" data-medit="${esc(e.id)}" title="กดเพื่อแก้ไขเอกสารนี้">${esc(e.docNo)}</button>`:noPop(e);
const mvAct=e=>canEdE(e)?vd(e.t):'';
const movesView={mount(m){mvEdit=mvHi=null;m.innerHTML=`<div class="band"><div class="head"><h2>รายการเคลื่อนไหว <small class="mute">(ค้นหา/แก้ไข)</small></h2><p class="lead">ดูทุกเอกสารแบบสมุดรายวัน หรือเลือกบัญชีเพื่อดูบัญชีแยกประเภทพร้อมยอดคงเหลือสะสม · กดเลขที่เอกสารเพื่อแก้ไข: ใบบันทึกบัญชีแก้ได้ในหน้านี้ เอกสารซื้อ ขาย รับ-จ่ายหนี้ จะเปิดฟอร์มเดิมของเอกสารนั้น</p></div>
 <div class="card mfil"><div class="rtool">
  <label>ช่วงเวลา<select id="mDMode"><option value="year">ปี</option><option value="month">เดือน</option><option value="mrange">จากเดือน – เดือน</option><option value="day">ระบุช่วงวันที่ – วันที่</option></select></label>
  <label id="mlFrom">ตั้งแต่ เดือน/ปี<select id="mFrom" data-mon></select></label>
  <label id="mlTo">ถึง เดือน/ปี<select id="mTo" data-mon></select></label>
  <label id="mlDFrom">ตั้งแต่วันที่<input type="date" id="mDFrom" data-mon="start"></label>
  <label id="mlDTo">ถึงวันที่<input type="date" id="mDTo" data-mon="end"></label>
  <label id="mlMonth">เดือน<select id="mMonth" data-mon></select></label>
  <label id="mlYear">ปี (พ.ศ.)<select id="mYear"></select></label>
 </div><div class="rtool">
  <label class="wide">บัญชี<select id="ma"></select></label>
  <label>ประเภท<select id="mty"><option value="">ทุกประเภท</option>${Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
  <label class="grow">ค้นหา<input type="search" id="mq" placeholder="เลขที่ ชื่อ รายละเอียด"></label></div></div>
 <div id="med"></div>
 <div class="mhd"><h3 id="mh"></h3><button type="button" class="lnk" id="mcsv">ดาวน์โหลด CSV</button></div><p class="mute sm" id="msub"></p><div id="mlist"></div></div>`;
 const t=today();$('#mDFrom').value=t.slice(0,8)+'01';$('#mDTo').value=t;
 $('#ma').innerHTML=accOptions('');
 for(const id of['mDMode','mFrom','mTo','mDFrom','mDTo','mMonth','mYear','ma','mty'])$('#'+id).addEventListener('change',()=>movesView.refresh());
 $('#mq').addEventListener('input',()=>movesView.refresh());$('#mcsv').onclick=()=>exportCSV($('#mlist table'),'รายการเคลื่อนไหว');
 $('#mlist').addEventListener('click',ev=>{const d=ev.target.closest('[data-medit]');if(d){mvOpen(d.dataset.medit);return}
  const b=ev.target.closest('[data-sort]');if(!b)return;const k=b.dataset.sort,first=k==='date'?1:['dr','cr','bal','amt'].includes(k)?-1:1;
  mvSort=mvSort.k!==k?{k,d:first}:mvSort.d===first?{k,d:-first}:{k:'date',d:1};movesView.refresh();$(`#mlist [data-sort="${k}"]`)?.focus()})},
 refresh(){perFill('m');const mode=$('#mDMode').value,hide=(id,h)=>{$('#'+id).hidden=h};
  hide('mlFrom',mode!=='mrange');hide('mlTo',mode!=='mrange');hide('mlDFrom',mode!=='day');hide('mlDTo',mode!=='day');hide('mlMonth',mode!=='month');hide('mlYear',mode!=='year');
  $('#ma').options[0].textContent='— ทุกบัญชี (สมุดรายวัน) —';
  if(mvEdit&&!entries().some(e=>e.id===mvEdit))mvClose();
  const p=rpDcPeriod('m'),{from,to}=p,acc=$('#ma').value,ty=$('#mty').value,q=$('#mq').value.trim(),s=mvSort;
  $('#msub').innerHTML=`${p.label?esc(p.label)+' · ':''}${thd(from)} – ${thd(to)}${swapNote(p.sw)}${ty?' · '+esc(TYPES[ty]):''}${q?` · ค้นหา “${esc(q)}”`:''}`;
  const inR=e=>e.date>=from&&e.date<=to&&(!ty||e.type===ty)&&matchE(e,q);
  const th=(k,l,c)=>`<th${c?` class="${c}"`:''}${s.k===k?` aria-sort="${s.d>0?'ascending':'descending'}"`:''}><button type="button" class="sort" data-sort="${k}" title="กดเพื่อเรียงลำดับ">${l}</button></th>`;
  const sortBy=(rows,keys)=>{const f=keys[s.k]||keys.date;return rows.sort((a,b)=>{const x=f(a),z=f(b);if(typeof x==='number')return s.d*(x-z)||a.i-b.i;const u=String(x||''),v=String(z||'');if(!u!==!v)return u?-1:1;return s.d*u.localeCompare(v,'th',{numeric:true})||a.i-b.i})};
  const hi=id=>id===mvHi?' class="hi"':'';
  if(acc){const sd=side(acc),ob=bal(balances('',addDays(from,-1)),acc);let run=ob,td=0,tc=0,i=0;const rows=[];
   for(const e of entries()){if(!inR(e))continue;for(const l of e.lines)if(l.acc===acc){run=r2(run+((+l.dr||0)-(+l.cr||0))*sd);td+=+l.dr||0;tc+=+l.cr||0;rows.push({i:i++,e,l,bal:run})}}
   $('#mh').textContent='บัญชีแยกประเภท '+acc+' '+accName(acc);
   sortBy(rows,{date:r=>r.i,doc:r=>r.e.docNo,desc:r=>(r.e.who||'')+' '+(r.l.desc||r.e.desc||''),dr:r=>+r.l.dr||0,cr:r=>+r.l.cr||0,bal:r=>r.bal});
   $('#mlist').innerHTML=`<div class="scroll"><table class="sheet"><thead><tr><th class="rn">ที่</th>${th('date','วันที่')}${th('doc','เลขที่')}${th('desc','รายการ')}${th('dr','เดบิต','r')}${th('cr','เครดิต','r')}${th('bal','คงเหลือ','r')}<th class="p49a"></th></tr></thead><tbody>
    <tr class="open"><td class="rn"></td><td class="nw">${thd(from)}</td><td></td><td><i>ยอดยกมา</i></td><td></td><td></td><td class="r"><b>${money(ob)}</b></td><td></td></tr>
    ${rows.map((r,n)=>`<tr${hi(r.e.id)}><td class="rn">${n+1}</td><td class="nw">${thd(r.e.date)}</td><td class="nw">${mvDoc(r.e)}</td><td>${esc(r.e.who||'')}${r.e.who?' — ':''}<span class="mute">${esc(r.l.desc||r.e.desc||'')}</span></td><td class="r">${+r.l.dr?money(r.l.dr):''}</td><td class="r">${+r.l.cr?money(r.l.cr):''}</td><td class="r"><b>${money(r.bal)}</b></td><td class="p49a">${mvAct(r.e)}</td></tr>`).join('')||'<tr><td class="rn"></td><td colspan="7" class="mute">ไม่มีรายการในช่วงนี้</td></tr>'}</tbody>
    <tfoot><tr><td class="rn"></td><td colspan="3">รวม ${rows.length.toLocaleString('th-TH')} รายการ</td><td class="r">${money(td)}</td><td class="r">${money(tc)}</td><td class="r">${money(run)}</td><td></td></tr></tfoot></table></div>`;return}
  const list=entries().filter(inR).map((e,i)=>({i,e}));$('#mh').textContent='สมุดรายวัน · '+list.length.toLocaleString('th-TH')+' เอกสาร';
  if(!list.length){$('#mlist').innerHTML='<p class="emp">ไม่มีรายการตามเงื่อนไข</p>';return}
  sortBy(list,{date:r=>r.i,doc:r=>r.e.docNo,type:r=>r.e.type,desc:r=>(r.e.who||'')+' '+(r.e.desc||''),acc:r=>r.e.lines.map(l=>l.acc).join(' '),amt:r=>docAmt(r.e),by:r=>r.e.by?nameOf(r.e.by):''});
  $('#mlist').innerHTML=`<div class="scroll"><table class="sheet"><thead><tr><th class="rn">ที่</th>${th('date','วันที่')}${th('doc','เลขที่')}${th('type','ประเภท')}${th('desc','รายการ')}${th('acc','การลงบัญชี')}${th('amt','จำนวนเงิน','r')}${th('by','บันทึกโดย')}<th class="p49a"></th></tr></thead><tbody>
   ${list.map(({e},n)=>`<tr${hi(e.id)}><td class="rn">${n+1}</td><td class="nw">${thd(e.date)}</td><td class="nw">${mvDoc(e)}</td><td class="nw sm">${esc(TYPES[e.type]||e.type||'')}</td><td>${esc(e.who||'')}${e.who&&e.desc?' — ':''}<span class="mute">${esc(e.desc||'')}</span></td>
    <td class="sm">${e.lines.filter(l=>l.acc&&(+l.dr||+l.cr)).map(l=>`<div${+l.cr?' class="crl"':''}>${+l.dr?'Dr':'Cr'} ${esc(l.acc+' '+accName(l.acc))} <span class="mute nw">${money(+l.dr||+l.cr)}</span></div>`).join('')}</td><td class="r">${money(docAmt(e))}</td><td class="sm">${e.by?esc(nameOf(e.by)):''}</td><td class="p49a">${mvAct(e)}</td></tr>`).join('')}</tbody>
   <tfoot><tr><td class="rn"></td><td colspan="5">รวม ${list.length.toLocaleString('th-TH')} เอกสาร</td><td class="r">${money(list.reduce((n,r)=>n+docAmt(r.e),0))}</td><td colspan="2"></td></tr></tfoot></table></div>`}};
/* เปิดแก้ไข: ใบบันทึกบัญชี (JV) แก้ Dr/Cr ในหน้านี้ · เอกสารอื่นระบบลงบัญชีให้เอง จึงเปิดฟอร์มเดิมของเอกสารนั้น */
function mvOpen(id){const e=model().list.find(x=>x.id===id);if(!canEdE(e))return;mvHi=id;if(e.type!=='jv')return ACT.editTx(id);
 if(isLocked(e.date))return say(lockMsg(),'err');
 mvEdit=id;const h=$('#med'),t=e.t;h.innerHTML=`<form class="card" id="jf" novalidate><div class="edit-note"><span>กำลังแก้ไขเอกสาร <b>${esc(t.no)}</b> (${esc(TYPES.jv)})</span><button type="button" class="btn" id="jcx">ยกเลิกการแก้ไข</button></div>
  <div class="jg"><label>วันที่<input type="date" name="date" value="${esc(t.date)}"></label><label>เลขที่เอกสาร<input name="docNo" value="${esc(t.no)}"></label><label class="grow">คำอธิบายรายการ<input name="desc" value="${esc(t.note||'')}"></label></div>
  <div class="jl"></div><div class="jb"><button type="button" class="btn" data-add>+ เพิ่มบรรทัด</button><div>เดบิต <b id="tdr"></b> &nbsp; เครดิต <b id="tcr"></b> &nbsp;<span id="jbal" class="badge"></span></div><button class="btn pri">บันทึกการแก้ไข</button></div></form>`;
 const f=$('#jf'),tb=$('.jl');
 const add=(l={})=>tb.insertAdjacentHTML('beforeend',`<div class="jr"><label>บัญชี<select class="la">${accOptions(l.acc||'')}</select></label><label>รายละเอียด<input class="ld" value="${esc(l.memo||'')}"></label><label>เดบิต (Dr)<input class="ldr n" inputmode="decimal" value="${num(l.dr)||''}"></label><label>เครดิต (Cr)<input class="lcr n" inputmode="decimal" value="${num(l.cr)||''}"></label><button type="button" class="ib x" aria-label="ลบบรรทัด">✕</button></div>`);
 const lines=()=>$$('.jr',tb).map(r=>({acc:$('.la',r).value,dr:r2(num($('.ldr',r).value)),cr:r2(num($('.lcr',r).value)),memo:$('.ld',r).value.trim()}));
 const sums=()=>{const ls=lines();return[r2(ls.reduce((s,l)=>s+l.dr,0)),r2(ls.reduce((s,l)=>s+l.cr,0))]};
 const upd=()=>{const[d,c]=sums();$('#tdr').textContent=money(d);$('#tcr').textContent=money(c);const b=$('#jbal');b.textContent=d===c?(d?'สมดุล':''):'ต่างกัน '+money(Math.abs(d-c));b.className='badge '+(d===c?'ok':'bad')};
 (t.lines||[]).forEach(add);upd();dateEnh(h);
 f.oninput=f.onchange=upd;
 f.onclick=ev=>{if(ev.target.closest('[data-add]'))add();const x=ev.target.closest('.x');if(x){x.closest('.jr').remove();if(!tb.children.length)add();upd()}if(ev.target.closest('#jcx'))mvClose()};
 f.onsubmit=ev=>{ev.preventDefault();const old=T.find(x=>x.id===id);if(!old||old.void)return say('เอกสารนี้ถูกยกเลิกแล้ว','err');if(!canEd(old))return say(ewOk(old)?'ระดับผู้ใช้นี้ไม่มีสิทธิ์แก้ไขเอกสาร':ewMsg(),'err');
  const all=lines(),ls=all.filter(l=>l.acc&&(l.dr||l.cr)),no=f.docNo.value.trim(),date=f.date.value;
  if(!date)return say('กรุณาระบุวันที่','err');if(!no)return say('กรุณาระบุเลขที่เอกสาร','err');
  if(all.some(l=>!l.acc&&(l.dr||l.cr)))return say('มีบรรทัดที่ใส่เงินแต่ยังไม่เลือกบัญชี','err');
  if(ls.length<2)return say('ต้องมีอย่างน้อยหนึ่งเดบิตและหนึ่งเครดิต','err');
  const d=r2(ls.reduce((s,l)=>s+l.dr,0)),c=r2(ls.reduce((s,l)=>s+l.cr,0));if(!d||d!==c)return say('ยอดเดบิตและเครดิตต้องเท่ากัน','err');
  if(T.some(x=>x.id!==id&&!x.void&&x.no===no))return say('เลขที่ '+no+' ถูกใช้แล้ว','err');
  let n;try{n={...old,...base({...old,date,no,note:f.desc.value.trim()},'jv'),lines:ls}}catch(x){if(x&&x.lock)return say(lockMsg(),'err');throw x}
  saveTx(n);say('บันทึกบัญชี '+no+' แล้ว');mvClose();render()};
 movesView.refresh();const y=h.getBoundingClientRect().top+window.scrollY-(document.getElementById('top')?.offsetHeight||0)-12;window.scrollTo({top:Math.max(0,y)})}
function mvClose(){mvEdit=null;const h=$('#med');if(h)h.innerHTML='';const r=$('#mlist tr.hi');if(r)r.scrollIntoView({block:'center'})}

/* ---------- ต่อเข้ากับแอป: หน้าเก็บเป็น node ถาวร แอปวาดหน้าใหม่เมื่อซิงก์ข้อมูล ตัวกรอง/ช่องพิมพ์จึงไม่หาย ---------- */
const VW={five:reportsView,mov:movesView};let nodes={},who0=null,focus=null;
const hold=k=>()=>{focus=null;const a=document.activeElement,n=nodes[k];if(n&&n.contains(a)){let p=null;try{p=[a.selectionStart,a.selectionEnd]}catch(e){}focus={a,p}}
 if(n)for(const s of n.querySelectorAll('.scroll'))s.dataset.sx=s.scrollLeft;return`<div data-p49="${k}"></div>`};
V['gl.five']=V['rpt.five']=hold('five');V['gl.mov']=hold('mov');
window.__p49=()=>{const h=document.querySelector('#view [data-p49]');if(!h)return;if(who0!==curId){who0=curId;nodes={}}
 const k=h.dataset.p49,v=VW[k];let n=nodes[k];const neu=!n;if(neu){n=nodes[k]=document.createElement('div');n.className='rdh'}
 const sx=[...n.querySelectorAll('.scroll')].map(s=>+s.dataset.sx||0);
 root=n;h.replaceWith(n);if(neu){v.mount(n);dateEnh(n)}v.refresh();
 $$('.scroll').forEach((s,i)=>{if(sx[i])s.scrollLeft=sx[i]});
 if(focus&&n.contains(focus.a)){focus.a.focus({preventScroll:true});if(focus.p&&focus.p[0]!=null)try{focus.a.setSelectionRange(...focus.p)}catch(e){}}focus=null};
if(!document.getElementById('p49css')){const s=document.createElement('style');s.id='p49css';s.textContent=
 ".rdh{--soft:var(--in);--g1:#7fb2e8;--g2:#ee9179;--g3:#e8bd5c;--g4:#55c98a;--g5:#f0a64a}"+
 ".rdh [hidden]{display:none!important}"+
 ".rdh .head{margin:0 0 12px}.rdh h2{margin:0;font-size:24px}.rdh .lead{margin:2px 0 0;color:var(--mut)}.rdh h3{margin:0}.rdh p{margin:0}"+
 ".rdh .mute{color:var(--mut)}.rdh .sm{font-size:14px}.rdh .nw{white-space:nowrap}.rdh .neg{color:var(--bad)}"+
 ".rdh .r{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}"+
 ".rdh .lnk{min-height:40px;padding:0 6px;border:0;background:none;color:var(--brt);font-weight:600}.rdh .lnk:hover{text-decoration:underline}"+
 ".rdh .badge{display:inline-block;font-size:14px;padding:2px 12px;border-radius:20px;background:var(--soft);font-weight:600}.rdh .badge:empty{display:none}.rdh .badge.ok{color:var(--ok)}.rdh .badge.bad{color:var(--bad)}"+
 ".rdh .rcard,.rdh .mfil{padding:0;overflow:hidden}"+
 ".rdh .rtabs{display:flex;gap:6px;padding:12px 14px 0;border-bottom:1px solid var(--line);overflow-x:auto;overflow-y:hidden;scrollbar-width:thin}"+
 ".rdh .rtab{flex:none;min-height:46px;padding:8px 14px;border-radius:12px 12px 0 0;border:1px solid var(--line);border-bottom:0;background:#050c24;color:#c9d6f5;font-size:15px;font-weight:600;white-space:nowrap}"+
 ".rdh .rtab:hover{color:#fff;border-color:#ffd23f}.rdh .rtab.on{background:linear-gradient(135deg,#ffe259,#ffc300);border-color:#ffc300;color:#0d1b44}"+
 ".rdh .rtab small{display:inline-block;min-width:22px;margin-right:8px;padding:0 6px;border-radius:5px;background:#16306a;color:#c9d6f5;font-size:13px;text-align:center}.rdh .rtab.on small{background:#0d1b4426;color:#0d1b44}"+
 ".rdh .rtool{display:flex;flex-wrap:wrap;gap:12px;align-items:end;padding:14px 18px;border-bottom:1px solid var(--line)}.rdh .mfil .rtool:last-child{border-bottom:0}"+
 ".rdh .rtool>label{flex:0 1 210px}.rdh .rtool>label.wide{flex:0 1 330px}.rdh .rtool>label.grow{flex:1 1 280px}"+
 ".rdh .rtool label,.rdh #jf label{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;color:#c9d6f5}"+
 ".rdh .rres{padding:14px 18px;border-bottom:1px solid var(--line);background:var(--soft)}.rdh .rrh{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}"+
 ".rdh .reph{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;padding:16px 18px 10px}.rdh .reph p{margin:2px 0 0}.rdh .rhr{display:flex;align-items:center;gap:8px;flex-wrap:wrap}"+
 ".rdh .rbody{padding:0 18px 18px}.rdh .rnote{color:var(--mut);font-size:13.5px;margin:10px 0 0}"+
 ".rdh .sheet{border-collapse:collapse;width:100%;min-width:760px;font-size:15px}"+
 ".rdh .sheet th,.rdh .sheet td{border:1px solid var(--line);padding:7px 10px;vertical-align:top;text-align:left}.rdh .sheet th.r,.rdh .sheet td.r{text-align:right}"+
 ".rdh .sheet thead th{background:#0b1a40;color:#c9d6f5;font-size:14px;white-space:nowrap}"+
 ".rdh .sheet .rn{width:44px;text-align:center;font-size:13px}"+
 ".rdh .sheet small{display:block;color:var(--mut);font-size:13px;font-weight:400}.rdh .sheet .acode{color:var(--mut);font-size:13.5px;margin-right:6px}"+
 ".rdh .sheet .eff{font-size:13px;margin-left:4px;font-weight:700}.rdh .sheet .crl{padding-left:1.4em}.rdh .sheet td.p49a{white-space:nowrap}"+
 "html body:not(#_dk) .rdh table.sheet tbody tr td.plus{color:var(--ok)!important}html body:not(#_dk) .rdh table.sheet tbody tr td.minus{color:var(--bad)!important}"+
 "html body:not(#_dk) .rdh table.sheet tbody tr.open td{background-color:#3a3014!important;font-weight:600}"+
 "html body:not(#_dk) .rdh table.sheet tbody tr.hi td{background-color:#4a3b1a!important}"+
 "html body:not(#_dk) .rdh table.sheet tbody tr.idle td,html body:not(#_dk) .rdh table.sheet td.rn{color:var(--mut)!important}"+
 "html body:not(#_dk) .rdh table.sheet tbody tr.sub td,html body:not(#_dk) .rdh table.sheet tbody tr.grp td{background-color:#1a3570!important;font-weight:700}"+
 ".rdh .sheet tr.cont td.acc{padding-left:26px}.rdh .sheet td.msg{text-align:center;padding:22px 10px}"+
 ".rdh .sheet .hl{background:#ffd23f26;font-weight:600;border-radius:5px;padding:0 4px;margin:0 -4px}"+
 ".rdh .sort{all:unset;cursor:pointer;white-space:nowrap}.rdh .sort:hover,.rdh th[aria-sort] .sort{color:#ffd23f}.rdh .sort:focus-visible,.rdh .doclnk:focus-visible{outline:2px solid #ffd23f;outline-offset:2px;border-radius:4px}"+
 ".rdh th[aria-sort=ascending] .sort::after{content:\" ▲\";font-size:10px}.rdh th[aria-sort=descending] .sort::after{content:\" ▼\";font-size:10px}"+
 ".rdh .doclnk{all:unset;cursor:pointer;font-weight:700;color:#ffd23f;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}"+
 ".rdh .mhd{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.rdh #msub{margin:0 0 10px}"+
 ".rdh .bs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:\"lc rc\" \"lt rt\";border:1px solid var(--line);border-radius:12px;overflow:hidden}"+
 ".rdh .bs-col{padding:14px 16px;display:flex;flex-direction:column;gap:16px}.rdh .bs-col.lc{grid-area:lc;border-right:1px solid var(--line)}.rdh .bs-col.rcol{grid-area:rc}"+
 ".rdh .bs-side{font-size:14px;color:var(--mut);font-weight:600}"+
 ".rdh .bs-tot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 16px;border-top:2px solid var(--ink);background:var(--soft);font-weight:600}.rdh .bs-tot b{font-size:19px;font-variant-numeric:tabular-nums;white-space:nowrap}.rdh .bs-tot.lt{grid-area:lt;border-right:1px solid var(--line)}.rdh .bs-tot.rt{grid-area:rt}"+
 ".rdh .g1{--gc:var(--g1)}.rdh .g2{--gc:var(--g2)}.rdh .g3{--gc:var(--g3)}.rdh .g4{--gc:var(--g4)}.rdh .g5{--gc:var(--g5)}"+
 ".rdh .grp-h{display:flex;align-items:center;gap:10px;font-weight:700;margin-bottom:6px;padding:6px 10px;border-radius:8px;color:var(--gc);background:var(--soft)}.rdh .grp-h .tag{background:var(--gc);color:#0d1b44;font-size:12px;padding:1px 8px;border-radius:5px}"+
 ".rdh .bs-t td{padding:5px 8px}.rdh .bs-t td.code{width:62px}"+
 "html body:not(#_dk) .rdh table.bs-t tr.zero td,html body:not(#_dk) .rdh table.bs-t td.code{color:var(--mut)!important}"+
 "html body:not(#_dk) .rdh table.bs-t tr.sub td{color:var(--gc)!important;font-weight:700;border-top:1px solid var(--gc)}"+
 ".rdh .edit-note,.rdh .jb{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}.rdh .jb{margin:12px 0 0}"+
 ".rdh .jg{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px}.rdh .jg label{flex:1 1 190px}.rdh .jg .grow{flex:3 1 280px}"+
 ".rdh .jr{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) 46px;gap:8px;align-items:end;padding:6px 0}"+
 "@media(max-width:700px){.rdh .bs{grid-template-columns:minmax(0,1fr);grid-template-areas:\"lc\" \"lt\" \"rc\" \"rt\"}.rdh .bs-col.lc,.rdh .bs-tot.lt{border-right:0}.rdh .rtool>label,.rdh .rtool>label.wide{flex:1 1 100%}.rdh .rtool,.rdh .reph{padding-inline:14px}.rdh .rbody{padding:0 14px 14px}.rdh .jr{grid-template-columns:1fr 1fr 46px;border-bottom:1px solid var(--line);padding:10px 0}.rdh .jr label:nth-child(1),.rdh .jr label:nth-child(2){grid-column:1/-1}}"+
 ".rdh #mlist td.sm:nth-child(6){min-width:265px}.rdh #mlist td.p49a{width:1%}"+
 ".rdh #mlist .sheet th,.rdh #mlist .sheet td{padding-inline:7px}.rdh #mlist .mini{margin:0;padding:0 8px}";(document.head||document.documentElement).appendChild(s)}
}
var A='/* ---------- actions ---------- */';
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 {a:A,r:'('+P49.toString()+')(()=>S);\n\n'+A},
 {a:"const pg2=$('#pgrid');if(pg2&&pgs)pg2.scrollTop=pgs;",r:"window.__p49&&window.__p49();const pg2=$('#pgrid');if(pg2&&pgs)pg2.scrollTop=pgs;"},
 {a:"['rep','รายงานบัญชี'],['imp','นำเข้ารายการบัญชี']",r:"['rep','รายงานบัญชี'],['five','รายงานบัญชี 5 แบบ'],['mov','รายการเคลื่อนไหว (ค้นหา/แก้ไข)'],['imp','นำเข้ารายการบัญชี']"},
 {a:"['rgl','รายงานบัญชี'],['rcom',",r:"['rgl','รายงานบัญชี'],['five','รายงานบัญชี 5 แบบ'],['rcom',"},
 {a:"top:['rbuy','rsell','rgl','rcom','find']",r:"top:['rbuy','rsell','rgl','five','rcom','find']"},
 {a:"const APP_VER='2026-12-19';const APP_TM='22:30'",r:"const APP_VER='2026-12-22';const APP_TM='23:30'"}]);
})();
