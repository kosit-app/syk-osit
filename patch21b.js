/* patch21b: โหลด patch21 และเพิ่มรูปแบบช่วงเวลาให้ 4.รายงานซื้อ (buy.rep) และ 4.รายงานขาย (sell.rep) */
(function(){
  var A="var KEYS=['gl.rep','cred.rep','debt.rep','rpt.val','rpt.qty'];";
  var B="var KEYS=['gl.rep','cred.rep','debt.rep','rpt.val','rpt.qty','buy.rep','sell.rep','rpt.rcom','rpt.card'];";
  try{
    var x=new XMLHttpRequest(); x.open('GET','/patch21.js',false); x.send();
    if(x.status!==200) throw new Error('HTTP '+x.status);
    (0,eval)(x.responseText.replace(A,B));
  }catch(e){ console.warn('patch21b',e); document.write('<script src="/patch21.js"><\/script>'); }
})();
