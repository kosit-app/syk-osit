/* patch24: ตารางกำหนดสิทธิ - ตรึงคอลัมน์แรก (เมนู) ไว้ตอนเลื่อนซ้าย-ขวา */
(function(){
  var css='table.t.perm tr:not(.grp)>:first-child{position:sticky;left:0;z-index:2;box-shadow:2px 0 0 rgba(255,201,40,.35),6px 0 8px -4px rgba(0,0,0,.45)}'+
    'table.t.perm tr:first-child>th:first-child{z-index:3}';
  function add(){ if(document.getElementById('p24css')) return; var s=document.createElement('style'); s.id='p24css'; s.textContent=css; (document.head||document.documentElement).appendChild(s); }
  add(); document.addEventListener('DOMContentLoaded',add);
  setInterval(add,500);
})();
