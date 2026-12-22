# DESIGN.md

แนวทางการออกแบบของระบบบริหารจัดการทุน กทปส. สำหรับทีม dev และ Claude Code
แหล่งความจริงคือ Figma Library **BTFP Design System** (`JYQ4JeosgcrRkzb3RYKU8q`) แยกจากไฟล์งาน `pGyEKPXYJ054QjRLVHu2FD` สีชุด CI ของลูกค้า สรุป ณ 16 ธ.ค. 2569

- กฎการเขียนโค้ดและขั้นตอนขึ้นหน้า อยู่ใน `CLAUDE.md`
- วิธีรันและส่งต่องาน อยู่ใน `README.md`
- ไฟล์นี้ตอบว่า "หน้าตาและพฤติกรรมต้องเป็นอย่างไร"

---

## 1. หลักการ

1. **ราชการ อ่านง่าย น่าเชื่อถือ** สี CI ของลูกค้า: ฟ้า #00A0E9 นำเรื่องอารมณ์ น้ำเงิน #0066B3 สำหรับปุ่มและลิงก์ น้ำเงินเข้ม #003366 สำหรับพื้นแบรนด์ พื้นสว่าง (ค่าโหมดมืดมีใน Figma แต่โค้ดยังไม่ทำ)
2. **ข้อมูลมาก่อนการตกแต่ง** ตารางแน่น อ่านเร็ว ใช้สีเฉพาะที่สื่อความหมาย (สถานะ การกระทำ)
3. **ใช้ PrimeNG ก่อน** ปรับหน้าตาผ่าน token ไม่สร้าง component ใหม่ถ้า PrimeNG มีอยู่แล้ว
4. **ทุกอย่างกดได้ต้องไปที่ใดที่หนึ่ง** ไม่มีปุ่มหรือลิงก์ตาย

---

## 2. Foundations

### 2.1 สี

ทุกสีในโค้ดต้องมาจาก token (`src/styles/_tokens.scss` เป็น CSS variable `--p-*` และ `src/app/theme/theme-preset.ts` สำหรับ PrimeNG) ห้ามใส่รหัสสีตรง

token ใช้ prefix `--p-*` เหมือนตัวแปรของ PrimeNG ชุดสีพื้นฐานของเราจึงทับชุดสีของ PrimeNG ด้วย (ตั้งใจ) component ของ PrimeNG จะใช้สีของเราทั้งหมด เพิ่ม token ใหม่แล้วรัน `npm run check:tokens` เพื่อตรวจว่าไม่ได้ไปทับตัวแปรอื่นของ PrimeNG โดยไม่ตั้งใจ

ดูค่าทั้งหมดใน Storybook หมวด **Foundations** (สี ตัวอักษร ระยะ มุมโค้ง เงา ไอคอน) ค่าใน `_tokens.scss` ตรงกับ Figma Variables โหมด Light ชื่อตัวแปรตรงกับ code syntax ใน Figma (กด Variable ใน Dev Mode จะเห็น `var(--p-...)` เดียวกัน)

**Primitive** (Figma collection `primitives`): cyan (ฟ้า CI), blue (น้ำเงินปุ่ม), navy, teal, cool-gray, neutral (เทาเรียบ 50/100/200), red, orange, green, yellow, amber, purple, pink, teal-cyan ในโค้ดชื่อ `--p-<สี>-<ระดับ>` (cool-gray ใช้ชื่อ `gray`) ชุดที่ชื่อตรงกับ PrimeNG ตั้งใจทับ (ดู `ALLOWED` ใน `scripts/check-tokens.mjs`)

primitive ถูกซ่อนจากตัวเลือกสีใน Figma ให้ใช้ semantic เสมอ ในโค้ดก็เช่นกัน ใช้ primitive ตรง ๆ เฉพาะเมื่อไม่มี semantic ที่ตรงความหมาย

**Semantic** ที่ใช้บ่อย

| การใช้งาน | Token ใน Figma | ค่า | CSS variable |
| --- | --- | --- | --- |
| พื้นหลังหน้า | color/bg/subtle | cool-gray/50 #f8fafc | `--p-bg-subtle` |
| พื้นการ์ด | color/surface/raised | white | `--p-surface-raised` |
| พื้นฟ้าอ่อน CI | color/surface/tint | cyan/50 #eff8ff | `--p-surface-tint` |
| พื้นแบรนด์ | color/bg/brand | brand/navy #003366 | `--p-bg-brand` |
| ข้อความหลัก | color/text/primary | cool-gray/800 #1e293b | `--p-text-primary` |
| ข้อความรอง | color/text/secondary | cool-gray/600 #475569 | `--p-text-secondary` |
| ข้อความตัวอย่างในช่องกรอก | color/text/placeholder | cool-gray/500 #64748b | `--p-text-placeholder` |
| หัวข้อ | color/text/heading | navy/900 #003366 | `--p-text-heading` |
| ข้อความบนพื้นแบรนด์ | color/text/on-brand, on-brand-secondary | white, cyan/200 | `--p-text-on-brand`, `--p-text-on-brand-secondary` |
| ปุ่มหลัก | color/action/primary | blue/700 #0066b3 | `--p-action-primary` |
| ลิงก์ | color/action/link | blue/700 #0066b3 | `--p-action-link` |
| เส้นโฟกัส | color/focus-ring + focus-ring-halo | blue/700 + navy/200 | `--p-focus-ring`, `--p-focus-ring-halo` |
| เส้นการ์ด เส้นแบ่ง ตาราง | color/border/subtle | neutral/200 #e6e6e6 | `--p-border-subtle` |
| ขอบช่องกรอก | color/border/input | cool-gray/500 #64748b (4.76:1) | `--p-border-input` |
| เส้นองค์ประกอบที่ต้องเห็นชัด (Segmented Control) | color/border/default | cool-gray/300 #cbd5e1 | `--p-border-default` |
| สีแต้ม (จุด แถบ ไอคอนใหญ่ ไม่ใช้กับข้อความ) | color/accent/blue, decor/* | cyan/500 #00a0e9 | `--p-accent-blue`, `--p-decor-*` |
| เมนูซ้าย | nav/sidebar/bg | navy/900 #003366 | `--p-sidebar-bg` |
| หัวตาราง | table/header/bg | surface/tint (cyan/50) | `--p-table-header-bg` |

**Feedback** (พื้น / ตัวอักษร / เส้นขอบ): success = green 50/700/200, warning = yellow 50/800/200, danger = red 50/700/200, info = cyan 50/700/200

**Component** ที่มีใน Figma และโค้ดแล้ว: button, input, card, nav, table, tag (`--p-tag-<tone>-<soft|solid>-*`), toast (`--p-toast-<tone>-bg/-text`), ป้ายสถานะ (`--p-status-<status>-background/-border/-color`)

### 2.2 ตัวอักษร

| Style ใน Figma | ฟอนต์ | ขนาด / ระยะบรรทัด | ใช้กับ |
| --- | --- | --- | --- |
| Display/XL | IBM Plex Sans Thai Bold | 60 / 120% | Hero หน้าแรก |
| Display | IBM Plex Sans Thai Bold | 40 / 135% | หัวข้อใหญ่หน้า public |
| H1 | IBM Plex Sans Thai Bold | 32 / 135% | หัวหน้า public |
| H2 | IBM Plex Sans Thai SemiBold | 24 / 135% | หัวหน้าระบบหลังบ้าน |
| H3 | IBM Plex Sans Thai SemiBold | 20 / 135% | หัว Drawer, Modal, การ์ด |
| H4 | IBM Plex Sans Thai SemiBold | 18 / 135% | หัวข้อย่อย |
| Body/L | Sarabun Regular | 18 / 160% | เนื้อหายาว หน้า public |
| Body | Sarabun Regular | 16 / 160% | เนื้อหาทั่วไป เมนู |
| Body/Medium | Sarabun Medium | 16 / 160% | ป้ายกำกับที่ต้องเน้น |
| Body/S | Sarabun Regular | 14 / 160% | ฟอร์ม คำอธิบาย |
| Body/S Medium | Sarabun Medium | 14 / 160% | ป้ายชื่อช่องกรอก |
| Table | Sarabun Regular | 14 / 150% | ข้อมูลในตาราง |
| Caption | Sarabun Regular | 12 / 150% | ข้อความช่วย หมายเหตุ |

ใช้ในโค้ดเป็น class `.p-text-<ชื่อ>` เช่น `.p-text-h2` `.p-text-body-s-medium` `.p-text-caption` (อยู่ใน `src/styles/_typography.scss`)

Text Style ใน Figma ผูกกับ Variable (ชนิดตัวอักษร ขนาด น้ำหนัก) ชุดเดียวกับ token ในโค้ด

- primitives: `font/family/*` `font/size/12` ถึง `60` `font/weight/regular|medium|semibold|bold` = `--p-font-family-*` `--p-font-size-*` `--p-font-weight-*`
- semantic: `font/family/heading|body` = `--p-font-heading` `--p-font-body`, `typography/<ชื่อ>/size|weight` = `--p-typography-<ชื่อ>-size|weight`
- ระยะบรรทัดไม่มี Variable ใน Figma (Variable รับได้แค่ px แต่ระบบใช้ %) โค้ดใช้ `--p-line-height-heading` 1.35 `-body` 1.6 `-compact` 1.5 `-display-xl` 1.2
- CSS ของ component ใช้ token ชั้น semantic ห้ามใส่ px ตรง ๆ ยกเว้นขนาดที่ Figma ใส่ค่าตรงไว้ (Hero 30/56px, ป้ายรองใน Drawer 13px)

ฟอนต์โหลดจาก `@fontsource` ในโปรเจกต์ ไม่เรียกจาก Google Fonts (ใช้ได้ในเครือข่ายปิด) IBM Plex Sans Thai โหลดน้ำหนัก 500 600 700 Sarabun โหลด 400 500 600

### 2.3 ระยะห่าง มุมโค้ง ขนาด เงา

| กลุ่ม | ค่า |
| --- | --- |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64 px (xs 4, sm 8, md 16, lg 24, xl 32, 2xl 48, 3xl 64) |
| Radius | input/tag 4, button/inner 8, card/modal 12, card-lg 16, full 9999 px |
| ความสูงช่องกรอกและปุ่ม | S 32, M 40, L 48 px (ค่าเริ่มต้น M) |
| แถวตาราง | 56 px (หัวตาราง 44 px) |
| Sidebar / TopBar | กว้าง 264 px / สูง 64 px |
| Elevation/01 | 0 1px 3px rgba(9,42,72,0.08) การ์ด |
| Elevation/02 | 0 4px 12px -2px rgba(9,42,72,0.10) dropdown, popover |
| Elevation/03 | 0 12px 28px -6px rgba(9,42,72,0.14) modal, drawer |

### 2.4 Grid และ Responsive

| จอ | Breakpoint (Tailwind) | Grid ใน Figma |
| --- | --- | --- |
| มือถือ | ต่ำกว่า sm 640 | 4 คอลัมน์ gutter 16 ขอบ 16 |
| แท็บเล็ต | md 768, lg 1024 | 8 คอลัมน์ gutter 24 |
| โน้ตบุ๊ก | xl 1280, wide 1440 | 12 คอลัมน์ gutter 24 |
| เดสก์ท็อป | 2xl 1536 ขึ้นไป (Figma ออกแบบที่ 1920) | 12 คอลัมน์ gutter 24 |

ขนาดเฟรมใน Figma: ออกแบบที่ 1920x1080 กว้าง 1920 คงที่ ความสูงยืดตามความยาวเนื้อหา ตอนนี้ยังไม่ทำเฟรม 1440, 1024, 390 ใน Figma (ฝั่งโค้ดยังทดสอบทุกขนาดตาม `CLAUDE.md`)

กฎ Responsive
- จอเดสก์ท็อปต้องหน้าตาตรงกับ Figma กลุ่มที่ Figma วางแถวเดียว (เช่น การ์ด KPI) ให้คงแถวเดียวแล้วเลื่อนซ้ายขวาเมื่อจอแคบ ห้ามตัดแถว
- ต่ำกว่า 1024 px เมนูซ้ายซ่อน เปิดด้วยปุ่มเมนูบน TopBar
- ตารางกว้างคงที่ตาม Figma เลื่อนซ้ายขวาบนจอแคบ ไม่ยุบเป็นการ์ด
- Drawer กว้าง 480 px บนจอ 640 ขึ้นไป เต็มจอบนมือถือ
- ชั้นทับหลัง Drawer, Dialog และป๊อปอัปยืนยัน ใช้ `--p-overlay-mask` (พื้นเข้มของระบบ `--p-bg-inverse` โปร่ง 55% ตรงกับ scrim ใน Figma ที่ผูก color/bg/inverse) ตั้งไว้ใน preset แล้ว

### 2.5 ไอคอน

มีสองชุด สีตามข้อความรอบข้างทั้งคู่ ขนาด 16, 20, 24 px

ลูกศรลงและลูกศรขึ้น `pi-chevron-down` `pi-chevron-up` ใช้ขนาด 16 ทุกที่ (ช่องเลือก ปุ่มเมนู หัว accordion) ไอคอนในช่องกรอกทุกแบบ (ค้นหา ปฏิทิน ลูกศร วงหมุนตอนโหลด) ก็ใช้ 16 ยกเว้นปุ่มลบในชิป 14 ไอคอน svg ของ PrimeNG ตั้งเป็น 16 ไว้ใน `src/styles/_base.scss` แล้ว

| ชุด | ใน Figma | ในโค้ด | ใช้เมื่อ |
| --- | --- | --- | --- |
| **PrimeIcons 7.0.0** (313 ตัว สัญญาอนุญาต MIT) | `pi-<ชื่อ>` เลือก size 16/20/24 | `<i class="pi pi-<ชื่อ>"></i>` ขนาดใช้ Tailwind `text-base` (16) `text-xl` (20) `text-2xl` (24) | ใช้ก่อนเสมอ ค้นชื่อที่ https://primeng.org/icons |
| **Icon กลาง** (26 ตัว วาดให้เข้ากับ PrimeIcons เส้นหนา 1.5) | `icon/<หมวด>/<ชื่อ>` | `<p-ui-icon name="<ชื่อ>" size="16" />` | เฉพาะตัวที่ PrimeIcons ไม่มี เช่น bold, italic, radio-tower, milestone |

ห้ามอัปเกรด `primeicons` เป็นเวอร์ชัน 8 ขึ้นไป (เป็นสัญญาอนุญาตเชิงพาณิชย์) ใน `package.json` ล็อกไว้ที่ `7.0.0`

ขนาดอื่นตาม Figma (14, 18, 22) หรือชื่อไอคอนที่ส่งผ่าน input ของ component ใช้ `<p-ui-icon name="pi-<ชื่อ>" size="18" />` ไอคอนทุกตัวในโค้ดตรงกับ Figma แล้ว ไม่มีชุดไอคอนอื่น

---

## 3. Components: Figma กับโค้ด

สถานะ: **ทำแล้ว** = มีในโปรเจกต์ ใช้ได้เลย / **PrimeNG** = ใช้ของ PrimeNG ตรง ๆ ปรับผ่าน preset / **ต้องทำ** = ยังไม่มีในโค้ด

ของแต่ละแบบอยู่ที่ไหน
- **PrimeNG มี ปรับแค่ธีม:** ปรับที่ preset หน้า Storybook อยู่ในหมวด PrimeNG (ธีม กทปส.) ไม่มี story แยก
- **PrimeNG มี แต่เราเพิ่มความสามารถ:** ใช้ tag ของ PrimeNG ตรง ๆ แล้วเติมด้วย directive เช่น `<p-drawer>` หน้า Storybook อยู่ในหมวด PrimeNG พร้อมตัวอย่างเฉพาะส่วนที่เพิ่ม ห้ามสร้าง component ครอบที่ชื่อซ้ำกับ PrimeNG
- **PrimeNG ไม่มี:** สร้าง `p-*` อยู่ในหมวด Components ของ Storybook

### 3.1 พื้นฐาน

| Figma | ในโค้ด | สถานะ | หมายเหตุ |
| --- | --- | --- | --- |
| Actions/Button | `p-button` | PrimeNG | primary = ค่าเริ่มต้น, secondary = `outlined severity="secondary"` (พื้นขาว เส้น border/strong ข้อความ action/secondary), tertiary = `text`, danger = `severity="danger"` (พื้นแดงอ่อนตาม Figma ไม่ใช่แดงทึบ) Size S = `size="small"` 32px, M 40px, L = `size="large"` 48px ดู Storybook หมวด PrimeNG (ธีม กทปส.) |
| Actions/IconButton | `p-button` + `<ng-template #icon><p-ui-icon /></ng-template>` | PrimeNG | ไอคอนต้องอยู่ใน `#icon` จึงได้ 32/40/48 ตาม Figma ต้องใส่ `ariaLabel` และ `pTooltip` เสมอ ghost = `text` |
| Actions/Export Menu Button | `p-export-button` | ทำแล้ว | ใช้ตัวเดียวทั้งระบบ ตัวเลือก Excel, PDF, CSV |
| Forms/TextInput | `input pInputText` | PrimeNG | สูง 40 ขอบซ้ายขวา 16 ตัวอักษร 16 ครอบด้วย `.p-field` + `.p-required` `.p-field__helper` `.p-field__error` |
| Forms/Textarea | `textarea pTextarea` | PrimeNG | |
| Forms/Select | `p-select` | PrimeNG | |
| Forms/MultiSelect | `p-multiselect` | PrimeNG | `display="chip"` |
| Forms/Autocomplete | `p-autocomplete` | PrimeNG | |
| Forms/DatePicker | `p-datepicker` จากแพ็กเกจ `primeng-buddhist-year-datepicker` + `DatePickerDefaults` | ทำแล้ว | แสดงแบบ 1 ม.ค. 2569 (พ.ศ.) เก็บ ค.ศ. Mode month = `view="month"` (ม.ค. 2569) month-range = `view="month" selectionMode="range"` error = `invalid` แผงปฏิทินกว้าง 280px ตาม Figma DatePicker Panel |
| Forms/CurrencyInput | `p-inputgroup` + `p-inputnumber inputStyleClass="p-input-money"` + "THB" | PrimeNG | ทศนิยม 2 ตำแหน่ง ตัวเลขชิดขวา หน้าหุ่นจำลองใช้ `<input pInputText class="p-input-money">` |
| Forms/OtpInput | `p-inputotp` | PrimeNG | |
| Forms/SearchField | `p-iconfield` + `p-inputicon` + `pInputText` | PrimeNG | |
| Forms/Checkbox | `p-checkbox` (หน้าหุ่นจำลองใช้ `.p-native-checkbox`) | PrimeNG | 24px |
| Forms/Radio | `p-radiobutton` | PrimeNG | 24px |
| Forms/Toggle | `p-toggleswitch` | PrimeNG | 44x24 ตอนปิดพื้นขาวปุ่มเทา |
| Forms/Segmented Control | `p-selectbutton` | PrimeNG | ปรับแล้ว (preset + `src/styles/_segmented.scss`) |
| DataDisplay/Tag | `p-tag` / `p-chip` | PrimeNG | Tone secondary = `severity="secondary"` มุม 8 (`radius/tag`) มีเส้นขอบ สี soft มาจาก `--p-tag-*` Tone purple/pink/cyan/orange ยังไม่มี severity ใน PrimeNG ตัวกรองที่ใช้อยู่ใช้ `p-chip removable` + `<ng-template #removeicon><p-ui-icon name="x" size="14" /></ng-template>` |
| DataDisplay/Avatar | `p-avatar` | PrimeNG | S 32 = ค่าเริ่มต้น, M 40 = `size="large"`, L 48 = `size="xlarge"` |
| Feedback/Tooltip | `pTooltip` | PrimeNG | พื้น bg/inverse (navy/900) ตัวอักษร 12 |
| Navigation/Breadcrumb | HTML ในหน้า | ทำแล้ว | `p-breadcrumb` ต้องใช้ข้อมูลแบบ binding จึงไม่ใช้ในหน้าหุ่นจำลอง |
| Navigation/Tabs | `p-tabs` | PrimeNG | ตัวอักษร 16 แท็บที่เลือก Medium action/primary (blue/700) เส้นใต้ 3px |
| Navigation/Pagination | `p-paginator` | PrimeNG | ปุ่ม 32 มุม 8 |
| Navigation/Sidebar, NavItem, NavSubItem | `p-sidebar` | ทำแล้ว (เจ้าหน้าที่) | ผู้บริหารและผู้ดูแลระบบยังไม่ทำ, NavSubItem ยังไม่ทำ |
| Navigation/TopBar | `p-topbar`, `p-public-topbar` | ทำแล้ว (back-office, front-office-guest) | front-office หลังเข้าสู่ระบบและแบบมือถือยังไม่ทำ |
| Brand/Logo | `public/brand/logo-nbtc.png`, `logo-btfp.png` | ทำแล้ว | ดึงจาก Figma (PNG 4 เท่า) ถ้าได้ SVG ต้นฉบับให้แทนที่ |

### 3.2 Domain (เฉพาะระบบนี้)

| Figma | ในโค้ด | สถานะ | หมายเหตุ |
| --- | --- | --- | --- |
| Domain/Status Badge | `p-status-tag` | ทำแล้ว | ครบ 14 สถานะ ใส่ `status="review"` ได้สี ไอคอน ข้อความตาม Figma ดูข้อ 4 |
| Domain/KPI Stat Card | `p-kpi-card` | ทำแล้ว | Tone และ Trend ยังไม่ทำ ใน Figma Trend=neutral ไม่มีไอคอนหน้าข้อความรอง (เอาไอคอนขีดออก 16 ธ.ค. 2569) up/down มีไอคอนแนวโน้ม |
| Domain/Table Header Cell, Table Cell, Data Table | `.p-simple-table` ใน `src/styles/_table.scss` + `__money` (จำนวนเงิน ชิดขวา) `__check` `__actions` `__2line` (ต่อ API ใช้ `p-table` หรือ `@for`) | ทำแล้ว | แถว 56 px บรรทัดเดียว Storybook: Components/Data Display/Table ยังไม่มี Sort, skeleton |
| Feedback/Progress Bar, Feedback/Loading Spinner | `p-progressbar` `p-progressspinner` (สีใน preset) + `p-route-progress` ใน `app.ts` | ทำแล้ว | โหลดหน้าและ API ใช้ ngx-ui-loader ตามค่าที่ BA เลือก (`BTFP_LOADER_CONFIG`): สีจาก token `--p-loading-*` (ผูก `--p-action-primary` `--p-bg-inverse` `--p-text-inverse`) เปลี่ยนเมนูแถบบน 3px + ชั้นทับพื้นเข้มเบลอ + แท่งเด้งกลางจอ แสดงอย่างน้อย 300 ms เรียก API ไม่ใช้ตัวโหลดกลาง แสดงที่ component (`<p-button loading>`, แถว `p-skeleton`) |
| Domain/Table Row Actions | `p-row-actions` | ทำแล้ว | ดู แก้ไข ลบ ลบต้องยืนยัน |
| Domain/Empty State | `p-empty-state` | ทำแล้ว | 4 แบบ: general, no-results, no-files, error |
| Domain/Modal | `p-dialog` | ต้องทำ | Size S/M/L ห้ามใช้กับฟอร์มเนื้อหา |
| Domain/Toast | `p-toast` | ต้องทำ | |
| Domain/Alert Banner | `p-message` | ต้องทำ | |
| Domain/Save Draft Action Bar | `p-save-draft-bar` | ต้องทำ | แถบล่างของหน้าฟอร์มทุกหน้า |
| Domain/Record Header | `p-record-header` | ต้องทำ | หัวหน้าของคำขอหรือโครงการหนึ่งรายการ ใช้หน้ากรอกแบบคำขอทุกประเภททุน หน้าตรวจสอบก่อนยื่น และหน้ารายละเอียดจากโครงการของฉัน: ชื่อ H2 + `p-status-tag`, meta (ประเภททุน, meta 2 TOR ย่อย/เลขที่คำขอ/สัญญา, meta 3 วันปิดรับ/ระยะเวลาโครงการ) ปุ่มหลัก + ปุ่มรองขวา กว้าง 1600 หน้าเป็นคนวางในแถบพื้น bg/default |
| Navigation/Page Header | `p-page-header` | ต้องทำ | หัวของหน้ารายการหรือหน้าทั่วไป เช่น โครงการของฉัน ข้อเสนอโครงการ: ชื่อหน้า H2 + คำอธิบาย Body/S ปุ่มหลัก + ปุ่มรองขวา (ปิดเป็นค่าเริ่มต้น) กว้าง 1600 วางในแถบพื้น bg/default ต่อจาก breadcrumb-area ถ้าเป็นคำขอหรือโครงการหนึ่งรายการใช้ Domain/Record Header |
| Domain/Workflow Stepper, Stepper Step | `p-stepper` หรือ `p-workflow-stepper` | ต้องทำ | มีสถานะ returned / blocked ที่ PrimeNG ไม่มี |
| Domain/Form Section Tab | `p-form-section-tab` | ต้องทำ | สถานะ done / partial / todo / error |
| Domain/File Uploader, File Item | `p-fileupload` + `p-file-item` | ต้องทำ | |
| Domain/Budget Line-item Editor, Table Input Cell | `p-budget-editor` | ต้องทำ | ตารางกรอกงบประมาณ |
| Domain/Rich Text Field | `p-editor` | ต้องทำ | |
| Domain/Status History Timeline | `p-timeline` | ต้องทำ | |
| Domain/Notification Item | `p-notification-item` | ต้องทำ | |
| Domain/Address Fields | `p-address-fields` | ต้องทำ | จังหวัด อำเภอ ตำบล รหัสไปรษณีย์ |
| Domain/Grant Call Card | `p-grant-call-card` | ทำแล้ว | state: open / closing-soon / closed |
| Domain/Hero Banner | `p-hero-banner` + `p-hero-slide` | ทำแล้ว | เลื่อนเองทุก 4 วินาที ลูกศร จุด ปัด รูปเดียวทั้งคอมพิวเตอร์และมือถือ (1920x720 มือถือครอปช่วงกลาง) รูปห้ามมีตัวหนังสือ ข้อความเป็น HTML ใส่ `overlay` + `tag` (กฎ CT-01) |
| Domain/Proposal Card, Grant Cover | `p-*` | ต้องทำ | ฝั่งผู้ขอรับทุน |
| Public/Section Header | `p-section-header` | ทำแล้ว | theme light / dark |
| Public/Process Step | `p-process-step` | ทำแล้ว | |
| Public/Project Showcase Card | `p-showcase-card` | ทำแล้ว | |
| Public/Project Result Card | | ลบแล้ว | ลูกค้าตัดหน้าผลงานทุน ลบออกจากหน้าแรกและโค้ด 16 ธ.ค. 2569 |
| Public/News Card | | ลบแล้ว | ลูกค้าตัดหน้าข่าวสาร ลบออกจากหน้าแรกและโค้ด 16 ธ.ค. 2569 |
| Public/Accordion Item | `<details>` ในหน้า | ทำแล้ว | หน้าหุ่นจำลองใช้ HTML ล้วน ต่อ API แล้วใช้ `p-accordion` ได้ |
| Public/CTA Banner, Footer, Cookie Consent | ในหน้าแรก, `p-public-footer`, `p-public-layout` | ทำแล้ว | |
| Public/Objective Card, Announcement Bar, Utility Bar | | ต้องทำ | |
| Drawer (ใน Figma วาดในหน้า B-20.2) | `p-drawer` + `DrawerDefaults` | ทำแล้ว | ตั้งค่าตามระบบ เปิดค้างด้วย attribute `open` ได้ |
| Domain/Call Status | | ต้องทำ | จุดสถานะการเปิดรับทุน 5 ค่า: open, upcoming, closed, closing-soon, closing-today (CI ธ.ค. 2569) |
| Domain/Deadline Badge | | ต้องทำ | กล่องวันปิดรับ สถานะเดียวกับ Call Status |
| Domain/Grant Card List | | ต้องทำ | การ์ดประกาศทุนแนวนอนในหน้าแรก State default/hover/focus |
| Domain/Grant Card Grid | | ต้องทำ | การ์ดประกาศทุนแบบมีภาพ 16:9 รอ stakeholder เลือกระหว่าง List กับ Grid |
| Public/Site Header, Public/Site Footer | | ต้องทำ | หัวและท้ายเว็บสาธารณะ 3 ชั้นตามเว็บเดิม กทปส. ใช้แทน `p-public-topbar`, `p-public-footer` เมื่อย้ายหน้า |
| Navigation/System Navbar, System Footer | | ต้องทำ | หัวและท้ายระบบหลังเข้าสู่ระบบ โลโก้ กทปส. แนวนอน (ภาพชั่วคราว รอ vector) |
| Brand/Supergraphic, Brand/Decor Edge Lines | | ต้องทำ | ลายกราฟิก CI SG-01/02/03 และเส้นขอบซ้ายบนพื้นน้ำเงิน |

---

## 4. สถานะ (Status Badge)

ป้ายสถานะมี 14 สถานะ ใช้ `<p-status-tag status="..." />` อย่างเดียว ได้สี ไอคอน และข้อความตาม Figma ไม่ต้องเลือกสีเอง ค่าทั้งหมดอยู่ที่ `BTFP_STATUS` ใน `status-tag.ts`

ไอคอนตรงกับ Figma Library (Domain/Status Badge) ตรวจแล้ว 16 ธ.ค. 2569 และมีเทสต์ใน `status-tag.spec.ts` คุมให้ตรงกับ `BTFP_STATUS`

ขนาดตาม Figma: สูง 32 มุมมน ขอบซ้ายขวา 8 ไอคอน 16 Sarabun Medium 14 สีพื้น /50 เส้นขอบ /200 ตัวอักษร /700 (yellow ใช้ /800)

| สถานะ (Figma variant) | `status=` | ข้อความ | สี | ไอคอน |
| --- | --- | --- | --- | --- |
| Draft | `draft` | ฉบับร่าง | cool-gray | `pi-pencil` |
| Send | `send` | ส่งแล้ว รอการตรวจสอบ | blue (info) | `pi-send` |
| Review | `review` | รอการพิจารณา | navy | `pi-hourglass` |
| Suspend | `suspend` | ไม่ผ่าน รอแก้ไข | yellow (warn) | `pi-replay` |
| Docs Incomplete | `docs-incomplete` | เอกสารไม่ครบ รอแก้ไข | yellow (warn) | `pi-exclamation-circle` |
| Not Qualified | `not-qualified` | ไม่ผ่านคุณสมบัติ | red (danger) | `pi-ban` |
| Reject | `reject` | ไม่อนุมัติ | red (danger) | `pi-times-circle` |
| Passed Check | `passed-check` | ผ่านการตรวจสอบ | teal | `pi-check-circle` |
| Board | `board` | ผ่านความเห็นชอบ เสนอบอร์ด กสทช. | teal | `pi-building-columns` |
| Submitted | `submitted` | อนุมัติ | green (success) | `pi-check-circle` |
| In Progress | `in-progress` | ดำเนินโครงการ | teal | `pi-list-check` |
| Awaiting Disbursement | `awaiting-disbursement` | รอเบิกจ่าย | navy | `pi-wallet` |
| Delayed | `delayed` | ล่าช้า | orange | `pi-calendar-clock` |
| Closed | `closed` | ปิดโครงการ | cool-gray | `clipboard-check` (Icon กลาง icon/workflow/clipboard-check) |

---

## 5. รูปแบบที่ใช้ซ้ำ (Patterns)

### หน้ารายการ (เช่น B-20)
ลำดับจากบนลงล่าง: Breadcrumb, หัวหน้า + ปุ่ม (รายงาน, ส่งออก), แท็บกลุ่มข้อมูล, การ์ด KPI (กดเพื่อกรอง), การ์ดตาราง (ตัวกรอง, ตัวกรองที่ใช้อยู่, แถบจัดการรายการที่เลือก, ตาราง, แบ่งหน้า)

### ตาราง
- แถวสูง 56 px ข้อความบรรทัดเดียว ยาวเกินตัดด้วย "..." และใส่ `title` ให้อ่านเต็ม
- ชิดขวาเฉพาะจำนวนเงิน (ทศนิยม 2 ตำแหน่ง มีจุลภาคหลักพัน) ตัวเลขอื่น เช่น จำนวนราย ร้อยละ คะแนน จำนวนวัน ชิดซ้ายเหมือนข้อความ
- ช่องกรอกจำนวนเงินก็ชิดขวาเหมือนกัน (`.p-input-money`) ช่องกรอกตัวเลขอื่นชิดซ้าย
- คอลัมน์สุดท้ายเป็นปุ่มจัดการ เรียง ดู แก้ไข ลบ
- เลือกหลายแถวแล้วแถบจัดการรายการที่เลือกจะแสดงจำนวนและปุ่มทำทีละหลายรายการ
- ไม่มีข้อมูลแสดง Empty State ตามกรณี (ยังไม่มีข้อมูล / ค้นหาไม่พบ / โหลดไม่สำเร็จ) แทนตาราง

### ตัวกรอง
- ตัวกรองหลัก 4 ถึง 5 ช่องอยู่บนตาราง ตัวกรองที่ใช้น้อยอยู่ใน Drawer "ตัวกรองเพิ่มเติม (จำนวน)"
- ตัวกรองที่ใช้อยู่แสดงเป็น chip ลบทีละอันได้ และมี "ล้างทั้งหมด"

### ฟอร์มเนื้อหา
- ใช้หน้าเต็ม ไม่ใช้ Modal
- มีแถบบันทึกฉบับร่างด้านล่าง (Save Draft Action Bar)
- ฟอร์มยาวแบ่งเป็นแท็บส่วน (Form Section Tab) บอกสถานะกรอกครบหรือไม่

### ลงทะเบียนและเข้าสู่ระบบ (ผู้ขอรับทุน)
- ลงทะเบียน 3 ขั้น: (1) กรอกข้อมูลบัญชี (2) ยืนยันตัวตน (3) เปิดใช้งานบัญชีสำเร็จ แล้วเข้าสู่ระบบได้ทันที
- ผู้ขอรับทุนไม่ต้องรอเจ้าหน้าที่อนุมัติบัญชี Auto Approve ใช้กับบัญชีเจ้าหน้าที่เท่านั้น หน้า "รอเจ้าหน้าที่อนุมัติบัญชี" (F-18 เดิม) เลิกใช้
- วิธียืนยันตัวตนยังไม่สรุปตาม TOR มีสองทางเลือกใน Figma (Theme Design แบบ A: Corporate Curve)
  - รหัส OTP 6 หลักทางอีเมล (Forms/OtpInput) ส่งใหม่ได้หลังนับถอยหลัง แก้ไขอีเมลได้
  - Google Authenticator: ตั้งค่าด้วย QR หรือคีย์ กรอกรหัส 6 หลัก แล้วบันทึกรหัสสำรอง 10 รหัส (ใช้ได้รหัสละครั้ง) ตอนเข้าสู่ระบบมี "จดจำอุปกรณ์นี้ 30 วัน" ใช้รหัสสำรอง หรือรับรหัสทางอีเมลแทน
- ยังไม่ต้องขึ้นโค้ดหน้ายืนยันตัวตนจนกว่าจะสรุปวิธี

### Portal ผู้ขอรับทุน (กำลังเลือกแนวทาง)
- ชุดสำรวจ P02-A ถึง P02-D ใน Theme Design: Action-first (รายการงานที่ต้องทำ) หรือ Analytics-first (กราฟข้อเสนอตามปีงบประมาณ) คู่กับมุมมองตารางหรือการ์ด ใช้ค้นหา ตัวกรอง การเรียง แบ่งหน้าชุดเดียวกัน และ P02-E, E.1 สำหรับผู้ใช้ใหม่
- ความคืบหน้าตาม Workflow แสดงเป็นแถบ 5 ช่องตาม 5 ขั้นเดิม ช่องสีเตือน = ส่งกลับแก้ไข
- การ์ดประกาศทุนใน Portal ใช้ Domain/Grant Card Grid แบบไม่มีภาพปก
- ยังไม่ขึ้นโค้ดจนกว่าจะเลือกแนวทาง

### การลบ
ต้องมีป๊อปอัปยืนยันทุกครั้ง หัวข้อ "ยืนยันการลบ" บอกชื่อรายการและว่ากู้คืนไม่ได้ ปุ่ม "ลบ" สีแดง "ยกเลิก" แบบ outlined

### การส่งออก
ใช้ `p-export-button` เท่านั้น ตัวเลือก Excel (.xlsx), PDF (.pdf), CSV (.csv) ส่งออกจากแถวที่เลือกใช้ปุ่ม "ส่งออกที่เลือก" ในแถบจัดการ

### วันที่และตัวเลข
- วันที่แสดงแบบราชการ เช่น 1 ม.ค. 2569 (วันไม่มี 0 นำหน้า เดือนย่อ ปี พ.ศ.) ช่วงวันที่เขียนเต็มทั้งสองฝั่ง เช่น 1 ก.ย. 2569 - 30 ก.ย. 2569 เก็บและส่ง API เป็น ค.ศ.
- ปีงบประมาณใช้ พ.ศ. 4 หลัก
- เงินแสดงทศนิยม 2 ตำแหน่ง หน่วย บาท หรือ THB

---

## 6. ข้อความบนหน้าจอ

- ภาษาไทยทางการแต่เข้าใจง่าย
- ห้ามใช้ "—" และ "•" แยกด้วยเว้นวรรค ทวิภาค หรือขึ้นบรรทัดใหม่
- ห้ามแสดงรหัสหน้าจอ (B-20, B-13 ฯลฯ) ให้ผู้ใช้เห็น
- ปุ่มใช้คำกริยา เช่น "บันทึกฉบับร่าง" "ใช้ตัวกรอง" "มอบหมายเจ้าหน้าที่"

---

## 7. การเข้าถึง (Accessibility)

- ปุ่มที่มีแต่ไอคอนต้องมี `ariaLabel`
- ช่องกรอกทุกช่องมี `<label for>` ผูกกับ `inputId`
- กดแป้นพิมพ์ได้ทุกปุ่ม เส้นโฟกัส 2 px สี focus-ring (blue/700) และวงนอก focus-ring-halo (navy/200)
- สีไม่ใช่สิ่งเดียวที่บอกสถานะ ป้ายสถานะมีข้อความและไอคอนเสมอ

---

## 8. เมื่อ Figma เปลี่ยน

1. แก้ใน Figma ก่อนเสมอ
2. อัปเดต `src/styles/_tokens.scss` และ `src/app/theme/theme-preset.ts` ให้ค่าตรงกัน
3. ถ้าเป็น component ใหม่ เพิ่มแถวในข้อ 3 ของไฟล์นี้
4. เปิด Storybook เช็กว่า component ที่ใช้ token นั้นยังถูกต้อง
