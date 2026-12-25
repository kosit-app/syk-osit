/* patch56: เมนู 4 รายงานบัญชี จัดแท็บใหม่: รายงานซื้อ, รายงานขาย, บัญชีแยกประเภท, รายงานเจ้าหนี้, รายงานลูกหนี้
   - ปุ่มรายงานซื้อ/รายงานขาย แถวบนของเมนู 4 ย้ายมาเป็นแท็บ 1, 2 (ลิงก์เก่า #rpt-rbuy #rpt-rsell #buy-rep #sell-rep เปิดแท็บให้ตรง)
   - เอาแท็บงบกำไรขาดทุน งบแสดงฐานะการเงิน สมุดรายวัน ออก ดูแทนได้ที่ รายงานบัญชี 5 แบบ และ บัญชีทั่วไป → รายการเคลื่อนไหว */
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 /* เมนูและเส้นทาง */
 {a:"['rbuy','รายงานซื้อ'],['rsell','รายงานขาย'],['rgl','รายงานบัญชี']",r:"['rgl','รายงานบัญชี']"},
 {a:"top:['rbuy','rsell','rgl','five','rcom','find']",r:"top:['rgl','five','rcom','find']"},
 {a:"'rpt.rbuy':'buy.rep','rpt.rsell':'sell.rep','rpt.rgl':'gl.rep'};const GOR={'buy.rep':'rbuy','sell.rep':'rsell',",r:"'rpt.rgl':'gl.rep'};const GLT={'buy.rep':'buy','rpt.rbuy':'buy','sell.rep':'sale','rpt.rsell':'sale'};const GOR={"},
 {a:"if(GOR[m+'.'+s]){",r:"if(GLT[m+'.'+s]){fl('gl.rep').tab=GLT[m+'.'+s];m='rpt';s='rgl'}if(GOR[m+'.'+s]){"},
 {a:"'buy.rep':['rpt','rbuy'],'sell.rep':['rpt','rsell'],",r:"...Object.fromEntries(Object.entries(GLT).map(([k,t])=>[k,['rpt','rgl',()=>{fl('gl.rep').tab=t}]])),"},
 /* หน้ารายงานบัญชี */
 {a:"const tab=f.tab||'pl';const tabs=[['pl','งบกำไรขาดทุน'],['bs','งบแสดงฐานะการเงิน'],['led','บัญชีแยกประเภท'],['jr','สมุดรายวัน'],['cred',",r:"const VT={buy:'buy.rep',sale:'sell.rep',cred:'cred.rep',debt:'debt.rep'};const tabs=[['buy','รายงานซื้อ'],['sale','รายงานขาย'],['led','บัญชีแยกประเภท'],['cred',"},
 {a:"['debt','รายงานลูกหนี้']];\n const A=[...S.accounts].sort((a,b)=>a.code.localeCompare(b.code));let body='';",r:"['debt','รายงานลูกหนี้']];const tab=tabs.some(x=>x[0]===f.tab)?f.tab:'buy';let body='';"},
 {a:"if(tab==='pl'){const sec=",b:"if(tab==='led'){const ac=",r:""},
 {a:"\n else{const ls=C.L.filter(l=>l.d&&inRange(l.d,f))",b:"\n return `<div class=\"chips\" style=\"padding:0 0 12px\">${tabs.map(",r:""},
 {a:"${tab==='cred'||tab==='debt'?V[tab+'.rep']():rangeBar('gl.rep')",r:"${VT[tab]?V[VT[tab]]():rangeBar('gl.rep')"},
 /* ข้อความอ้างอิงในหน้าอื่น */
 {a:"ดูได้ใน รายงานบัญชี → สมุดรายวัน",r:"ดูได้ใน บัญชีทั่วไป → รายการเคลื่อนไหว"},
 {a:"['gl.rep','งบการเงิน','กำไรขาดทุน งบดุล บัญชีแยกประเภท']",r:"['rpt.five','งบการเงิน','กำไรขาดทุน งบดุล บัญชีแยกประเภท']"},
 {a:"คือรายงานหลัก (ซื้อ ขาย บัญชี ค่าคอม)",r:"คือรายงานหลัก (บัญชี บัญชี 5 แบบ ค่าคอม) โดยรายงานซื้อและรายงานขายอยู่ในแท็บของรายงานบัญชี"},
 {a:"<b>งบกำไรขาดทุน</b> รายได้ หักค่าใช้จ่าย เหลือกำไรสุทธิ · <b>งบแสดงฐานะการเงิน</b> สินทรัพย์ หนี้สิน และทุน ณ วันสิ้นงวด · <b>บัญชีแยกประเภท</b>",r:"<b>รายงานซื้อ</b> และ <b>รายงานขาย</b> ตามที่อธิบายด้านบน · <b>บัญชีแยกประเภท</b>"},
 {a:"<b>สมุดรายวัน</b> ทุกรายการเรียงตามวันที่ · <b>รายงานเจ้าหนี้</b>",r:"<b>รายงานเจ้าหนี้</b>"},
 {a:"จะเห็นรายได้ ค่าใช้จ่าย และกำไรสุทธิ','rpt.five'",r:"จะเห็นรายได้ ค่าใช้จ่าย และกำไรสุทธิ · แท็บ <b>5 สถานะงบดุล</b> แสดงสินทรัพย์ หนี้สิน และทุน','rpt.five'"},
 {a:"const APP_VER='2026-12-25';const APP_TM='11:43'",r:"const APP_VER='2026-12-25';const APP_TM='17:14'"}]);
