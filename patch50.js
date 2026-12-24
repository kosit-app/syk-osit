/* patch50: เมนู 3 บัญชีทั่วไป ยุบปุ่มนำเข้า 7-10 เป็นปุ่มเดียว "นำเข้าข้อมูล" กดแล้วแสดงรายการให้เลือก
   - กำหนดกลุ่มที่ยุบด้วย fold:{t:ชื่อปุ่ม,k:[รหัสเมนูย่อย]} ใน MENUS
   - รายการอยู่ใน <body> (position:fixed) เพราะแถวปุ่มเลื่อนแนวนอนได้ ถ้าใส่ไว้ในแถวจะถูกตัดขอบ */
(function(){
function P50(cur){
 const btn=()=>document.querySelector('#top [data-fold]'),box=()=>document.getElementById('foldBox');
 const close=focus=>{const m=box();if(!m)return;m.remove();const b=btn();if(b){b.setAttribute('aria-expanded','false');if(focus)b.focus()}};
 const place=()=>{const m=box(),b=btn();if(!m)return;if(!b){close();return}
  const r=b.getBoundingClientRect(),w=document.documentElement.clientWidth;
  m.style.minWidth=Math.min(r.width,w-16)+'px';m.style.top=r.bottom+6+'px';
  m.style.left=Math.max(8,Math.min(r.left,w-m.offsetWidth-8))+'px';b.setAttribute('aria-expanded','true')};
 const open=b=>{
  const {M,s}=cur(),n=b.dataset.fold,m=document.createElement('div');
  m.id='foldBox';m.setAttribute('role','menu');m.setAttribute('aria-label',M.fold.t);
  m.innerHTML=subsOf(M).filter(x=>M.fold.k.includes(x[0])).map(([k,t],i)=>`<button type="button" role="menuitem" class="${k===s?'on':''}"${k===s?' aria-current="page"':''} data-act="sub" data-arg="${k}">${n}.${i+1} ${t}</button>`).join('');
  document.body.appendChild(m);place()};
 document.addEventListener('click',e=>{const b=e.target.closest('#top [data-fold]'),was=!!box(),pick=e.target.closest('#foldBox [data-act]');close();if(b&&!was)open(b);
  /* เลือกรายการแล้วแถวปุ่มถูกวาดใหม่ เลื่อนให้เห็นปุ่มที่เลือกอยู่ (จอมือถือ) */
  if(pick)setTimeout(()=>{const c=btn();if(c)c.parentElement.scrollLeft=c.offsetLeft},0)});
 document.addEventListener('keydown',e=>{const m=box();if(!m)return;
  if(e.key==='Escape'||e.key==='Tab'){close(true);return}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  e.preventDefault();const a=[...m.children],i=a.indexOf(document.activeElement),d=e.key==='ArrowDown'?1:-1;
  a[i<0?(d>0?0:a.length-1):(i+d+a.length)%a.length].focus()});
 window.addEventListener('resize',place);
 document.addEventListener('scroll',place,true);
 const st=document.createElement('style');st.id='p50css';
 st.textContent='#foldBox{position:fixed;z-index:60;display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:16px;background:#0f2252;border:1.5px solid #34579f;box-shadow:0 14px 34px rgba(0,0,0,.5);max-width:calc(100vw - 16px)}'+
  '#foldBox button{min-height:44px;padding:0 16px;border:0;border-radius:10px;background:transparent;color:#e9f0ff;font:inherit;font-size:15px;font-weight:600;text-align:left;cursor:pointer}'+
  '#foldBox button:hover,#foldBox button:focus-visible{background:#1b3878;color:#fff}#foldBox button:focus-visible{outline:2px solid #ffd23f}'+
  '#foldBox button.on{background:#ffd23f;color:#0d1b44}'+
  '#top .chip .car{display:inline-block;margin-left:7px;font-size:11px;transition:transform .15s}#top .chip[aria-expanded=true] .car{transform:rotate(180deg)}';
 document.head.appendChild(st);
}
var A='/* ---------- actions ---------- */';
var B="<button class=\"chip${k===R.s?' on':''}\" data-act=\"sub\" data-arg=\"${k}\">${(M.nums&&M.nums[k])||i+1}. ${t}</button>";
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 {a:A,r:'('+P50.toString()+')(()=>({M:MENUS.find(m=>m.k===R.m),s:R.s}));\n\n'+A},
 {a:"['impF','นำเข้าบรรจุขวด']]}",r:"['impF','นำเข้าบรรจุขวด']],fold:{t:'นำเข้าข้อมูล',k:['imp','impS','impR','impF']}}"},
 {a:B,r:"${M.fold&&M.fold.k.includes(k)?(i&&M.fold.k.includes(SV[i-1][0])?'':`<button type=\"button\" class=\"chip${M.fold.k.includes(R.s)?' on':''}\" data-fold=\"${i+1}\" aria-haspopup=\"menu\" aria-expanded=\"false\">${i+1}. ${M.fold.t}<span class=\"car\" aria-hidden=\"true\">▼</span></button>`):`"+B+"`}"},
 {a:"const APP_VER='2026-12-22';const APP_TM='23:30'",r:"const APP_VER='2026-12-24';const APP_TM='15:45'"}]);
})();
