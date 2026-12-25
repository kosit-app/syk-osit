/* patch54: เมนู 1 เอาปุ่ม "รายงานซื้อ" ออก ขายฝากเลื่อนเป็นลำดับ 5 (รายงานซื้อยังอยู่ในเมนู 4 · ลิงก์เก่า #buy-rep ไปที่เมนู 4) */
window.OTOP_PATCH=(window.OTOP_PATCH||[]).concat([
 {a:"['rep','รายงานซื้อ'],",r:""},
 {a:"const APP_VER='2026-12-25';const APP_TM='11:26'",r:"const APP_VER='2026-12-25';const APP_TM='11:38'"}]);
