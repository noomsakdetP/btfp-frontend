# CHANGELOG

สิ่งที่เปลี่ยนใน repo นี้ เขียนให้ทีม dev อ่าน เรียงล่าสุดไว้บน
แนวทางการออกแบบดู `DESIGN.md` กฎการเขียนโค้ดดู `CLAUDE.md`

---

## 16 ธ.ค. 2569: เคลียร์ repo

### ลบแนวสีส้ม (หน้า "แนวใหม่" ทดลอง)
mood and tone ของระบบยึดตามสี CI ของลูกค้าใน `DESIGN.md` แล้ว แนวสีส้มเลิกใช้
- ลบหน้า `/new` (หน้าแรกแนวใหม่) และ `/new/login` (เข้าสู่ระบบแนวใหม่) พร้อม story ใน `Pages/` ตอนนี้ `/new` ไปหน้า "ยังไม่ได้ขึ้นโครง"
- ลบ `src/styles/_theme-new.scss` (class `.p-theme-new`)
- ลบ component และ directive ที่ใช้เฉพาะหน้าแนวส้ม: `p-rive`, `p-auto-rotate`, `pCountUp`, `pReveal`, `pScrollRow`, `pScrollState` ถ้าเคย import จาก `shared/ui` ให้เอาออก
- ถอนแพ็กเกจ `@rive-app/canvas-lite` และลบไฟล์ `public/rive/`, `public/images/landing-new/`, `public/images/login-new/` หลัง pull ให้รัน `npm ci`
- `p-hero-banner` และหน้าแรกเดิม (`/`) ยังอยู่ครบ
- งานเดิมเก็บไว้ที่ tag `archive/orange-direction` ถ้าต้องการย้อนดู: `git switch --detach archive/orange-direction`

### ย้าย deploy ไป GitHub Pages ที่เดียว
- เลิกใช้ Vercel ลบ `vercel.json`
- `.github/workflows/deploy-pages.yml` build แอปและ Storybook ทุกครั้งที่ `main` เปลี่ยน (กดรันเองได้ที่แท็บ Actions บน GitHub)
  - แอป: https://noomsakdetp.github.io/btfp-frontend/
  - Storybook: https://noomsakdetp.github.io/btfp-frontend/storybook/
- Storybook บน GitLab Pages (`.gitlab-ci.yml`) ยังใช้เหมือนเดิม

### เอกสาร
- `README.md` เหลือแค่การติดตั้ง คำสั่ง ลิงก์ deploy และขั้นตอนการทำงานกับ git
- โครงสร้างโฟลเดอร์และตารางหน้าที่ทำแล้วย้ายไป `CLAUDE.md`
- เพิ่มกฎ git: ทำงานใน branch แล้วเปิด MR บน GitLab ห้าม push ตรงเข้า main ห้าม commit ที่ GitHub (เป็น mirror) ชื่อ MR ขึ้นต้นด้วย `design:` `refactor:` `docs:` `chore:` `test:` และติด tag `design-YYYY-MM-DD` เมื่องานออกแบบนิ่ง

## 15 ถึง 16 ธ.ค. 2569: token ชุดสี CI ของลูกค้า
- `src/styles/_tokens.scss` และ `theme-preset.ts` เปลี่ยนเป็นสี CI: ฟ้า #00A0E9 นำอารมณ์ น้ำเงิน #0066B3 สำหรับปุ่มและลิงก์ น้ำเงินเข้ม #003366 สำหรับพื้นแบรนด์ ตรงกับ Figma Library BTFP Design System
- ชุดสีฟ้าเดิม `--p-blue-*` เปลี่ยนชื่อเป็น `--p-cyan-*`
- `--p-text-on-dark` ใช้ `--p-text-inverse-secondary` แทน
- `--p-border-default` ส่วนใหญ่เปลี่ยนเป็น `--p-border-subtle` (ยกเว้น Segmented Control และ View Toggle)
- เงา Elevation ใช้สี navy/900 (#003366)
