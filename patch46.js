/* patch46: ใช้โลโก้ SKY (หอนาฬิกา 3 มิติ) เป็นโลโก้ของแอปเสมอ บนเมนูซ้ายข้างปุ่มเมนู หน้าเข้าระบบ และใบเสร็จ (แทนโลโก้ที่เคยอัปโหลดไว้) */
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([{"a": "const logoSrc=()=>{const l=String(S.shop.logo||'');return /^data:image\\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(l)?l:''};", "r": "const logoSrc=()=>'/icon-192.webp';"}]);
