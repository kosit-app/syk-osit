/* patch53: รายงานบัญชี 5 แบบ เพิ่มหมวด "6. งบกำไรขาดทุน" (บัญชีรายได้ + ค่าใช้จ่าย) สมุดบัญชีทั่วไปเลื่อนเป็นลำดับ 7
   - รหัสหมวดในโค้ด: 7 = งบกำไรขาดทุน, 6 = สมุดบัญชีทั่วไป (คงเดิม) เลขที่ผู้ใช้เห็นมาจากลำดับใน RP_ORD
   - ดรอปดาวน์นี้ใช้ร่วมกันในแท็บ 1, 3, 4: ยอดคงเหลือของหมวดนี้ = กำไร(ขาดทุน) คือ รายได้ − ค่าใช้จ่าย */
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 {a:"6:['สมุดบัญชีทั่วไป',()=>true]};",r:"6:['สมุดบัญชีทั่วไป',()=>true],7:['งบกำไรขาดทุน',a=>a.cat==='4'||a.cat==='5']};\nconst RP_ORD=[1,2,3,4,5,7,6];\n/* งบกำไรขาดทุนทั้งหมวด: ค่าใช้จ่ายเป็นตัวหัก */\nconst plSgn=(t,f,c)=>t===7&&!f?-side(c):1;"},
 {a:"${Object.entries(RP_BOOKS).map(([k,[n]])=>`<option value=\"${k}\">${k}. ${n}</option>`).join('')}",r:"${RP_ORD.map((k,i)=>`<option value=\"${k}\">${i+1}. ${RP_BOOKS[k][0]}</option>`).join('')}"},
 /* แท็บ 1 รายการบัญชี(+- =) */
 {a:"run=r2([...set].reduce((s,c)=>s+bal(before,c),0));open=run;",r:"run=r2([...set].reduce((s,c)=>s+bal(before,c)*plSgn(t,f,c),0));open=run;"},
 {a:"run=r2(run+((+l.dr||0)-(+l.cr||0))*side(l.acc));rows.push({e,l,bal:run,first,other})",r:"run=r2(run+((+l.dr||0)-(+l.cr||0))*side(l.acc)*plSgn(t,f,l.acc));rows.push({e,l,bal:run,first,other})"},
 {a:"const amt=(r,k)=>{const v=+r.l[k]||0;return v?`<td class=\"r ${eff(r.l.acc,k)>0?'plus':'minus'}\">${money(v)}<span class=\"eff\">${effSign(r.l.acc,k)}</span></td>`:'<td></td>'};\n if(rows.length){if(open!==null)",r:"const amt=(r,k)=>{const v=+r.l[k]||0,up=eff(r.l.acc,k)*plSgn(t,f,r.l.acc)>0;return v?`<td class=\"r ${up?'plus':'minus'}\">${money(v)}<span class=\"eff\">${up?'+':'−'}</span></td>`:'<td></td>'};\n if(rows.length){if(open!==null)"},
 {a:"${t===6&&!f?' · ยอดคงเหลือแยกตามหัวบัญชีของแต่ละบรรทัด':''}",r:"${t===6&&!f?' · ยอดคงเหลือแยกตามหัวบัญชีของแต่ละบรรทัด':t===7&&!f?' · ยอดคงเหลือ = กำไร(ขาดทุน)สะสม · + / − คือผลต่อกำไร':''}"},
 {a:"<td></td></tr>${carry}</tfoot></table>\n  <p class=\"rnote\">+ / − หลังตัวเลข",r:"<td></td></tr>${carry}</tfoot></table>\n  <p class=\"rnote\"${t===7&&!f?' hidden':''}>+ / − หลังตัวเลข"},
 /* แท็บ 3 สรุปยอด */
 {a:"let run=r2(codes.reduce((s,c)=>s+bal(before,c),0));const open=run;",r:"let run=r2(codes.reduce((s,c)=>s+bal(before,c)*plSgn(t,f,c),0));const open=run;"},
 {a:"${agg==='day'?' · แสดงเฉพาะวันที่มีรายการ':''}${swapNote(sw)}",r:"${agg==='day'?' · แสดงเฉพาะวันที่มีรายการ':''}${t===7&&!f?' · ยอดคงเหลือ = กำไร(ขาดทุน)สะสม':''}${swapNote(sw)}"},
 /* แท็บ 4 สรุปยอดรายบัญชี: แถวกำไร(ขาดทุน)สุทธิ */
 {a:"const oneSide=set.every(c=>isLeft(c)===isLeft(set[0]));",r:"const oneSide=set.every(c=>isLeft(c)===isLeft(set[0]));\n const net=r2(T.cr-T.dr),np=net<0?'ขาดทุนสุทธิ':'กำไรสุทธิ',pc=v=>`<td class=\"r\">${v<0?`<span class=\"neg\">${money(v)}</span>`:money(v)}</td>`,sumBal=b=>r2(set.reduce((s,c)=>s+bal(b,c)*plSgn(t,'',c),0));"},
 {a:"<span class=\"badge\">${set.length} หัวบัญชี · ${ids.size} เอกสาร</span>",r:"${t===7?`<span class=\"badge ${net<0?'bad':'ok'}\">${np} ${money(Math.abs(net))}</span>`:''}<span class=\"badge\">${set.length} หัวบัญชี · ${ids.size} เอกสาร</span>"},
 {a:"<td class=\"r\">${oneSide?money(T.bal):''}</td></tr></tfoot></table>\n  ${t===6",r:"<td class=\"r\">${oneSide?money(T.bal):''}</td></tr>${t===7?`<tr><td class=\"rn\"></td><td colspan=\"2\">${np} (รายได้ − ค่าใช้จ่าย)</td><td></td>${pc(sumBal(before))}<td></td>${pc(net)}${pc(sumBal(end))}</tr>`:''}</tfoot></table>\n  ${t===6"},
 {a:"${oneSide?'':' · หมวดนี้มีหัวบัญชีทั้งฝั่งซ้าย",r:"${oneSide?'':t===7?' · แถวกำไร(ขาดทุน)สุทธิ: ช่องเครดิต = กำไรเฉพาะช่วงที่เลือก (เครดิต − เดบิต) · ช่องยอดยกมาและยอดคงเหลือ = กำไรสะสมก่อนช่วงและถึงวันสุดท้ายของช่วง':' · หมวดนี้มีหัวบัญชีทั้งฝั่งซ้าย"},
 /* วิธีการใช้งาน */
 {a:"เลือกหมวด <b>6. สมุดบัญชีทั่วไป</b> จะเห็นทุกบัญชี",r:"เลือกหมวด <b>7. สมุดบัญชีทั่วไป</b> จะเห็นทุกบัญชี"},
 {a:"ใช้เช็กว่าบัญชีลงตัว','rpt.five'",r:"ใช้เช็กว่าบัญชีลงตัว · เลือกหมวด <b>6. งบกำไรขาดทุน</b> จะเห็นรายได้ ค่าใช้จ่าย และกำไรสุทธิ','rpt.five'"},
 {a:"const APP_VER='2026-12-25';const APP_TM='10:50'",r:"const APP_VER='2026-12-25';const APP_TM='11:26'"}]);
