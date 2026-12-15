/* patch38: 1.2 รับคืนสินค้า - แสดงผลค้นหาบิลเป็นรายการให้แตะเลือก + เจอบิลเดียวเลือกให้อัตโนมัติ */
(function(){
  var MAX=50, lastAuto='';
  var CSS='#retlist{flex:1 1 100%;margin:6px 0 4px;display:flex;flex-direction:column;gap:6px;max-height:420px;overflow:auto}'+
    '#retlist .rl-h{font-size:14px;opacity:.75}'+
    '#retlist button.rl{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;margin:0;min-height:48px;padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;font:inherit;text-align:left;cursor:pointer}'+
    '#retlist button.rl:hover,#retlist button.rl:focus{background:rgba(250,204,21,.16);border-color:rgba(250,204,21,.6);outline:none}'+
    '#retlist .rl-no{font-weight:700}#retlist .rl-sub{font-size:14px;opacity:.75}#retlist .rl-amt{font-weight:700;white-space:nowrap}';
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function pick(sel,v){sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}))}

  function draw(){
    var sel=document.querySelector('select[data-fl="sell.ret|bill"]');
    var old=document.getElementById('retlist');
    var q=document.querySelector('input[data-fl="sell.ret|qs"]');
    var qs=q?q.value.trim():'';
    if(!sel||!qs||sel.value){if(old)old.remove();if(!qs)lastAuto='';return}
    var opts=[].slice.call(sel.options).filter(function(o){return o.value});
    if(opts.length===1&&lastAuto!==qs){lastAuto=qs;if(old)old.remove();pick(sel,opts[0].value);return}
    var host=document.getElementById('retsel')||sel.parentElement;
    var key=qs+'|'+opts.length+'|'+(opts[0]?opts[0].value:'');
    if(old&&old.dataset.k===key&&old.previousElementSibling===host)return;
    var h='';
    if(!opts.length){h='<div class="rl-h">ไม่พบบิลที่ตรงกับ “'+esc(qs)+'” ลองพิมพ์ชื่อสั้นลง หรือพิมพ์เลขบิล / วันที่</div>'}
    else{
      h='<div class="rl-h">พบ '+opts.length+' บิล'+(opts.length>MAX?' (แสดง '+MAX+' บิลล่าสุด พิมพ์วันที่หรือเลขบิลเพิ่มเพื่อให้แคบลง)':'')+' — แตะบิลที่ต้องการรับคืน</div>';
      opts.slice(0,MAX).forEach(function(o){
        var p=o.text.split(' · ');
        var no=p[0]||o.text, amt=p.length>1?p[p.length-1]:'', sub=p.slice(1,-1).join(' · ');
        h+='<button type="button" class="rl" data-v="'+esc(o.value)+'"><span><span class="rl-no">'+esc(no)+'</span><br><span class="rl-sub">'+esc(sub)+'</span></span><span class="rl-amt">'+esc(amt)+' ฿</span></button>';
      });
    }
    var box=old||document.createElement('div');
    box.id='retlist';box.dataset.k=key;box.innerHTML=h;
    if(box.previousElementSibling!==host)host.insertAdjacentElement('afterend',box);
  }
  function onClick(e){
    var b=e.target.closest&&e.target.closest('#retlist button.rl');if(!b)return;
    var sel=document.querySelector('select[data-fl="sell.ret|bill"]');if(!sel)return;
    e.preventDefault();var box=document.getElementById('retlist');if(box)box.remove();
    pick(sel,b.dataset.v);
  }
  function onInput(e){if(e.target.matches&&e.target.matches('input[data-fl="sell.ret|qs"]'))setTimeout(draw,0)}
  /* แอปเขียนหน้าใหม่ทั้งหน้าหลังโหลด จึงติดตั้ง CSS และตัวดักเหตุการณ์ซ้ำเมื่อหายไป (แบบเดียวกับ patch24) */
  function ensure(){
    if(!document.getElementById('p38css')){
      var st=document.createElement('style');st.id='p38css';st.textContent=CSS;
      (document.head||document.documentElement).appendChild(st);
      document.addEventListener('click',onClick);
      document.addEventListener('input',onInput);
    }
    draw();
  }
  ensure();document.addEventListener('DOMContentLoaded',ensure);
  setInterval(ensure,400);
})();
