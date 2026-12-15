/* patch21: month picker mm/yyyy + period dropdown for report date ranges (3.4 reports except balance sheet, 4.1, 4.2) */
(function(){
  var KEYS=['gl.rep','cred.rep','debt.rep','rpt.val','rpt.qty'];
  var MODES=[['lastYear','ปีที่แล้ว'],['thisYear','ปีนี้'],['pickYear','เลือกปี'],['thisMonth','เดือนนี้'],['pickMonth','เลือกเดือน'],['monthRange','ช่วงเดือน'],['range','ช่วงวันที่']];
  var TM=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  var TMF=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  var CSS='.p21h{display:none!important}.p21box{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;flex:1 1 100%;width:100%;grid-column:1/-1}'+
    '.p21box>label{flex:1 1 200px;min-width:170px;max-width:340px}.p21box select,.p21box input{width:100%;box-sizing:border-box}'+
    '.p21sum{flex:1 1 100%;font-size:14px;color:var(--gold,#ffc928);margin-top:-4px}';
  var st={}; try{ st=JSON.parse(localStorage.getItem('p21')||'{}')||{}; }catch(e){ st={}; }
  function save(){ try{ localStorage.setItem('p21',JSON.stringify(st)); }catch(e){} }
  function p2(n){ return (n<10?'0':'')+n; }
  function iso(d){ return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()); }
  function today(){ return iso(new Date()); }
  function curY(){ return new Date().getFullYear(); }
  function curM(){ var d=new Date(); return d.getFullYear()+'-'+p2(d.getMonth()+1); }
  function mEnd(ym){ var y=+ym.slice(0,4), m=+ym.slice(5,7); return ym+'-'+p2(new Date(y,m,0).getDate()); }
  function thDate(s){ if(!s) return ''; return (+s.slice(8,10))+' '+TM[+s.slice(5,7)-1]+' '+(+s.slice(0,4)+543); }
  function thMonth(ym){ return TMF[+ym.slice(5,7)-1]+' '+(+ym.slice(0,4)+543); }
  function range(c){
    var y=curY();
    switch(c.m){
      case 'lastYear': return [(y-1)+'-01-01',(y-1)+'-12-31'];
      case 'thisYear': return [y+'-01-01',today()];
      case 'pickYear': var py=c.y||y; return [py+'-01-01',py+'-12-31'];
      case 'thisMonth': return [curM()+'-01',today()];
      case 'pickMonth': var mo=c.mo||curM(); return [mo+'-01',mEnd(mo)];
      case 'monthRange': var a=c.m1||(y+'-01'), b=c.m2||curM(); if(a>b){ var t=a; a=b; b=t; } return [a+'-01',mEnd(b)];
    }
    return null;
  }
  function q(key,f){ return document.querySelector('main [data-fl="'+key+'|'+f+'"]'); }
  function fire(el){ el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
  function setVal(key,f,v){ var el=q(key,f); if(el&&el.value!==v){ el.value=v; fire(el); } }
  var busy=false;
  function apply(key){
    var c=st[key]; if(!c||c.m==='range') return;
    var r=range(c); if(!r) return;
    var fe=q(key,'from'), te=q(key,'to'); if(!fe||!te) return;
    if(fe.value===r[0]&&te.value===r[1]) return;
    busy=true;
    try{
      if(r[0]>te.value){ setVal(key,'to',r[1]); setVal(key,'from',r[0]); }
      else { setVal(key,'from',r[0]); setVal(key,'to',r[1]); }
    }catch(e){}
    busy=false;
    setTimeout(scan,0);
  }
  function infer(key){
    var fe=q(key,'from'), te=q(key,'to'); var f=fe?fe.value:'', t=te?te.value:'';
    var y=curY(), td=today();
    if(f===curM()+'-01'&&(t===td||t===mEnd(curM()))) return {m:'thisMonth'};
    if(f===y+'-01-01'&&(t===td||t===y+'-12-31')) return {m:'thisYear'};
    if(f===(y-1)+'-01-01'&&t===(y-1)+'-12-31') return {m:'lastYear'};
    return {m:'range'};
  }
  function lab(text,ctrl){ var l=document.createElement('label'); l.className='fl'; var s=document.createElement('span'); s.textContent=text; l.appendChild(s); l.appendChild(ctrl); return l; }
  function stop(e){ e.stopPropagation(); }
  function mk(tag,attrs){ var e=document.createElement(tag); for(var k in attrs) e.setAttribute(k,attrs[k]); e.addEventListener('input',stop); e.addEventListener('change',stop); e.addEventListener('click',stop); return e; }

  /* ---- month picker: type mm/yyyy or click ▼ to choose ---- */
  var PCSS='.p22{position:relative;display:flex;gap:6px;align-items:stretch}.p22 input.p22t{flex:1 1 auto;min-width:0;letter-spacing:.5px}'+
    '.p22 input.p22t.bad{outline:2px solid #ff6b85!important}'+
    '.p22 button.p22b{flex:0 0 auto;min-width:44px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:#ffc928;color:#0d1b44;font-weight:700;cursor:pointer;padding:0 10px}'+
    '.p22pop{position:absolute;top:calc(100% + 6px);left:0;z-index:999;width:270px;background:#0f2252;border:1px solid #24407e;border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.45);padding:10px;color:#eef3ff}'+
    '.p22hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:700}'+
    '.p22hd button{width:36px;height:32px;border-radius:8px;border:1px solid #24407e;background:#16306a;color:#fff;cursor:pointer;font-size:16px}'+
    '.p22gr{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}'+
    '.p22gr button{height:38px;border-radius:9px;border:1px solid #24407e;background:#16306a;color:#eef3ff;cursor:pointer;font:inherit;font-size:14px}'+
    '.p22gr button:hover{background:#25499a}.p22gr button.on{background:#ffc928;color:#0d1b44;font-weight:700;border-color:#ffc928}';
  function ymToText(ym){ if(!/^\d{4}-\d{2}$/.test(ym||'')) return ''; return ym.slice(5,7)+'/'+(+ym.slice(0,4)+543); }
  function textToYm(t){
    var m=String(t||'').trim().match(/^(\d{1,2})\s*[\/\-.\s]\s*(\d{4})$/) || String(t||'').trim().match(/^(\d{2})(\d{4})$/);
    if(!m) return null; var mo=+m[1], y=+m[2]; if(mo<1||mo>12) return null;
    if(y>2400) y-=543; if(y<1900||y>2200) return null; return y+'-'+p2(mo);
  }
  var openPop=null;
  function closePop(){ if(openPop){ openPop.remove(); openPop=null; } }
  function docClick(){ closePop(); }
  function docKey(e){ if(e.key==='Escape') closePop(); }
  function bindDoc(){ document.addEventListener('click',docClick); document.addEventListener('keydown',docKey); }
  function monthPicker(ym,onPick){
    var w=document.createElement('div'); w.className='p22';
    var t=mk('input',{type:'text',inputmode:'numeric',placeholder:'mm/yyyy',maxlength:'7',autocomplete:'off'}); t.className='p22t'; t.value=ymToText(ym);
    var b=mk('button',{type:'button',title:'กดเพื่อเลือกเดือน'}); b.className='p22b'; b.textContent='▼';
    w.appendChild(t); w.appendChild(b);
    t.addEventListener('input',function(){ var v=t.value.replace(/[^\d\/]/g,''); if(/^\d{3,}$/.test(v)) v=v.slice(0,2)+'/'+v.slice(2); if(v!==t.value) t.value=v.slice(0,7); t.classList.remove('bad'); });
    function commit(){ var v=textToYm(t.value); if(!v){ if(t.value.trim()==='') { t.value=ymToText(ym); return; } t.classList.add('bad'); return; } t.classList.remove('bad'); t.value=ymToText(v); if(v!==ym){ ym=v; onPick(v); } }
    t.addEventListener('change',commit);
    t.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); commit(); } });
    b.addEventListener('click',function(e){
      e.stopPropagation(); e.preventDefault();
      if(openPop&&openPop.parentElement===w){ closePop(); return; }
      closePop();
      var cur=textToYm(t.value)||ym||curM(), vy=+cur.slice(0,4);
      var pop=document.createElement('div'); pop.className='p22pop';
      pop.addEventListener('click',function(e){ e.stopPropagation(); });
      function draw(){
        pop.innerHTML='';
        var hd=document.createElement('div'); hd.className='p22hd';
        var pv=document.createElement('button'); pv.type='button'; pv.textContent='‹';
        var nx=document.createElement('button'); nx.type='button'; nx.textContent='›';
        var yl=document.createElement('span'); yl.textContent='พ.ศ. '+(vy+543);
        pv.onclick=function(){ vy--; draw(); }; nx.onclick=function(){ vy++; draw(); };
        hd.appendChild(pv); hd.appendChild(yl); hd.appendChild(nx); pop.appendChild(hd);
        var gr=document.createElement('div'); gr.className='p22gr';
        TM.forEach(function(n,i){ var v=vy+'-'+p2(i+1); var mb=document.createElement('button'); mb.type='button'; mb.textContent=n; if(v===cur) mb.className='on';
          mb.onclick=function(){ closePop(); t.value=ymToText(v); t.classList.remove('bad'); if(v!==ym){ ym=v; onPick(v); } }; gr.appendChild(mb); });
        pop.appendChild(gr);
      }
      draw(); w.appendChild(pop); openPop=pop;
    });
    return w;
  }
  function nativeMonths(){
    var ins=document.querySelectorAll('main input[type=month][data-fl]');
    for(var i=0;i<ins.length;i++){
      var inp=ins[i]; if(inp.closest('.p22')) continue;
      var nx=inp.nextElementSibling;
      if(nx&&nx.classList&&nx.classList.contains('p22')&&nx.getAttribute('data-for')===inp.getAttribute('data-fl')){ inp.classList.add('p21h'); continue; }
      (function(inp){
        var pk=monthPicker(inp.value,function(v){ var cur=document.querySelector('main input[type=month][data-fl="'+inp.getAttribute('data-fl')+'"]')||inp; cur.value=v; fire(cur); });
        pk.setAttribute('data-for',inp.getAttribute('data-fl'));
        inp.classList.add('p21h'); inp.parentElement.insertBefore(pk,inp.nextSibling);
      })(inp);
    }
  }
  function build(key,fe,te){
    var c=st[key]||(st[key]=infer(key));
    var box=document.createElement('div'); box.className='p21box'; box.setAttribute('data-p21',key);
    var sel=mk('select',{});
    MODES.forEach(function(m){ var o=document.createElement('option'); o.value=m[0]; o.textContent=m[1]; if(m[0]===c.m) o.selected=true; sel.appendChild(o); });
    sel.addEventListener('change',function(){ c.m=sel.value; save(); rebuild(key); apply(key); });
    box.appendChild(lab('รูปแบบช่วงเวลา',sel));
    if(c.m==='pickYear'){
      var ys=mk('select',{}), y=curY(); if(!c.y) c.y=y;
      for(var i=y+1;i>=y-6;i--){ var o=document.createElement('option'); o.value=i; o.textContent='พ.ศ. '+(i+543); if(i==c.y) o.selected=true; ys.appendChild(o); }
      ys.addEventListener('change',function(){ c.y=+ys.value; save(); apply(key); });
      box.appendChild(lab('เลือกปี',ys));
    } else if(c.m==='pickMonth'){
      if(!c.mo) c.mo=curM();
      var mi=monthPicker(c.mo,function(v){ c.mo=v; save(); apply(key); });
      box.appendChild(lab('เลือกเดือน (mm/yyyy)',mi));
    } else if(c.m==='monthRange'){
      if(!c.m1) c.m1=curY()+'-01'; if(!c.m2) c.m2=curM();
      var a=monthPicker(c.m1,function(v){ c.m1=v; save(); apply(key); }), b=monthPicker(c.m2,function(v){ c.m2=v; save(); apply(key); });
      box.appendChild(lab('ตั้งแต่เดือน (mm/yyyy)',a)); box.appendChild(lab('ถึงเดือน (mm/yyyy)',b));
    }
    if(c.m!=='range'){
      var r=range(c), sm=document.createElement('div'); sm.className='p21sum';
      var txt=thDate(r[0])+' – '+thDate(r[1]);
      if(c.m==='pickMonth') txt=thMonth(c.mo)+' ('+txt+')';
      sm.textContent='ช่วงที่แสดง: '+txt; box.appendChild(sm);
    }
    save();
    return box;
  }
  function rebuild(key){ var old=document.querySelector('main [data-p21="'+key+'"]'); if(old) old.remove(); scan(); }
  function isBalanceSheet(){ var on=document.querySelectorAll('main .chip.on, main button.on'); for(var i=0;i<on.length;i++){ if(on[i].textContent.trim()==='งบแสดงฐานะการเงิน') return true; } return false; }
  function scan(){
    if(busy) return;
    if(!document.getElementById('p21css')){ var s=document.createElement('style'); s.id='p21css'; s.textContent=CSS+PCSS; (document.head||document.documentElement).appendChild(s); }
    try{ nativeMonths(); }catch(e){}
    var bs=isBalanceSheet();
    KEYS.forEach(function(key){
      var fe=q(key,'from'), te=q(key,'to'); if(!fe||!te) return;
      var fl=fe.closest('label')||fe.parentElement, tl=te.closest('label')||te.parentElement;
      var box=document.querySelector('main [data-p21="'+key+'"]');
      if(bs){ if(box) box.remove(); fl.classList.remove('p21h'); tl.classList.remove('p21h'); return; }
      if(!box||!box.isConnected||box.parentElement!==fl.parentElement){ if(box) box.remove(); box=build(key,fe,te); fl.parentElement.insertBefore(box,fl); }
      var hide=(st[key]||{}).m!=='range';
      fl.classList.toggle('p21h',hide); tl.classList.toggle('p21h',hide);
      var c=st[key]; if(c&&c.m!=='range'){ var r=range(c); if(r&&(fe.value!==r[0]||te.value!==r[1])) setTimeout(function(){ apply(key); },0); }
    });
  }
  var lastRoot=null;
  function attach(){ var r=document.documentElement; if(r&&r!==lastRoot){ lastRoot=r; try{ new MutationObserver(function(){ try{ scan(); }catch(e){} }).observe(r,{childList:true,subtree:true}); }catch(e){} } }
  function tick(){ try{ bindDoc(); attach(); scan(); }catch(e){} }
  setInterval(tick,500);
  tick();
})();
