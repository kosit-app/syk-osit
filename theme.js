/* theme.js v2: SKY theme (sky.js) + night-mode fix: no white/bright backgrounds */
(function(){
  try{var sc=document.createElement('script');sc.src='/sky.js';sc.async=false;(document.head||document.documentElement).appendChild(sc);}catch(e){}

  var BG='#132a5c',BG2='#0f2250',ROW='#152d63',ROW2='#11265a',INK='#eef3ff',MUT='#a9b8dc',LINE='#2a4a8a';
  var CSS=
   'html body:not(#_dk) input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html body:not(#_dk) select,html body:not(#_dk) textarea'+
     '{background-color:'+BG2+'!important;color:'+INK+'!important;border-color:'+LINE+'!important;-webkit-text-fill-color:'+INK+'!important}'+
   'html body:not(#_dk) input::placeholder,html body:not(#_dk) textarea::placeholder{color:#7f93c4!important;-webkit-text-fill-color:#7f93c4!important}'+
   'html body:not(#_dk) option,html body:not(#_dk) optgroup{background:'+BG2+'!important;color:'+INK+'!important}'+
   'html body:not(#_dk) input:disabled,html body:not(#_dk) input[readonly],html body:not(#_dk) select:disabled,html body:not(#_dk) textarea[readonly]{background-color:#0c1c44!important;color:'+MUT+'!important;-webkit-text-fill-color:'+MUT+'!important}'+
   'html body:not(#_dk) input:-webkit-autofill{-webkit-box-shadow:0 0 0 40px '+BG2+' inset!important}'+
   'html body:not(#_dk) table tbody tr td{background-color:'+ROW+'!important;color:'+INK+'!important;border-color:'+LINE+'!important}'+
   'html body:not(#_dk) table tbody tr:nth-child(even) td{background-color:'+ROW2+'!important}'+
   'html body:not(#_dk) table tbody tr:hover td{background-color:#1b3878!important}'+
   'html body:not(#_dk) table tfoot td,html body:not(#_dk) table tfoot th{background-color:#1a3570!important;color:#ffd23f!important}'+
   'html body:not(#_dk) .dkx{background-color:'+BG+'!important;color:'+INK+'!important;border-color:'+LINE+'!important}'+
   'html body:not(#_dk) .dkxg{background-image:none!important}'+
   'html body:not(#_dk) .dkt{color:'+INK+'!important}'+
   'html body:not(#_dk) .dkm{color:'+MUT+'!important}'+
   'html body:not(#_dk) hr{border-color:'+LINE+'!important}'+
   'html body:not(#_dk) img.blogo{background:transparent!important;filter:brightness(.92)}'+
   '::-webkit-scrollbar-track{background:#0a1838}::-webkit-scrollbar-thumb{background:#2a4a8a;border-radius:8px}';

  function put(){try{var s=document.getElementById('skyDarkFix');if(!s){s=document.createElement('style');s.id='skyDarkFix';s.textContent=CSS;}
    var host=document.body||document.head||document.documentElement;if(host&&host.lastElementChild!==s)host.appendChild(s);}catch(e){}}

  function rgb(s){var m=s&&s.match(/[\d.]+/g);if(!m||m.length<3)return null;return [+m[0],+m[1],+m[2],m.length>3?+m[3]:1];}
  function isBright(v){if(!v||v[3]<.35)return false;var mx=Math.max(v[0],v[1],v[2]),mn=Math.min(v[0],v[1],v[2]);return mn>165&&mx-mn<70;}
  function lum(v){return (.299*v[0]+.587*v[1]+.114*v[2])/255;}
  function gradBright(g){if(!g||g.indexOf('gradient')<0)return false;var m=g.match(/rgba?\([^)]+\)/g);if(!m)return false;
    var n=0;for(var i=0;i<m.length;i++){if(isBright(rgb(m[i])))n++;}return n>0&&n>=m.length/2;}
  var SKIP={IMG:1,SVG:1,VIDEO:1,CANVAS:1,INPUT:1,SELECT:1,TEXTAREA:1,OPTION:1,STYLE:1,SCRIPT:1,PATH:1,IFRAME:1};
  function gradAvg(g){if(!g||g.indexOf('gradient')<0)return null;var m=g.match(/rgba?\([^)]+\)/g);if(!m)return null;var a=[0,0,0],k=0;for(var i=0;i<m.length;i++){var v=rgb(m[i]);if(v&&v[3]>.35){a[0]+=v[0];a[1]+=v[1];a[2]+=v[2];k++;}}return k?[a[0]/k,a[1]/k,a[2]/k,1]:null;}
  function bgOf(el){while(el&&el.nodeType===1){var cs=getComputedStyle(el);if(!el.classList.contains('dkxg')){var gv=gradAvg(cs.backgroundImage);if(gv)return gv;}var v=rgb(cs.backgroundColor);if(v&&v[3]>.35)return v;el=el.parentElement;}return [7,20,51,1];}

  function scan(){
    var b=document.body;if(!b)return;
    var all=b.getElementsByTagName('*');
    for(var i=0;i<all.length;i++){
      var e=all[i];var tn=e.tagName.toUpperCase();if(SKIP[tn])continue;
      if(e.closest&&e.closest('svg,.on,.active,.pri,[aria-selected=true]')){if(e.classList.contains('dkx')){e.classList.remove('dkx');e.classList.remove('dkxg');}continue;}
      var c=getComputedStyle(e);
      if(!e.classList.contains('dkx')&&isBright(rgb(c.backgroundColor)))e.classList.add('dkx');
      if(!e.classList.contains('dkxg')&&gradBright(c.backgroundImage)){e.classList.add('dkxg');e.classList.add('dkx');}
    }
    for(var j=0;j<all.length;j++){
      var t=all[j];var tg=t.tagName.toUpperCase();if(tg==='STYLE'||tg==='SCRIPT'||tg==='SVG'||tg==='PATH')continue;
      if(t.classList.contains('dkt')||t.classList.contains('dkm')){if(lum(bgOf(t))>.5){t.classList.remove('dkt');t.classList.remove('dkm');}continue;}
      var hasText=false;for(var k=0;k<t.childNodes.length;k++){var n=t.childNodes[k];if(n.nodeType===3&&n.nodeValue.trim()){hasText=true;break;}}
      if(!hasText)continue;
      var col=rgb(getComputedStyle(t).color);if(!col||lum(col)>.42)continue;
      if(lum(bgOf(t))>.5)continue;
      var mx=Math.max(col[0],col[1],col[2]),mn=Math.min(col[0],col[1],col[2]);
      t.classList.add(mx-mn<40&&lum(col)>.25?'dkm':'dkt');
    }
  }
  var pend=0;function later(){if(pend)return;pend=setTimeout(function(){pend=0;try{put();scan();}catch(e){}},120);}

  put();
  function boot(){put();scan();if(window.MutationObserver)new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});}
  if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
  window.addEventListener('load',later);
  var n=0,iv=setInterval(function(){put();if(++n>24)clearInterval(iv);},250);
})();
