/* patch52: เมนู 4 รายงานบัญชี 5 แบบ แท็บ 4 สรุปยอดรายบัญชี ใช้ช่องแบบงบทดลอง แล้วเอาแท็บงบทดลองออกจากรายงานบัญชี
   - เพิ่มช่อง Type (Dr/Cr ตามด้านปกติของบัญชี) และ ยอดยกมา (ยอดก่อนวันแรกของช่วง ตามด้าน Type)
   - รายงานบัญชี เปิดมาที่งบกำไรขาดทุน (หน้าเดียวกันทั้งปุ่มในเมนู 3 และเมนู 4) */
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 /* สรุปยอดรายบัญชี */
 {a:"const end=balances('',to),D={},C={},ids=new Set();",r:"const before=balances('',addDays(from,-1)),end=balances('',to),D={},C={},ids=new Set();"},
 {a:"const z=v=>Math.abs(v)<.005?'–':money(v),amt=(c,k,v)=>",r:"const z=v=>Math.abs(v)<.005?'–':v<0?`<span class=\"neg\">${money(v)}</span>`:money(v),amt=(c,k,v)=>"},
 {a:"multiCat=cats.length>1,T={dr:0,cr:0,bal:0};let n=0,body='';",r:"multiCat=cats.length>1,T={open:0,dr:0,cr:0,bal:0};let n=0,body='',diff=0;"},
 {a:"for(const g of cats){const S={dr:0,cr:0,bal:0};",r:"for(const g of cats){const S={open:0,dr:0,cr:0,bal:0};"},
 {a:"<td colspan=\"5\">${g}xxx · ${esc(CATS[g][0])}</td>",r:"<td colspan=\"7\">${g}xxx · ${esc(CATS[g][0])}</td>"},
 {a:"b=bal(end,c);S.dr=r2(S.dr+dr);",r:"o=bal(before,c),b=bal(end,c);diff=r2(diff+b*side(c));S.open=r2(S.open+o);S.dr=r2(S.dr+dr);"},
 {a:"<td>${esc(a.name)}</td>${amt(c,'dr',dr)}",r:"<td>${esc(a.name)}</td><td>${isLeft(c)?'Dr':'Cr'}</td><td class=\"r\">${z(o)}</td>${amt(c,'dr',dr)}"},
 {a:"<td colspan=\"2\">รวม ${esc(CATS[g][0])}</td><td class=\"r\">${z(S.dr)}</td>",r:"<td colspan=\"2\">รวม ${esc(CATS[g][0])}</td><td>${CATS[g][1]>0?'Dr':'Cr'}</td><td class=\"r\">${z(S.open)}</td><td class=\"r\">${z(S.dr)}</td>"},
 {a:"T.dr=r2(T.dr+S.dr);",r:"T.open=r2(T.open+S.open);T.dr=r2(T.dr+S.dr);"},
 {a:"<th>ชื่อบัญชี</th><th class=\"r\">รวมยอด Dr</th><th class=\"r\">รวมยอด Cr</th><th class=\"r\">คงเหลือ ณ ${thd(to)}</th>",r:"<th>ชื่อบัญชี</th><th>Type</th><th class=\"r\">ยอดยกมา</th><th class=\"r\">เดบิต</th><th class=\"r\">เครดิต</th><th class=\"r\">ยอดคงเหลือ</th>"},
 {a:"<td colspan=\"2\">รวมทั้งหมด</td><td class=\"r\">${money(T.dr)}</td>",r:"<td colspan=\"2\">รวมทั้งหมด</td><td></td><td class=\"r\">${oneSide?money(T.open):''}</td><td class=\"r\">${money(T.dr)}</td>"},
 {a:"${oneSide?money(T.bal):''}</td></tr></tfoot></table>\n  <p class=\"rnote\">+ / − หลังตัวเลข คือผลต่อยอดของหัวบัญชีนั้น:",r:"${oneSide?money(T.bal):''}</td></tr></tfoot></table>\n  ${t===6&&Math.abs(diff)>.01?'<p class=\"note\">ยอดคงเหลือเดบิตไม่เท่ากับเครดิต ตรวจรายการบันทึกบัญชีที่ Dr-Cr ไม่เท่ากัน</p>':''}\n  <p class=\"rnote\">Type = ด้านปกติของบัญชี (Dr = เดบิต, Cr = เครดิต) · ยอดยกมา = ยอดก่อน ${thd(from)} · ยอดติดลบ = ยอดอยู่ฝั่งตรงข้ามกับ Type · + / − หลังตัวเลข คือผลต่อยอดของหัวบัญชีนั้น:"},
 {a:"จึงไม่รวมยอดคงเหลือทุกหมวดเข้าด้วยกัน",r:"จึงไม่รวมยอดยกมาและยอดคงเหลือทุกหมวดเข้าด้วยกัน"},
 /* รายงานบัญชี: เอาแท็บงบทดลองออก */
 {a:"const tab=f.tab||'tb';const tabs=[['tb','งบทดลอง'],['pl','งบกำไรขาดทุน']",r:"const tab=f.tab||'pl';const tabs=[['pl','งบกำไรขาดทุน']"},
 {a:"if(tab==='tb'){",b:"if(tab==='pl'){",r:""},
 {a:"มีแท็บย่อยดังนี้ <b>งบทดลอง</b> ยอดเดบิต-เครดิตทุกบัญชี ใช้เช็กว่าบัญชีลงตัว · <b>งบกำไรขาดทุน</b>",r:"มีแท็บย่อยดังนี้ <b>งบกำไรขาดทุน</b>"},
 {a:"'rpt.rgl','เปิดรายงานบัญชี']",r:"'rpt.rgl','เปิดรายงานบัญชี'],['รายงานบัญชี 5 แบบ','แท็บ <b>4 สรุปยอดรายบัญชี</b> ใช้แทนงบทดลอง: เลือกหมวด <b>6. สมุดบัญชีทั่วไป</b> จะเห็นทุกบัญชี พร้อม Type (Dr/Cr) ยอดยกมา เดบิต เครดิต และยอดคงเหลือ ใช้เช็กว่าบัญชีลงตัว','rpt.five','เปิดรายงานบัญชี 5 แบบ']"},
 {a:"'งบทดลอง กำไรขาดทุน งบดุล'",r:"'กำไรขาดทุน งบดุล บัญชีแยกประเภท'"},
 {a:"const APP_VER='2026-12-24';const APP_TM='16:35'",r:"const APP_VER='2026-12-25';const APP_TM='10:50'"}]);
