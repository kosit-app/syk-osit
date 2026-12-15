/* OTOP: แสดง 5 ประเภทผู้ใช้ที่หน้าเข้าระบบทันที */
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
{"a":"if(!started||bulk||!me()||(S.perms&&S.perms._r5))return;","r":"if(!started||bulk||!S.users.length||(S.perms&&S.perms._r5))return;"},
{"a":"if(!u){document.documentElement.dataset.mt='';const kv=","r":"if(!u){ensureRoles();document.documentElement.dataset.mt='';const kv="}
]);
