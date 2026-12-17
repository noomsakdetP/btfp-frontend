# เทียบ Figma library กับ contract

contract (`contracts/*.contract.json`) เป็นตัวหลัก Figma library กับโค้ดเป็นสำเนาของ contract เจ้าของ contract คือ Design Technologist (Noom)

| เทียบ | ด้วย | รันเมื่อ |
| --- | --- | --- |
| โค้ด กับ contract | เทสต์ `src/app/shared/ui/*/*.contract.spec.ts` | ทุก MR (GitLab CI job test) |
| Figma กับ contract | `npm run check:figma` เทียบกับ snapshot ใน `contracts/figma/` | ทุก MR (GitLab CI job test) |
| อ่าน snapshot ของ Figma ใหม่ | Figma MCP + `contracts/figma/read-snapshot.js` | ก่อนติด tag `design-*` หรือเมื่อแก้ component ใน library |

CI ต่อ Figma เองไม่ได้ (ต้องใช้ token) จึงเทียบกับ snapshot ที่อ่านไว้ล่าสุด ถ้า Figma เปลี่ยนแต่ยังไม่อ่าน snapshot ใหม่ CI จะไม่รู้

## อ่าน snapshot ใหม่

1. ให้ Claude Code (ที่ต่อ Figma MCP) รันโค้ดใน `contracts/figma/read-snapshot.js` ด้วย `use_figma` กับไฟล์ `JYQ4JeosgcrRkzb3RYKU8q` (อ่านอย่างเดียว ไม่แก้ไฟล์ Figma)
   - component ใหม่: เพิ่ม `nodeId` ของ component set ใน `SET_IDS` และใส่ `bindings.figma` (fileKey, nodeId, component) ใน contract
2. บันทึกผลของแต่ละ component เป็น `contracts/figma/<ชื่อ contract>.snapshot.json` ใส่ `readAt` เป็นวันที่อ่าน
3. รัน `npm run check:figma`

## อ่านผล

- **Figma นำหน้า:** Figma มีค่า หรือ property ที่ contract ไม่มี ตัดสินใจว่าจะรับเข้าระบบไหม
  - รับ: เพิ่มใน contract ใส่ `"availability": { "code": false }` ถ้าโค้ดยังไม่ทำ แล้วเพิ่ม version
  - ไม่รับ: แก้ใน Figma
- **โค้ดนำหน้า:** contract มีค่าที่ Figma ไม่มี ต้องเพิ่มใน Figma หรือเอาออกจาก contract และโค้ด
- **ข้อความหรือไอคอนไม่ตรง:** แก้ฝั่งที่ผิด
- **หมายเหตุ "โค้ดยังไม่มี":** ไม่ทำให้ไม่ผ่าน เป็นงานค้างของ dev (เทสต์แสดงเป็น todo)

## ยังไม่ได้เทียบ

- สีของป้ายสถานะ (Figma ใช้ตัวแปร `status/<ค่า>/background` โค้ดใช้ชื่อชุดสี) ต้องเทียบค่าสีจริง
- ขนาด ระยะ ตัวอักษร (อยู่ใน token ดู `npm run check:tokens`)
