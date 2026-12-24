/* patch51: เมนู 4 รายงานขาย และรายงานซื้อ
   - ตารางในสองหน้านี้กดหัวคอลัมน์เพื่อเรียงได้ทุกคอลัมน์ (ใช้ sortEnh/applySort ของแอป)
   - ตารางรายวัน เริ่มต้นเรียงวันเก่าไปใหม่ และกดวันที่เปิดหน้าต่างรายการของวันนั้น (ACT.dayPop, arg = sale|วันที่ หรือ buy|วันที่)
   - applySort เรียงช่องวันที่ วว/ดด/ปปปป ตามวันจริง (เดิมเรียงตามตัวอักษร) มีผลกับทุกตารางที่เรียงได้ */
(function(){
var DAY=`
const srRows=f=>txIn(['sale'],f).filter(t=>!f.buyer||(f.buyer==='-'?!t.party:t.party===f.buyer));
const DAYK={sale:{n:'ขาย',rows:()=>srRows(fl('sell.rep')),list:'debtors',who:'ผู้ซื้อ',p:'price',pl:'ราคา/หน่วย'},buy:{n:'ซื้อ',rows:()=>txIn(['buy'],fl('buy.rep')),list:'creditors',who:'ผู้ขาย',p:'cost',pl:'ทุน/หน่วย'}};
function dayPop(a){const [k,d]=a.split('|'),K=DAYK[k],ts=K.rows().filter(t=>t.date===d).reverse();if(!ts.length)return toast('ไม่พบรายการของวันนี้','bad');
 const by=k==='sale'?fl('sell.rep').buyer:'';
 modal('รายการ'+K.n+'วันที่ '+fd(d),\`<p class="hint">\${ts.length} บิล · ยอด\${K.n}รวม <b>\${fm(ts.reduce((s,t)=>s+num(t.total),0))}</b> บาท\${by?' · ผู้ซื้อ: '+esc(by==='-'?'ไม่ระบุผู้ซื้อ':pn('debtors',by)):''}</p>\`+ts.map(t=>{const ls=t.lines||[],amt=l=>num(l.qty)*num(l[K.p]),df=num(t.total)-ls.reduce((s,l)=>s+amt(l),0);
  return \`<section class="dpb"><div class="dph"><button type="button" class="bno" data-act="dayBill" data-arg="\${esc(t.id)}" title="เปิดบิล">\${esc(t.no||'ไม่มีเลขที่')}</button><span>\${esc((t.party&&pn(K.list,t.party))||'ไม่ระบุ'+K.who)} · \${PAY[t.pay]||''}</span></div>\`+
   table(['สินค้า','จำนวน|n',K.pl+'|n','เป็นเงิน|n'],[...ls.map(l=>[esc(pname(l.pid)),fq(l.qty)+' '+esc(prod(l.pid)?.unit||''),fm(l[K.p]),fm(amt(l))]),...(Math.abs(df)>0.004?[[df<0?'ส่วนลด':'ปรับยอด','','',fm(df)]]:[])],['รวม','','',fm(t.total)])+(t.note?\`<p class="hint">\${esc(t.note)}</p>\`:'')+'</section>'}).join(''),[{t:'ปิด',a:'close',c:'pri'}]);$('#modal .md').scrollTop=0}
/* เปิดบิลจากหน้าต่างรายวัน มีปุ่มกลับไปรายการของวันเดิม */
function dayBill(id){const t=T.find(x=>x.id===id);if(!t)return;viewTx(t);$('#modal .md').scrollTop=0;$('#mfoot').insertAdjacentHTML('afterbegin',\`<button class="btn" data-act="dayPop" data-arg="\${t.type}|\${t.date}">‹ กลับรายการวันที่ \${fd(t.date)}</button>\`)}
const dayHint=n=>\`<p class="hint">กดวันที่เพื่อดูว่า\${n}อะไรบ้าง · กดหัวคอลัมน์เพื่อเรียงลำดับ</p>\`;
`;
var CSS='.dpb{margin:0 0 18px}.dph{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-bottom:8px}';
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 /* ตารางรายวัน (ใช้ร่วมกันสองรายงาน) k = sale | buy */
 {a:"function dayTable(rows,val,lab,extra){",r:DAY+"function dayTable(k,rows,val,lab,extra){const sk='day.'+k;FL['sort:'+sk]??={i:0,dir:1};"},
 {a:"return [fd(d),o.n,fm(o.cash)",r:"return [`<button type=\"button\" class=\"bno\" data-act=\"dayPop\" data-arg=\"${k}|${d}\" title=\"ดูรายการของวันนี้\">${fd(d)}</button>`,o.n,fm(o.cash)"},
 {a:"const ks=Object.keys(D).sort().reverse();const sum=k=>ks.reduce((s,d)=>s+D[d][k],0);",r:"const ks=Object.keys(D).sort();const sum=k=>ks.reduce((s,d)=>s+D[d][k],0);"},
 {a:"fm(sum('tot')),...(extra?[fm(sum('x'))]:[])])}",r:"fm(sum('tot')),...(extra?[fm(sum('x'))]:[])],ks.length?{sort:sk}:null)}"},
 /* รายงานขาย */
 {a:"const rows=txIn(['sale'],f).filter(t=>!f.buyer||(f.buyer==='-'?!t.party:t.party===f.buyer));const A={};",r:"const rows=srRows(f);const A={};"},
 {a:"<h3>ยอดขายรายวัน</h3>${dayTable(rows,",r:"<h3>ยอดขายรายวัน</h3>${dayHint('ขาย')}${dayTable('sale',rows,"},
 {a:"<span class=\"pill bad\">${x.days} วัน</span>`:'<span class=\"pill bad\">ยังไม่เคยขาย</span>']))}",r:"<span class=\"pill bad\">${x.days} วัน</span>`:'<span class=\"pill bad\">ยังไม่เคยขาย</span>']),null,slow.length?{sort:'sell.rep.slow'}:null)}"},
 {a:"['','รวม','',fm(tv),fm(tc),fm(tv-tc)])}</div>\n <div class=\"row2\"><div class=\"card\"><h3>ยอดขายแยกตามหมวด",r:"['','รวม','',fm(tv),fm(tc),fm(tv-tc)],top.length?{sort:'sell.rep.top'}:null)}</div>\n <div class=\"row2\"><div class=\"card\"><h3>ยอดขายแยกตามหมวด"},
 /* รายงานซื้อ */
 {a:"<h3>ซื้อรายวัน</h3>${dayTable(rows,",r:"<h3>ซื้อรายวัน</h3>${dayHint('ซื้อ')}${dayTable('buy',rows,"},
 {a:"fm(o.v/(o.q||1)),fm(o.v)]),['รวม','','',fm(tot)])}",r:"fm(o.v/(o.q||1)),fm(o.v)]),['รวม','','',fm(tot)],pm.length?{sort:'buy.rep.prod'}:null)}"},
 /* ส่วนกลาง */
 {a:"const v=c.dataset.v??c.textContent.trim();if(!isN)return v;",r:"const v=c.dataset.v??c.textContent.trim();if(!isN)return v.replace(/^(\\d\\d)\\/(\\d\\d)\\/(\\d{4})/,'$3-$2-$1');"},
 {a:" txView:a=>{",r:" dayPop:a=>dayPop(a),dayBill:a=>dayBill(a),\n txView:a=>{"},
 {a:'/* ---------- actions ---------- */',r:"{const st=document.createElement('style');st.id='p51css';st.textContent="+JSON.stringify(CSS)+";document.head.appendChild(st)}\n/* ---------- actions ---------- */"},
 {a:"const APP_VER='2026-12-24';const APP_TM='15:45'",r:"const APP_VER='2026-12-24';const APP_TM='16:35'"}]);
})();
