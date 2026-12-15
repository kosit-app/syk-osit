/* patch20: KPI cards on dashboard - icon+label on one row, big centered number, satang 50% underlined */
(function(){
  var css='.kpis .kpi{grid-template-columns:auto 1fr!important;align-items:center}'+
    '.kpis .kpi .ki{grid-row:auto!important}'+
    '.kpis .kpi>span{align-self:center;line-height:1.3}'+
    '.kpis .kpi>b{grid-column:1/-1!important;justify-self:stretch;text-align:center!important;font-size:var(--kfs,clamp(28px,3vw,38px))!important;overflow:hidden;line-height:1.15!important;margin:8px 0 2px!important;white-space:nowrap}'+
    '.kpis .kpi>b u.kst{font-size:.5em!important;text-decoration:underline!important;text-decoration-thickness:2px;text-underline-offset:3px;margin-left:1px;font-weight:inherit}';
  function addCss(){ if(document.getElementById('p20css')) return; var s=document.createElement('style'); s.id='p20css'; s.textContent=css; (document.head||document.documentElement).appendChild(s); }
  function fmt(){
    addCss();
    var bs=document.querySelectorAll('.kpis .kpi>b');
    for(var i=0;i<bs.length;i++){
      var b=bs[i];
      if(b.querySelector('u.kst')) continue;
      var t=b.textContent, m=t.match(/^([\s\S]*)\.(\d{2})\s*$/);
      if(!m) continue;
      b.textContent=m[1]+'.';
      var u=document.createElement('u'); u.className='kst'; u.textContent=m[2]; b.appendChild(u);
    }
    fit();
  }
  function fit(){
    var bs=document.querySelectorAll('.kpis .kpi>b');
    for(var i=0;i<bs.length;i++){
      var b=bs[i]; b.style.removeProperty('--kfs');
      if(!b.clientWidth) continue;
      var fs=parseFloat(getComputedStyle(b).fontSize)||30, n=0;
      while(b.scrollWidth>b.clientWidth+1 && fs>14 && n<40){ fs-=1; n++; b.style.setProperty('--kfs',fs+'px'); }
    }
  }
  var q=false;
  function sched(){ if(q) return; q=true; setTimeout(function(){ q=false; try{fmt();}catch(e){} },30); }
  var lastObs=null;
  function attach(){ var r=document.documentElement; if(r&&r!==lastObs){ lastObs=r; try{ new MutationObserver(sched).observe(r,{childList:true,subtree:true,characterData:true}); }catch(e){} } }
  function tick(){ try{ attach(); fmt(); }catch(e){} }
  window.addEventListener('resize',sched);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(sched);
  setInterval(tick,400);
  tick();
})();
