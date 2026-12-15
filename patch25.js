/* patch25: เมนู 4 รายงานแบบตาราง - เว้นช่องระหว่างคอลัมน์ไม่ให้ตัวเลขทับกัน (มือถือ), เลื่อนซ้าย-ขวาได้ และตรึงคอลัมน์แรก (ชื่อหมวด/ชื่อรายการ) */
(function(){
  var R='html[data-mt="rpt"] #view ';
  var G='grid-template-columns:minmax(130px,1.3fr) repeat(4,minmax(110px,1fr))!important;';
  var css=
    R+'.scroll>table.t tr>:first-child{position:sticky;left:0;z-index:1}'+
    R+'.scroll>table.t thead tr>:first-child{z-index:2}'+
    R+'.scroll>table.t.p25two tr>:nth-child(2){position:sticky;left:var(--p25l,40px);z-index:1;box-shadow:6px 0 8px -6px rgba(0,0,0,.5)}'+
    R+'.scroll>table.t.p25two thead tr>:nth-child(2){z-index:2}'+
    R+'.scroll>table.t tr:hover>:first-child,'+R+'.scroll>table.t.p25two tr:hover>:nth-child(2){background-color:var(--card,#0f2252)}'+
    R+'table.t th.n,'+R+'table.t td.n{padding-left:16px}'+
    '.p25sc{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:4px}'+
    '.p25sc>.cathead,.p25sc>details.cat>summary,.p25sc>.p25tot{'+G+'min-width:600px;box-sizing:border-box;font-size:inherit}'+
    '.p25sc>details.cat,.p25sc>.p25tot{min-width:600px;box-sizing:border-box}'+
    '.p25sc>.cathead>:first-child,.p25sc>details.cat>summary>:first-child,.p25sc>.p25tot>:first-child{grid-column:auto!important;position:sticky;left:0;z-index:1;white-space:normal;padding-right:8px;margin-left:-14px;padding-left:14px;box-shadow:6px 0 8px -6px rgba(0,0,0,.5)}'+
    '.p25sc>details.cat>summary>:first-child,.p25sc>.p25tot>:first-child{background:var(--card,#0f2252)}'+
    '.p25sc>.cathead>:first-child{background:var(--bg,#071433)}'+
    '.p25sc>details.cat>div{transform:translateX(var(--p25x,0px));width:var(--p25w,100%);max-width:var(--p25w,100%);box-sizing:border-box}';
  function addCss(){ if(document.getElementById('p25css')) return; var s=document.createElement('style'); s.id='p25css'; s.textContent=css; (document.head||document.documentElement).appendChild(s); }
  function wrap(){
    addCss();
    if(document.documentElement.dataset.mt!=='rpt') return;
    var hs=document.querySelectorAll('#view .cathead');
    for(var i=0;i<hs.length;i++){
      var h=hs[i]; if(h.parentElement.classList.contains('p25sc')) continue;
      var w=document.createElement('div'); w.className='p25sc'; h.parentElement.insertBefore(w,h);
      w.addEventListener('scroll',function(){ this.style.setProperty('--p25x',this.scrollLeft+'px'); },{passive:true});
      var items=[h], s=h.nextElementSibling;
      while(s && s.matches('details.cat')){ items.push(s); s=s.nextElementSibling; }
      if(s && s.matches('div.card') && /grid/.test(s.getAttribute('style')||'') && s.children.length===5){ s.classList.add('p25tot'); items.push(s); }
      for(var j=0;j<items.length;j++) w.appendChild(items[j]);
    }
    var ts=document.querySelectorAll('#view .scroll>table.t');
    for(var m=0;m<ts.length;m++){ var t=ts[m], h0=t.rows[0]&&t.rows[0].cells[0]; if(!h0||!t.rows[0].cells[1]) continue;
      if(/^(#|ลำดับ|ที่)$/.test(h0.textContent.trim())){ if(!t.classList.contains('p25two')) t.classList.add('p25two'); var lv=h0.getBoundingClientRect().width+'px'; if(t.style.getPropertyValue('--p25l')!==lv) t.style.setProperty('--p25l',lv); } }
    var ws=document.querySelectorAll('.p25sc');
    for(var k=0;k<ws.length;k++){ var v=(ws[k].clientWidth-4)+'px'; if(ws[k].style.getPropertyValue('--p25w')!==v) ws[k].style.setProperty('--p25w',v); }
  }
  var q=false;
  function sched(){ if(q) return; q=true; setTimeout(function(){ q=false; try{ wrap(); }catch(e){} },30); }
  function boot(){ addCss(); var v=document.getElementById('view'); if(v && !v.__p25){ v.__p25=1; new MutationObserver(sched).observe(v,{childList:true,subtree:true}); } sched(); }
  setInterval(boot,500); window.addEventListener('resize',sched);
})();
