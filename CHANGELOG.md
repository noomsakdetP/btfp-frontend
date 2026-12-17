# CHANGELOG

สิ่งที่เปลี่ยนใน repo นี้ เขียนให้ทีม dev อ่าน เรียงล่าสุดไว้บน
แนวทางการออกแบบดู `DESIGN.md` กฎการเขียนโค้ดดู `CLAUDE.md`

---

## 17 ธ.ค. 2569: ทดลอง component contract (p-status-tag, p-row-actions)

- `contracts/` เก็บสัญญาของ component กลาง ใช้แนวคิดจาก Southleft: contract เป็นตัวหลัก Figma library กับโค้ดเป็นสำเนา
- `npm run check:contracts` ตรวจหน้าใน `src/app/pages` ตาม contract และกฎของหน้าหุ่นจำลอง บอกจุดผิดพร้อมวิธีแก้ (ยังไม่ใส่ใน CI เพราะหน้าเดิมมีจุดผิด 3 จุด)
- `npm run check:figma` เทียบ contract กับ snapshot ของ Figma library ใส่ใน GitLab CI job test แล้ว
- เทสต์ `status-tag.contract.spec.ts` และ `row-actions.contract.spec.ts` เทียบโค้ดกับ contract
- **งานค้างของ dev จาก Figma:** `p-row-actions` ยังไม่มีปุ่มลบแบบกดไม่ได้พร้อม tooltip (`deleteDisabledReason`) และปุ่ม ⋮ (`more`) ชื่อ input ยังเป็นข้อเสนอ คุยกันก่อนทำ
- CLAUDE.md ชี้ Figma library `JYQ4JeosgcrRkzb3RYKU8q` เป็นแหล่งความจริงของ component
- ผลการทดลองอยู่ใน `contracts/EXPERIMENT.md`
- `check:contracts` ใส่ใน GitLab CI แล้ว แก้หน้าเดิม 2 จุดให้ผ่าน: หน้า placeholder ไม่แสดงรหัส B-20, ปุ่ม "รายงาน" ในหน้า `/proposals/empty` เป็น `outlined severity="secondary"` เหมือนหน้า `/proposals`
- ปุ่ม "ส่งออกที่เลือก" ในแถบรายการที่เลือกของ `/proposals` เปลี่ยนเป็น `<p-export-button label="ส่งออกที่เลือก" size="small" />` (เลือกรูปแบบไฟล์ได้เหมือนทุกที่) `p-export-button` เพิ่ม input `size` ("small" สูง 32px)
- `p-row-actions` ตามที่ตกลง: คำสั่งที่เกิน ดู แก้ไข ลบ (เช่น คัดลอก) อยู่ในเมนู ⋮ ไม่ทำเป็นปุ่มแยก เปิด ⋮ แล้วคอลัมน์กว้าง 160px (ปกติ 140px) Figma แก้แล้ว โค้ดยังไม่มี ⋮
- เจ้าของ contract คือ Design Technologist (Noom) dev อยากเพิ่มหรือเปลี่ยน prop ให้เสนอที่เจ้าของ

---

## 17 ธ.ค. 2569: แก้การพิมพ์วันที่ ปี พ.ศ. ใน p-datepicker

- บั๊กเดิม: พิมพ์ "1 ม.ค. 2569" ระบบเก็บปี ค.ศ. 2569 (แสดงเป็น 3112) พิมพ์ "1/1/2569" หรือ "29 ก.พ. 2567" ไม่รับค่า (เลือกจากปฏิทินถูกอยู่แล้ว)
- สาเหตุ: แพ็กเกจ `primeng-buddhist-year-datepicker` แสดงปีเป็น พ.ศ. แต่ตอนอ่านข้อความที่พิมพ์ ไม่ลบ 543
- แก้ที่ `DatePickerDefaults` (`shared/ui/datepicker/datepicker.ts`) ไม่ได้แก้แพ็กเกจ ไม่ต้องแก้หน้าไหน
  - ปี 4 หลักตั้งแต่ 2400 แปลงเป็น ค.ศ. ก่อนส่งให้ PrimeNG อ่าน ต่ำกว่านั้นถือเป็น ค.ศ.
  - รับวันที่แบบตัวเลข วัน/เดือน/ปี คั่นด้วย / - หรือ . เช่น 1/1/2569, 15-3-2569
  - ใช้กับช่วงวันที่และมุมมองเดือนด้วย วันที่ไม่มีจริงยังไม่รับค่าเหมือนเดิม
- เพิ่มเทสต์ `datepicker.spec.ts` 15 กรณี (แสดงผล พิมพ์ทุกรูปแบบ ค่าผิด ช่วงวันที่ มุมมองเดือน) ทดสอบใน Storybook แล้ว
- README หัวข้อ "วันที่แบบ พ.ศ." ลบข้อจำกัดเดิมออก และเขียนรูปแบบที่พิมพ์ได้
- CLAUDE.md เพิ่มคำนำหน้า commit และ MR `fix:` สำหรับงานแก้บั๊ก

---

## 16 ธ.ค. 2569: เพิ่มเทสต์ component กลาง และให้ GitLab CI รันเทสต์ทุก MR

- เทสต์ใช้ Vitest ที่ตั้งไว้แล้วใน `angular.json` (target `test`) ไม่ได้เพิ่มแพ็กเกจ รัน `npm test -- --watch=false`
- มีเทสต์ 113 กรณี 5 ไฟล์ใน `src/app/shared/ui/`
  - `row-actions`: ลำดับปุ่ม ดู แก้ไข ลบ เสมอ, ลบต้องเปิดป๊อปอัปยืนยันก่อน และส่ง event `delete` หลังกดยืนยันเท่านั้น, ข้อความในป๊อปอัปมี `itemLabel`, `aria-label` ของปุ่ม
  - `status-tag`: ทั้ง 14 สถานะแสดงข้อความ ไอคอน และสีตาม `BTFP_STATUS`, ใส่ severity + icon + ข้อความเองได้
  - `icon` (p-ui-icon): PrimeIcons กับ Icon กลาง ขนาด ความหนาเส้น และชื่อที่ไม่มีอยู่
  - `empty-state`: ไอคอนตาม type, ปุ่มและ event `action`
  - `export-button`: เมนู Excel PDF CSV และ event `export`
- `.gitlab-ci.yml` เพิ่ม job `test` (stage test) รัน `npm ci`, เทสต์ และ `npm run build` ทุก MR และทุกครั้งที่ push เข้า main ถ้าไม่ผ่านอย่า merge
  - job `pages` ไม่ได้แก้ แต่อยู่ stage deploy ซึ่งรันหลัง stage test บน main ถ้าเทสต์ไม่ผ่าน Storybook บน GitLab Pages จะไม่อัปเดตรอบนั้น
- แก้ logic ของ component กลางแล้วต้องแก้เทสต์ให้ตรงด้วย
- DESIGN.md ข้อ 4: ชื่อไอคอนของ 14 สถานะแก้ให้ตรงกับ Figma Library (เดิมยังเป็นชื่อชุด Lucide เช่น rotate-ccw, circle-x) โค้ดถูกอยู่แล้ว ไม่ต้องแก้

## 16 ธ.ค. 2569: ลบส่วนผลงานทุนและข่าวสารออกจากหน้าแรก

ลูกค้าตัดหน้าข่าวสารและผลงานทุนออกจากเว็บไซต์ (ซ้ำกับเว็บหลักของ กทปส.)
- หน้าแรก `/` ลบส่วน "ฐานข้อมูลผลงานทุน" และ "ข่าวสาร" ส่วนอื่นเหมือนเดิม หน้าสั้นลง
- ลบ `p-result-card` และ `p-news-card` (โฟลเดอร์ `shared/ui/result-card/`, `shared/ui/news-card/` และ export ใน `index.ts`) รวมรูป `public/images/landing/news-*.jpg`, `result-*.jpg`
- ยังไม่แตะ: ส่วน "ผลงานเด่น" (`p-showcase-card`) และเมนู "ผลงานทุน" "ข่าวสาร" ในแถบบนและท้ายเว็บ รอยืนยัน

## 16 ธ.ค. 2569: จัดโครงสร้าง shared/ui และ styles.scss (หน้าตาไม่เปลี่ยน)

**import จาก `shared/ui` เหมือนเดิม ไม่ต้องแก้หน้าไหน** เปลี่ยนแค่ path ของไฟล์ ตรวจแล้วภาพทุกหน้า (/, /login, /proposals, /proposals/filters, /proposals/empty) ที่ 1920, 1440, 1024, 390 ต่างกัน 0 พิกเซล และ CSS ที่ build ได้เหมือนเดิมทุกไบต์

### shared/ui: 1 โฟลเดอร์ต่อ 1 component
โฟลเดอร์ `shared/ui/public/` เดิมรวมหลายตัวไว้ด้วยกัน แยกออกเป็น

| เดิม | ใหม่ |
| --- | --- |
| `public/hero-banner.ts` | `hero-banner/hero-banner.ts` (p-hero-banner + p-hero-slide) |
| `public/section-header.ts` | `section-header/section-header.ts` |
| `public/grant-call-card.ts` | `grant-call-card/grant-call-card.ts` |
| `public/public-cards.ts` | `process-step/`, `showcase-card/`, `result-card/`, `news-card/` (ไฟล์ละตัว สองตัวหลังลบในรายการถัดไป) |
| `public/public.stories.ts` | `.stories.ts` ในโฟลเดอร์ของแต่ละตัว |

ถ้าเคย import ตรงจาก path เดิม (เช่น `shared/ui/public/hero-banner`) ให้เปลี่ยนเป็น `shared/ui`
Storybook: หน้า "Components/Public website/การ์ดและ Hero Banner" แยกเป็นหน้าละ component ลิงก์เดิม `components-public--docs` ใช้ไม่ได้แล้ว

### styles.scss แตกเป็นไฟล์ย่อยใน src/styles/
`styles.scss` เหลือแค่โหลดไฟล์ย่อยเข้า `@layer app` ตามลำดับเดิม: `_base`, `_typography`, `_field`, `_table`, `_button`, `_input`, `_checkbox`, `_tag`, `_tabs`, `_segmented`, `_avatar`, `_mock`
- แก้สไตล์กลางที่ไฟล์ย่อยของกลุ่มนั้น เช่น ตารางแก้ที่ `src/styles/_table.scss`
- ไฟล์ย่อยห้ามมี `@layer` ของตัวเอง และห้ามสลับลำดับใน `styles.scss` (cascade จะเปลี่ยน)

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
- คืนหัวข้อ "สำหรับ dev" ใน README.md (ขั้นต่อไปตอนต่อ API, วันที่แบบ พ.ศ., สิ่งที่ยังเป็นตัวแทน) ที่หายไปตอนจัด README ใหม่ ตรวจทุกบรรทัดกับโค้ดปัจจุบันแล้ว และบันทึกข้อจำกัด: พิมพ์วันที่ปี พ.ศ. เองยังเก็บค่าผิด ให้เลือกจากปฏิทิน
- เพิ่มกฎ git: ทำงานใน branch แล้วเปิด MR บน GitLab ห้าม push ตรงเข้า main ห้าม commit ที่ GitHub (เป็น mirror) ชื่อ MR ขึ้นต้นด้วย `design:` `refactor:` `docs:` `chore:` `test:` และติด tag `design-YYYY-MM-DD` เมื่องานออกแบบนิ่ง

## 15 ถึง 16 ธ.ค. 2569: token ชุดสี CI ของลูกค้า
- `src/styles/_tokens.scss` และ `theme-preset.ts` เปลี่ยนเป็นสี CI: ฟ้า #00A0E9 นำอารมณ์ น้ำเงิน #0066B3 สำหรับปุ่มและลิงก์ น้ำเงินเข้ม #003366 สำหรับพื้นแบรนด์ ตรงกับ Figma Library BTFP Design System
- ชุดสีฟ้าเดิม `--p-blue-*` เปลี่ยนชื่อเป็น `--p-cyan-*`
- `--p-text-on-dark` ใช้ `--p-text-inverse-secondary` แทน
- `--p-border-default` ส่วนใหญ่เปลี่ยนเป็น `--p-border-subtle` (ยกเว้น Segmented Control และ View Toggle)
- เงา Elevation ใช้สี navy/900 (#003366)
