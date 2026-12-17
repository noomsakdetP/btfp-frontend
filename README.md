# ระบบบริหารจัดการทุน กทปส. : Front-end นำร่อง

หน้าเว็บหุ่นจำลอง (markup + CSS) จากงานออกแบบใน Figma ให้ทีม dev ใช้เป็นแบบ

- **Angular 21** (standalone, zoneless, signals)
- **PrimeNG 21** ธีม Aura ปรับด้วย preset จาก Figma token
- **Tailwind CSS 4** + `tailwindcss-primeui` สำหรับ Responsive Layout
- **Storybook 10** ดู component และหน้าตัวอย่าง
- ไอคอน **PrimeIcons 7.0.0** ฟอนต์ **Sarabun** (เนื้อหา) และ **IBM Plex Sans Thai** (หัวข้อ)

เอกสารอื่น
- [`DESIGN.md`](DESIGN.md) แนวทางการออกแบบ: สี ตัวอักษร component สถานะ รูปแบบหน้า
- [`CLAUDE.md`](CLAUDE.md) กฎการเขียนโค้ดและโครงสร้างโฟลเดอร์ (รวมตารางหน้าที่ทำแล้ว) ใช้ทั้งคนและ AI
- เรื่องที่ dev ต้องรู้ตอนต่อ API อยู่ในไฟล์นี้ หัวข้อ [สำหรับ dev](#สำหรับ-dev)
- [`CHANGELOG.md`](CHANGELOG.md) สิ่งที่เปลี่ยนในแต่ละรอบ

---

## ติดตั้งและคำสั่ง

ต้องมี Node.js 22 LTS (ระบุไว้ใน `.nvmrc` ถ้าใช้ nvm รัน `nvm use` ในโฟลเดอร์โปรเจกต์ได้เลย ส่วน nvm-windows ไม่อ่าน `.nvmrc` ให้รัน `nvm use 22`) ใช้ 20.19 หรือ 24 ก็ได้ แต่ทีมใช้ 22 เป็นหลัก

```bash
npm ci                    # ติดตั้งแพ็กเกจตาม package-lock.json ทุกเครื่องได้เวอร์ชันเดียวกัน
npm start                 # เปิดแอปที่ http://localhost:4200
npm run storybook         # เปิด Storybook ที่ http://localhost:6006
npm run build             # build แอปไว้ที่ dist/
npm run build-storybook   # build Storybook ไว้ที่ storybook-static/
npm run check:tokens      # ตรวจว่าชื่อ token ชนกับตัวแปรของ PrimeNG ไหม (รันเมื่อเพิ่ม token หรืออัปเกรด PrimeNG)
npm test                  # รันเทสต์ (Vitest) แบบเฝ้าไฟล์ แก้แล้วรันซ้ำเอง กด q เพื่อออก
npm test -- --watch=false # รันเทสต์รอบเดียวแล้วจบ (แบบเดียวกับ GitLab CI)
```

เทสต์อยู่ข้างไฟล์ component ชื่อ `*.spec.ts` เช่น `src/app/shared/ui/row-actions/row-actions.spec.ts` GitLab CI รันเทสต์และ build ทุก MR ถ้าไม่ผ่าน ห้าม merge

**ใช้ `npm ci` ไม่ใช้ `npm install`** ตอน clone ครั้งแรก หลัง `git pull` และหลังสลับ branch
`npm ci` ลบ `node_modules` แล้วติดตั้งใหม่ตรงตาม `package-lock.json` ไม่แก้ lock file เอง ส่วน `npm install <ชื่อแพ็กเกจ>` ใช้เฉพาะตอนตั้งใจเพิ่มหรืออัปเดตแพ็กเกจ แล้ว commit `package-lock.json` ด้วย
ถ้า `npm ci` ขึ้น `EPERM` ให้ปิด `npm start`, `npm run storybook` และ terminal ใน VS Code ก่อน (Windows ล็อกไฟล์ที่เปิดใช้อยู่)

**เครื่อง Windows ที่บริษัทบล็อก PowerShell script:** ให้เปิด **Command Prompt (cmd)** แล้วรันคำสั่งเดิม ไม่ต้องใช้ PowerShell

ไฟล์ `.npmrc` ตั้ง `legacy-peer-deps=true` ไว้แล้ว เพราะ npm 10 มีบั๊กตอนติดตั้ง peer dependency ของ jsdom

---

## สำหรับ dev

### ขั้นต่อไปตอนต่อ API

หน้า B-20 (`src/app/pages/proposals/`) ตอนนี้เป็นหุ่นจำลอง ตอนต่อ API แนะนำลำดับนี้

1. สร้าง service และ type ของข้อเสนอ เช่น `ProposalService.list(filter)`
2. เปลี่ยน `<table class="p-simple-table">` ใน `proposal-list.html` เป็น `<p-table [value]="proposals()" [lazy]="true">` ใช้ความกว้างคอลัมน์ (`<col class="w-[...]">`) และ class เดิม แถวตัวอย่าง 6 แถวที่พิมพ์ไว้เปลี่ยนเป็นแถวเดียว
3. `<input type="checkbox" class="p-native-checkbox">` (หัวตารางใช้ `is-indeterminate`) เปลี่ยนเป็น `<p-checkbox [binary]="true" [(ngModel)]>` หรือ selection ของ p-table
4. `p-select` ที่ใช้ `placeholder="..." styleClass="p-mock-value"` แทนค่าที่เลือกไว้ ให้ใส่ `[options]` และ `[(ngModel)]` / `formControlName` แล้วลบ `styleClass="p-mock-value"` ออก
5. Drawer ตัวกรอง (`/proposals/filters` ไฟล์ `proposal-filter-drawer/`) ย้ายมาไว้ในหน้า B-20 ใช้ `<p-drawer [(visible)]="filterOpen">` แทน attribute `open` แล้วลบ route ลูก `filters` ใน `app.routes.ts`
6. ช่องหน่วยงานใน Drawer ตอนนี้เป็นช่องค้นหาธรรมดา (`<input pInputText>`) เปลี่ยนเป็น `p-autocomplete` ที่ค้นจาก API ตาม Figma (Forms/Autocomplete)
7. ใช้ `@if` แสดง `p-empty-state` แทนตารางเมื่อไม่มีข้อมูล (ดูตัวอย่างที่ `/proposals/empty` ไฟล์ `proposal-list-empty/`) เลือก `type` ตามกรณี: ยังไม่มีข้อมูล (`general`), ค้นหาหรือกรองแล้วไม่พบ (`no-results`), โหลดไม่สำเร็จ (`error`) ส่วน `no-files` ใช้กับรายการไฟล์แนบ

### วันที่แบบ พ.ศ.

ใช้ `<p-datepicker appendTo="body">` ทุกที่ (import `DatePicker` จาก `primeng-buddhist-year-datepicker` และ `DatePickerDefaults` จาก `shared/ui`) ห้าม import `DatePicker` จาก `primeng/datepicker` ในหน้าเดียวกัน เพราะใช้ชื่อแท็กเดียวกัน

- ผู้ใช้เห็นวันที่แบบราชการ (1 ม.ค. 2569) หัวปฏิทินและตารางเลือกปีเป็น พ.ศ.
- ค่าใน `ngModel` / `FormControl` เป็น `Date` ปกติ (ค.ศ.) ส่ง API ได้เลยไม่ต้องแปลง
- แพ็กเกจ `primeng-buddhist-year-datepicker` ล็อกรุ่น 21.0.2 เป็นสำเนา DatePicker ของ PrimeNG 21.0.6 (ไม่ได้แก้โค้ดภายในของ PrimeNG เอง) บั๊กที่ PrimeNG แก้ในรุ่นหลังจะไม่มีจนกว่าเจ้าของแพ็กเกจอัปเดต
- ทดสอบแล้วใน Storybook (16 ธ.ค. 2569 กับ PrimeNG 21.1.10): เลือกวันจากปฏิทิน, เลือกปีแล้วเลือกเดือน, แสดงค่า 29 ก.พ. 2567 (ปีอธิกสุรทิน) ถูกต้อง และค่าที่เก็บเป็น ค.ศ.
- **พิมพ์วันที่เองได้** (แก้แล้ว 17 ธ.ค. 2569 ใน `DatePickerDefaults` แพ็กเกจเดิมอ่านปีที่พิมพ์เป็น ค.ศ.) รับรูปแบบเหล่านี้ แล้วแสดงกลับเป็น 1 ม.ค. 2569 เสมอ
  - `1 ม.ค. 2569` (รูปแบบเดียวกับที่แสดง) และ `1/1/2569` `15/03/2569` `15-3-2569` `15.3.2569` (วัน/เดือน/ปี)
  - ปี 4 หลักตั้งแต่ 2400 ถือเป็น พ.ศ. ต่ำกว่านั้นถือเป็น ค.ศ. เช่น `15 มี.ค. 2026` ได้ 15 มี.ค. 2569
  - วันที่ไม่มีจริง เช่น `29 ก.พ. 2568` หรือ `32 ม.ค. 2569` ไม่รับค่า ช่องว่างเหมือนเดิม
  - ช่วงวันที่ (`selectionMode="range"`) พิมพ์ `1 ม.ค. 2569 - 31 ม.ค. 2569` ได้ มุมมองเดือนพิมพ์ `มี.ค. 2569` ได้
  - เทสต์อยู่ที่ `shared/ui/datepicker/datepicker.spec.ts`
- **อัปเกรด PrimeNG** ต้องเช็กว่าแพ็กเกจมีรุ่นที่รองรับ แล้วเปิด Storybook หน้า "PrimeNG (ธีม กทปส.)/Forms/DatePicker" ทดสอบซ้ำ (เลือกวัน พิมพ์วันที่ เปลี่ยนปี) ดู checklist ใน `CLAUDE.md`

### สิ่งที่ยังเป็นตัวแทน

- **รูปภาพในหน้าแรก** (`public/images/landing/`: hero-slide, cover, showcase) เป็นภาพประกอบจาก Figma ความละเอียด 1 เท่า ถ้าจะใช้จริงควรได้ไฟล์ต้นฉบับ ภาพ Hero สไลด์แรกลบโลโก้และหัวข้อออกจากภาพใน Figma แล้ว (รูปห้ามมีตัวหนังสือตามกฎ CT-01) ควรได้ภาพต้นฉบับที่ไม่มีตัวหนังสือมาแทน
- **โลโก้** (`public/brand/logo-nbtc.png`, `logo-btfp.png`) ดึงจาก Figma เป็น PNG ถ้าได้ไฟล์ SVG ต้นฉบับให้แทนที่
- **เมนูที่ยังไม่ขึ้นโครง** เปิดหน้า "ยังไม่ได้ขึ้นโครง" (ลิงก์ไม่เสีย)
  - ฝั่งเจ้าหน้าที่: ทุกเมนูในแถบซ้ายยกเว้นข้อเสนอโครงการ (route `**`)
  - ฝั่งเว็บไซต์สาธารณะ: ทุกเมนูในแถบบนและท้ายเว็บยกเว้นหน้าแรกและเข้าสู่ระบบ (รายการ `PUBLIC_PENDING` ใน `app.routes.ts`)
- **หน้าแรกทั้งหน้าเป็นเดโม** จะออกแบบใหม่ตาม mood and tone ที่ลูกค้าเคาะ ส่วน "ผลงานเด่น" และเมนู "ผลงานทุน" "ข่าวสาร" ยังอยู่ แม้ลูกค้าตัดหน้าข่าวสารและผลงานทุนแล้ว จะเคลียร์ตอนออกแบบใหม่

---

## ลิงก์ที่ deploy

repo หลักอยู่ที่ **GitLab ของบริษัท** GitHub (`noomsakdetP/btfp-frontend`) เป็นสำเนาที่ GitLab push mirror ไปให้

| อะไร | ลิงก์ | build จาก | ใช้ทำอะไร |
| --- | --- | --- | --- |
| แอป (หน้าหุ่นจำลอง) | https://noomsakdetp.github.io/btfp-frontend/ | `main` (GitHub Actions `.github/workflows/deploy-pages.yml` ทำงานเมื่อ mirror ส่ง main มา) | เปิดหน้าจริงให้ BA ลูกค้า และ dev ดู แชร์ลิงก์ได้ไม่ต้องเข้า GitLab |
| Storybook บน GitHub Pages | https://noomsakdetp.github.io/btfp-frontend/storybook/ | `main` (workflow เดียวกับแอป) | ดู component, token และหน้าตัวอย่าง สำหรับคนนอกบริษัท |
| Storybook บน GitLab Pages | ดูที่ **Deploy > Pages** ของโปรเจกต์บน GitLab | branch หลักของ GitLab (`.gitlab-ci.yml`) | Storybook สำหรับทีมภายใน (GitLab self-hosted ต้องให้ admin เปิด Pages และมี Runner) |

---

## การทำงานกับ git

1. ทำงานใน branch ของตัวเองเสมอ แล้วเปิด **Merge Request บน GitLab** เข้า `main` **ห้าม push ตรงเข้า main**
2. **ห้าม commit หรือ merge ที่ GitHub** GitHub เป็นสำเนา mirror จาก GitLab จะเขียนทับทุกครั้ง
3. ตั้งชื่อ MR ขึ้นต้นด้วยประเภทงาน
   - `design:` งานหน้าหรือ component ตาม Figma
   - `refactor:` ปรับโค้ดโดยหน้าตาไม่เปลี่ยน
   - `docs:` เอกสาร
   - `chore:` งานดูแล repo เช่น แพ็กเกจ CI ลบของที่เลิกใช้
   - `test:` เพิ่มหรือแก้การทดสอบ
4. เมื่อชุดงานออกแบบนิ่งแล้ว ติด tag `design-YYYY-MM-DD` ที่ main (ปี ค.ศ. เช่น `design-2026-12-16`) ให้ dev ยึดตาม tag แทน main ที่ยังเปลี่ยนอยู่

```bash
git switch main && git pull
git switch -c design/portal-p02          # แตก branch ใหม่จาก main
# ... แก้งาน แล้ว commit ...
git push -u origin design/portal-p02     # แล้วเปิด MR บน GitLab

# ติด tag เมื่อชุดงานออกแบบนิ่ง (หลัง MR merge แล้ว)
git switch main && git pull
git tag design-2026-12-16
git push origin design-2026-12-16
```

tag `archive/*` ใช้เก็บงานที่เลิกใช้ไว้ย้อนดู เช่น `archive/orange-direction` (แนวสีส้มก่อนเปลี่ยนเป็นสี CI)
