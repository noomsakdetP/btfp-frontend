# CLAUDE.md

คำแนะนำสำหรับ Claude Code เวลาทำงานใน repo นี้ ตอบผู้ใช้เป็นภาษาไทย

## โปรเจกต์

Front-end ของระบบบริหารจัดการทุน กทปส. (สำนักงาน กสทช.) สร้างจากงานออกแบบใน Figma
Angular 21 (standalone, zoneless) + PrimeNG 21 (styled mode, preset) + Tailwind CSS 4 (`tailwindcss-primeui`) + Storybook 10 (`@storybook/angular-vite`)

## คำสั่ง

```bash
npm ci                    # ติดตั้งแพ็กเกจตาม lock file (หลัง clone, pull, สลับ branch) ห้ามใช้ npm install ถ้าไม่ได้ตั้งใจเพิ่มแพ็กเกจ
npm start                 # dev server :4200
npm run build             # ต้องผ่านก่อนบอกว่างานเสร็จ
npm run storybook         # :6006
npm run build-storybook   # ต้องผ่านก่อนบอกว่างานเสร็จ
npm run check:tokens      # ต้องผ่านเมื่อเพิ่ม/เปลี่ยน token หรืออัปเกรด PrimeNG
npm run check:contracts   # ตรวจหน้าใน src/app/pages ตาม contracts/ (CI รันทุก MR) ระบุไฟล์ได้ npm run check:contracts -- src/app/pages/<เมนู>
npm run check:figma       # เทียบ contracts/ กับ snapshot ของ Figma library (CI รันทุก MR) วิธีอ่าน snapshot ใหม่ดู contracts/FIGMA-CHECK.md
npm test -- --watch=false # ต้องผ่านก่อนบอกว่างานเสร็จ (Vitest + jsdom ผ่าน @angular/build:unit-test)
```

**เทสต์** อยู่ข้างไฟล์ชื่อ `*.spec.ts` (ตอนนี้มีที่ `shared/ui/` row-actions, status-tag, icon, empty-state, export-button, datepicker)
- component กลาง `p-*` ที่มี logic ต้องมีเทสต์ แก้ logic แล้วเพิ่มหรือแก้เทสต์ให้ตรง ตัวที่เป็นแค่ markup ไม่ต้องมี
- กฎของระบบที่เทสต์คุมไว้ เช่น ลำดับปุ่ม ดู แก้ไข ลบ, ลบต้องยืนยันก่อน, 14 สถานะตาม `BTFP_STATUS` ถ้าเทสต์ไม่ผ่านให้แก้โค้ด ห้ามแก้เทสต์ให้ผ่านโดยไม่ถามผู้ใช้
- GitLab CI (job `test` ใน `.gitlab-ci.yml`) รัน `npm test -- --watch=false` และ `npm run build` ทุก MR

เครื่อง Windows ของบริษัทบล็อก PowerShell script ให้รัน npm ผ่าน cmd

## เอกสารที่ต้องอ่านก่อนทำงาน

- `DESIGN.md` แนวทางการออกแบบ: token, ตัวอักษร, ตาราง Figma กับ component ในโค้ด (สถานะทำแล้ว/ต้องทำ), ข้อความสถานะ 14 แบบ, รูปแบบหน้า
  ทำ component ใหม่หรือแก้ token เสร็จแล้วให้อัปเดตตารางใน DESIGN.md ด้วย

## Figma

- Library **BTFP Design System** `JYQ4JeosgcrRkzb3RYKU8q` แหล่งความจริงของ component, token และไอคอน (หน้า Foundations `3005:5529`, Icons `3005:5530`, Core Components `3005:5531`, Domain Components `3005:5532`, Public และ Navigation `3005:5533`, Brand `3005:5534`, Patterns `3005:5535`)
- ไฟล์งาน `pGyEKPXYJ054QjRLVHu2FD` เก็บหน้าจอ
- หน้าในไฟล์งาน: Design System `0:1` (ชุดเดิมก่อนแยก library), Front-end `32:1388` (ผู้ขอรับทุน), Back-end `60:7994` (เจ้าหน้าที่/ผู้บริหาร/admin), Mobile App `476:25411`
- หน้าที่ทำแล้ว ดูตาราง "หน้าที่ทำแล้ว" ด้านล่าง
- รหัสหน้าจอ (ชื่อเฟรม): F- ฝั่งผู้ขอรับทุน, B- หลังบ้าน, M- แอปมือถือ เลขเรียงตามลำดับใน Site Tree ป๊อปอัปและหน้าสถานะใช้เลขย่อยของหน้าหลัก (เช่น B-20.2 Drawer ของ B-20) เฟรมที่เลิกใช้ขึ้นต้นด้วย [เดิม] ไม่มีรหัส
  ชื่อเฟรมรูปแบบ `รหัส เรื่อง: หน้าจอหรือสถานะ` ห้ามใช้ "—" ในชื่อ
- รูปภาพจาก Figma ดาวน์โหลดตรงไม่ได้ วิธีที่ใช้: สร้างหน้าชั่วคราวใน Figma ก๊อปเฉพาะรูปไปวาง แคปภาพ ตัดเป็นไฟล์ แล้วลบหน้าชั่วคราวทิ้ง เก็บใน `public/images/<หน้า>/`
- เวลาขึ้นหน้าใหม่ ใช้ Figma MCP อ่าน frame (get_metadata / get_design_context / get_screenshot) แล้วแปลงเป็นโค้ดตามกฎด้านล่าง โค้ดที่ Figma ให้มาเป็นแค่ตัวอ้างอิง ห้ามวางตรง ๆ

## หน้าที่ทำแล้ว

| หน้า | URL | Figma | Layout | ไฟล์ |
| --- | --- | --- | --- | --- |
| F-01 หน้าแรกสาธารณะ | `/` | `50:6410` | `p-public-layout` | `pages/public/landing/` |
| F-10 เข้าสู่ระบบ ขั้นที่ 1: อีเมลหรือเบอร์มือถือ | `/login` | `42:9007` | เต็มจอ ไม่มี layout (ลิงก์จากปุ่ม "เข้าสู่ระบบ" ในแถบบนของหน้าแรก) | `pages/auth/login/` |
| B-20 ข้อเสนอโครงการ (เจ้าหน้าที่) | `/proposals` | `60:7997` | `p-staff-layout` | `pages/proposals/proposal-list/` |
| B-20.2 ตัวกรองเพิ่มเติม (Drawer) | `/proposals/filters` | `479:132339` | route ลูกของ B-20 | `pages/proposals/proposal-filter-drawer/` |
| B-20.3 ยังไม่มีข้อมูล | `/proposals/empty` | `480:66623` | `p-staff-layout` | `pages/proposals/proposal-list-empty/` |
| เมนูหน้าบ้านที่ยังไม่ทำ | `/grants` `/register` ฯลฯ (`PUBLIC_PENDING` ใน `app.routes.ts`) | | `p-public-layout` | `pages/public/placeholder/` |
| เมนูเจ้าหน้าที่ที่ยังไม่ทำ | route `**` | | `p-staff-layout` | `pages/placeholder/` |

## โครงสร้างโฟลเดอร์

```
.github/workflows/deploy-pages.yml   deploy แอป + Storybook ขึ้น GitHub Pages เมื่อ main เปลี่ยน
.gitlab-ci.yml                       job test: เทสต์ + build ทุก MR และ main / job pages: Storybook ขึ้น GitLab Pages เมื่อ main เปลี่ยน
.storybook/                          ตั้งค่า Storybook (main.ts, preview.ts, theme.ts, fonts/)
.mcp.json                            MCP ของ Claude Code: Storybook MCP (http://localhost:6006/mcp)
.vscode/mcp.json                     MCP ของ VS Code: Angular CLI MCP (npx @angular/cli mcp)
scripts/check-tokens.mjs             npm run check:tokens ตรวจชื่อ token ชนกับ PrimeNG
scripts/check-contracts.mjs          npm run check:contracts ตรวจหน้าตาม contracts/
scripts/check-figma.mjs              npm run check:figma เทียบ contracts/ กับ snapshot ของ Figma
contracts/                           contract ของ component กลาง, rules.json, figma/ (snapshot + โค้ดอ่าน Figma), FIGMA-CHECK.md, EXPERIMENT.md
public/
  brand/                             โลโก้ กสทช. และ กทปส. (PNG ชั่วคราว รอ SVG)
  images/landing/                    รูปของหน้าแรกสาธารณะ
src/
  tailwind.css                       Tailwind + ลำดับ CSS layer
  styles.scss                        จุดรวมสไตล์กลาง: @use tokens แล้วโหลดไฟล์ย่อยเข้า @layer app ตามลำดับ (ห้ามสลับลำดับ)
  styles/
    _tokens.scss                     token จาก Figma เป็น CSS variable --p-* (อยู่นอก layer)
    _base.scss                       box-sizing, html, body, หัวข้อ, ลิงก์, ขนาดไอคอนของ PrimeNG
    _typography.scss                 .p-text-* ตาม Text Style ใน Figma
    _field.scss                      .p-field, .p-required, ข้อความช่วย/ผิดพลาด, .p-input-money, .p-link-button
    _table.scss                      .p-simple-table และเซลล์แต่ละแบบ
    _button.scss _input.scss _checkbox.scss _tag.scss _tabs.scss _segmented.scss _avatar.scss
                                     ปรับ PrimeNG เฉพาะสิ่งที่ preset ทำไม่ได้ (ไฟล์ละ component)
    _mock.scss                       class ของหน้าหุ่นจำลอง: .p-mock-value, .p-native-checkbox
  app/
    app.config.ts                    ตั้งค่า PrimeNG (preset ภาษาไทย) และ loader ใช้ร่วมกับ Storybook
    app.routes.ts                    เส้นทางหน้า
    app.ts                           root component มี p-route-progress
    theme/
      theme-preset.ts                ธีม PrimeNG ที่ปรับตาม Figma
      th-locale.ts                   ข้อความภาษาไทยของ PrimeNG
      central-icons.ts               Icon กลาง (ตัวที่ PrimeIcons ไม่มี)
    layout/
      public-layout/                 p-public-layout, p-public-topbar, p-public-footer
      staff-layout/                  p-staff-layout
      sidebar/  topbar/              เมนูซ้ายและแถบบนของเจ้าหน้าที่
      layout-parts.ts, layout.stories.ts
    shared/ui/                       component และ directive กลาง 1 โฟลเดอร์ต่อ 1 component (ไฟล์ .ts + .stories.ts)
                                     export ทั้งหมดใน index.ts ในหน้า import จาก shared/ui เท่านั้น
      status-tag/  row-actions/  kpi-card/  empty-state/  export-button/
      icon/ (p-ui-icon)  datepicker/ (DatePickerDefaults)  drawer/ (DrawerDefaults)
      route-progress/ (p-route-progress + loaderProviders)  table/ (เอกสาร .p-simple-table)
      hero-banner/ (p-hero-banner + p-hero-slide)  section-header/  grant-call-card/
      process-step/  showcase-card/       ใช้ในหน้าแรกสาธารณะ (Storybook: Components/Public website)
    pages/                           หน้าหุ่นจำลอง (ดูตารางหน้าที่ทำแล้ว) story อยู่ใน *.stories.ts ของแต่ละหมวด
  docs/
    introduction.mdx, components-overview.mdx   หน้าแรกของ Storybook
    foundations/                     Storybook หมวด Foundations (สี ตัวอักษร ระยะ ไอคอน)
    primeng/                         Storybook หมวด PrimeNG (ธีม กทปส.) ไฟล์ละ component
```

## MCP

- `.mcp.json` ใช้กับ **Claude Code**: Storybook MCP ต้องเปิด `npm run storybook` ไว้ก่อน (ดูหัวข้อ Storybook MCP ด้านล่าง)
- `.vscode/mcp.json` ใช้กับ **VS Code**: Angular CLI MCP (`npx @angular/cli mcp`)

## Git

- repo หลักอยู่ที่ GitLab ของบริษัท GitHub เป็นสำเนา push mirror ห้าม commit หรือ merge ที่ GitHub เพราะ mirror จะเขียนทับ
- ทำงานใน branch แล้วเปิด MR บน GitLab ห้าม push ตรงเข้า `main`
- ชื่อ MR และ commit ขึ้นต้นด้วย `design:` `fix:` `refactor:` `docs:` `chore:` `test:` (`fix:` ใช้กับงานแก้บั๊ก)
- ชุดงานออกแบบที่นิ่งแล้วติด tag `design-YYYY-MM-DD` (ปี ค.ศ.) ให้ dev ยึดตาม tag ส่วน `archive/*` เก็บงานที่เลิกใช้
- เปลี่ยนอะไรที่ dev ต้องรู้ ให้เพิ่มรายการใน `CHANGELOG.md` (ล่าสุดไว้บน)

## กฎการเขียนหน้า (ตกลงกับทีมแล้ว)

1. **หน้าเป็นหุ่นจำลอง (Mockup) markup + CSS เท่านั้น** (ข้อกำหนดจากพี่ BA)
   - ไม่มี API ไม่เรียก service ไม่ดึงข้อมูลจริง
   - ไม่มีตัวแปรและ logic: ห้าม `[prop]` `(event)` `[(ngModel)]` `@if` `@for` `{{ }}` signal ในไฟล์ของหน้า (`src/app/pages/`)
     คลาส .ts ของหน้ามีแค่ `imports` ไม่มี property
   - ค่าใน component ใส่เป็น attribute ธรรมดา เช่น `outlined` `severity="secondary"` `rows="10"`
     (ใช้ได้เฉพาะ input ที่ PrimeNG ใส่ booleanAttribute/numberAttribute หรือเป็น string ถ้า build error ว่า string ไม่ตรง type ให้หาทางอื่น)
   - ค่าที่ "เลือกไว้แล้ว" ใน select ใช้ `placeholder="2569" styleClass="p-mock-value"`
   - checkbox ที่ติ๊กไว้ใช้ `<input type="checkbox" class="p-native-checkbox" checked>` (หัวตารางใช้ class `is-indeterminate`)
   - สถานะเปิด เช่น Drawer ทำเป็น route ลูกแล้วเปิดด้วย `routerLink` (ดู `/proposals/filters`) ใช้ `<p-drawer open position="right">`
   - logic ภายใน component กลาง `p-*` มีได้ เพราะไม่ใช่ไฟล์ของหน้า
   - **Responsive ใช้ class ของ Tailwind** ในไฟล์ HTML (sm 640, md 768, lg 1024, xl 1280, wide 1440, 2xl 1536)
     ห้ามใช้ breakpoint แบบ `min-[1440px]:` เพราะ Tailwind เรียงลำดับผิด ถ้าต้องการขนาดใหม่ให้เพิ่มใน `@theme` ของ `src/tailwind.css`
     ไฟล์ .scss ของหน้าใส่แค่สี ตัวอักษร เส้น ห้ามใส่ display/grid/flex/padding ของ layout เพราะ CSS ของ component ชนะ class ของ Tailwind
   - ทดสอบทุกหน้าที่ความกว้าง 1920, 1440, 1024 และ 390px
   - **Responsive ต้องไม่ทำให้หน้าตาต่างจาก Figma บนจอเดสก์ท็อป** กลุ่มที่ Figma วางเป็นแถวเดียว (เช่น การ์ด KPI)
     ให้คงแถวเดียวแล้วเลื่อนซ้ายขวาเมื่อจอแคบ ห้ามตัดลงบรรทัดใหม่ ถ้าจำเป็นต้องจัดใหม่ให้ถามผู้ใช้ก่อน
2. **ใช้ PrimeNG ก่อน** ปรับหน้าตาที่ `src/app/theme/theme-preset.ts` ไม่เขียน CSS ทับ PrimeNG ถ้าไม่จำเป็น
3. **ของแต่ละแบบอยู่ที่ไหน** (โค้ดและ Storybook)
   - **PrimeNG มี ปรับแค่ธีม:** ปรับที่ preset แล้วอัปเดตหน้าใน `src/docs/primeng/` (หนึ่งไฟล์ต่อ component มีตาราง Figma กับโค้ด) ไม่มี story แยก
   - **PrimeNG มี แต่เราเพิ่มความสามารถ:** ใช้ tag ของ PrimeNG ตรง ๆ แล้วเติมด้วย directive `<ชื่อ>Defaults` ใน `src/app/shared/ui/` ที่เกาะบนแท็กเดียวกัน (selector เป็นชื่อแท็กเฉย ๆ เช่น `'p-drawer'` ในหน้าไม่ต้องใส่ attribute เพิ่ม ดู `DrawerDefaults`, `DatePickerDefaults`) ห้ามสร้าง component ที่ selector ซ้ำกับ PrimeNG (ห่อแล้ววนเรียกตัวเอง) หน้า Storybook อยู่ใน `src/docs/primeng/` พร้อมตัวอย่างเฉพาะส่วนที่เราเพิ่ม
   - **PrimeNG ไม่มี:** สร้าง `p-*` ใน `src/app/shared/ui/` พร้อม `.stories.ts` (ใส่ `tags: ['autodocs']` และ title `Components/<หมวดตาม Figma>/<ชื่อ>`)
   ทุกตัว export ใน `index.ts`
4. **สี ระยะ มุมโค้ง** ใช้ CSS variable `--p-*` จาก `src/styles/_tokens.scss` ห้ามใส่รหัสสีตรง
5. **ไอคอน** ใช้ PrimeIcons 7.0.0 ก่อน `<i class="pi pi-eye"></i>` (ชื่อตรงกับ Figma `pi-<ชื่อ>` ขนาดใช้ `text-base` `text-xl` `text-2xl`)
   ขนาดอื่นตาม Figma (14, 18, 22) หรือชื่อไอคอนส่งผ่าน input ของ component ใช้ `<p-ui-icon name="pi-trash" size="18" />` (ชื่อขึ้นต้น `pi-` แสดงเป็น PrimeIcons)
   ตัวที่ PrimeIcons ไม่มี (Icon กลาง ใน Figma `icon/<หมวด>/<ชื่อ>`) ใช้ `<p-ui-icon name="bold" size="16" />` ตัวใหม่วาดเพิ่มใน `src/app/theme/central-icons.ts` ตามหลักการในไฟล์นั้น
   ไอคอนในโค้ดต้องตรงกับ Figma ทุกตัว ห้ามใช้ชุดไอคอนอื่น (Lucide ถอดออกแล้ว) ห้ามอัปเกรด `primeicons` เป็น 8 ขึ้นไป (สัญญาอนุญาตเชิงพาณิชย์)
6. **วันที่** ใช้ `<p-datepicker appendTo="body">` จากแพ็กเกจ `primeng-buddhist-year-datepicker` เสมอ (import `DatePicker` จากแพ็กเกจนี้ ไม่ใช่ `primeng/datepicker` คู่กับ `DatePickerDefaults` จาก shared/ui) (แสดงแบบ 1 ม.ค. 2569 ปี พ.ศ. เก็บ ค.ศ.) ข้อความวันที่ในหน้าใช้รูปแบบเดียวกัน ช่วงวันที่เขียน 1 ก.ย. 2569 - 30 ก.ย. 2569
   **สถานะ** ใช้ `<p-status-tag status="review" />` ห้ามเลือกสีเอง (ดู 14 สถานะใน DESIGN.md ข้อ 4)
   **ตัวอักษร** ใช้ class `.p-text-h2` `.p-text-body-s` ฯลฯ ตาม Text Style ใน Figma
   **ช่องกรอก** ครอบด้วย `.p-field` + `.p-required` `.p-field__helper` `.p-field__error` (มีลิงก์ขวาของป้ายชื่อ เช่น ลืมรหัสผ่าน ครอบด้วย `.p-field__label-row`)
   **ปุ่ม** secondary ใน Figma = `outlined severity="secondary"` (ห้ามใช้ `outlined` เฉย ๆ จะเป็นสีน้ำเงิน)
7. **ตาราง** ใช้ `<table class="p-simple-table">` ส่วนกลาง ห้ามเขียน CSS ของตารางในหน้า (ดู Storybook Components/Data Display/Table) แถวสูง 56px ข้อความบรรทัดเดียว ยาวเกินตัดด้วย ellipsis และใส่ `title` ชิดขวาเฉพาะจำนวนเงิน (`p-simple-table__money`) ตัวเลขอื่นชิดซ้าย
   **ช่องกรอกจำนวนเงิน** ชิดขวาเหมือนกัน `<input pInputText class="p-input-money">` หรือ `<p-inputnumber inputStyleClass="p-input-money">` ช่องกรอกตัวเลขอื่นชิดซ้าย
8. **ปุ่มท้ายแถว** ใช้ `<p-row-actions>` ลำดับ ดู แก้ไข ลบ การลบต้องมีป๊อปอัปยืนยันเสมอ
9. **ปุ่มส่งออก** ใช้ `<p-export-button>` ตัวเดียวทั้งระบบ
10. **ข้อความบนหน้าจอ** ห้ามใช้ "—" และ "•" ห้ามแสดงรหัสหน้าจอ (B-20 ฯลฯ) ให้ผู้ใช้เห็น
11. **ฟอร์มเนื้อหา** ใช้หน้าเต็ม พร้อมแถบปุ่มบันทึกฉบับร่างด้านล่าง ไม่ใช้ Dialog
12. ทุกลิงก์และปุ่มต้องไปที่ใดที่หนึ่ง เมนูที่ยังไม่ทำให้ไปหน้า placeholder (route `**`)
13. ทุกหน้าใหม่ต้องมี route ใน `app.routes.ts` และ story ใน `Pages/`

## Component contracts (ทดลอง)

`contracts/` เก็บสัญญาของ component กลาง (ตอนนี้มี `p-status-tag` และ `p-row-actions`) และ `rules.json` กฎของหน้าหุ่นจำลอง ดัดแปลงจาก Southleft ds-contracts
- **เจ้าของ contract คือ Design Technologist (Noom)** แก้ contract ต้องผ่านเจ้าของ dev รับผิดชอบโค้ดให้ตรง contract ถ้าอยากเพิ่มหรือเปลี่ยน prop ให้เสนอมาที่เจ้าของ อย่าแก้เอง
- แบบใน Figma ต่างจากกฎโดยตั้งใจ ยกเว้นทีละจุดด้วย `<!-- check-contracts: allow <rule> เหตุผล -->` เหนือแท็กนั้น แล้วแจ้งเจ้าของ contract
- ก่อนใช้ component ที่มี contract อ่าน `contracts/<ชื่อ>.contract.json` ก่อน: prop ที่ใช้ได้ ค่า enum ความหมายของแต่ละค่า (`values`) ข้อห้าม (`usage.dont`, `constraints`) และตัวอย่าง
- เขียนหรือแก้หน้าเสร็จ รัน `npm run check:contracts -- <โฟลเดอร์ของหน้า>` แล้วแก้ตามข้อความ "แก้:" จนผ่าน ก่อนบอกว่าเสร็จ
- ถ้าไม่มี component หรือค่าที่ต้องใช้ ใส่ `<!-- GAP: สิ่งที่ขาด และเหตุผล -->` แล้วรายงานผู้ใช้ อย่าสร้างแท็กหรือแต่งสีเองให้ดูเหมือน
- แก้ `BTFP_STATUS` ต้องแก้ contract ให้ตรง เทสต์ `status-tag.contract.spec.ts` จะไม่ผ่านถ้าไม่ตรง
- contract เป็นตัวหลัก Figma library กับโค้ดเป็นสำเนา: เทสต์ `*.contract.spec.ts` เทียบโค้ด, `npm run check:figma` เทียบ Figma (ผ่าน snapshot ใน `contracts/figma/`)
- prop ที่มี `"availability": { "code": false }` คือ Figma มีแล้วแต่โค้ดยังไม่ทำ ห้ามใช้ในหน้า ห้ามแก้ component กลางเพื่อเพิ่มเอง ให้ใส่ GAP แล้วรายงาน (ทำเสร็จแล้วค่อยลบ availability ออก)
- ก่อนติด tag `design-*` อ่าน snapshot ของ Figma ใหม่ตาม `contracts/FIGMA-CHECK.md` แล้วรัน `npm run check:figma`

## Storybook MCP (ทดลอง)

- เปิด `npm run storybook` ไว้ แล้ว AI จะต่อ MCP ชื่อ `storybook` ที่ `http://localhost:6006/mcp` ได้ (ตั้งไว้ใน `.mcp.json`)
- ก่อนเขียนหน้าหรือ component ใหม่ เรียก `docs-list` ดูว่ามีอะไรอยู่แล้ว แล้ว `docs-show` ตัวที่จะใช้ ห้ามเขียน component ซ้ำกับที่มี
- กฎ PrimeNG อยู่ในหน้า `primeng-overview--docs` เรียก `docs-show` หน้านี้ก่อนใช้ PrimeNG
- กฎของหน้าหุ่นจำลอง (ห้าม binding ฯลฯ) อยู่ในไฟล์นี้ ไม่ได้อยู่ใน Storybook

## ขั้นตอนขึ้นหน้าใหม่

1. อ่าน frame ใน Figma ทั้ง screenshot และโครงสร้าง (ขนาด ช่องว่าง ข้อความ)
2. สร้างโฟลเดอร์ใน `src/app/pages/<เมนู>/<หน้า>/` มี `.ts` `.html` `.scss`
3. ใช้ component ที่มีอยู่ก่อน (ดู `src/app/shared/ui/index.ts`)
4. เพิ่ม route และ story
5. รัน `npm run build` และ `npm run build-storybook` ให้ผ่าน
6. เปิดหน้าจริงแคปภาพเทียบกับ Figma ที่ความกว้าง 1920px แก้จนใกล้เคียง
7. สรุปให้ผู้ใช้ว่าทำอะไร ต่างจาก Figma ตรงไหน และมีอะไรที่ยังเป็นตัวแทน

## สิ่งที่ต้องระวัง

- DatePicker ใช้แพ็กเกจ `primeng-buddhist-year-datepicker` ล็อกรุ่น 21.0.2 (ทีม dev ใช้อยู่แล้ว) เป็นสำเนา DatePicker ของ PrimeNG 21.0.6 ใช้แท็ก `p-datepicker` เหมือน PrimeNG ห้าม import คู่กับ `primeng/datepicker` ในหน้าเดียวกัน
  ไม่ได้รับการแก้บั๊กของ PrimeNG รุ่นหลัง และรองรับ PrimeNG 21 เท่านั้น ถ้าอัปเกรด PrimeNG ต้องเช็กว่าแพ็กเกจมีรุ่นที่รองรับ แล้วทดสอบหน้า Storybook "PrimeNG (ธีม กทปส.)/Forms/DatePicker" ซ้ำ
  `DatePickerDefaults` (ใน shared/ui) เกาะบนแท็ก `p-datepicker` ตั้งค่าตามระบบ: ปี พ.ศ. รูปแบบ 1 ม.ค. 2569 ไอคอนในช่อง ปุ่มวันนี้/ล้าง
  และแก้การพิมพ์วันที่เอง (แพ็กเกจอ่านปีที่พิมพ์เป็น ค.ศ.) โดยครอบ `parseDateTime` แปลงปี 4 หลักตั้งแต่ 2400 เป็น ค.ศ. และรับ 1/1/2569 ถ้าอัปเกรดแพ็กเกจให้รันเทสต์ `datepicker.spec.ts` ซ้ำ
- directive ที่เติมให้ PrimeNG (`DatePickerDefaults`, `DrawerDefaults`) ตั้งค่าได้เฉพาะ input แบบเดิมของ PrimeNG input ที่เป็น signal (เช่น `appendTo`, `position`) ต้องใส่เป็น attribute ในหน้าเอง
- การโหลดตอนเปลี่ยนเมนูใช้ ngx-ui-loader (`loaderProviders()` ใน `app.config.ts` หน้าตาตามค่าที่ BA เลือกใน `BTFP_LOADER_CONFIG` สีผูก token `--p-loading-*`) แสดงผลผ่าน `p-route-progress` ใน `app.ts` เท่านั้น ห้ามใส่ `<ngx-ui-loader>` ในหน้า
- การเรียก API ไม่มีตัวโหลดกลาง (ตกลงไม่ใช้วงหมุนมุมขวาล่าง) ให้แสดงสถานะที่ component ที่ผู้ใช้กด: ปุ่มใช้ `<p-button loading>` (กดซ้ำไม่ได้) ตารางใช้แถว `<p-skeleton>` ระหว่างรอข้อมูล ดู Storybook "PrimeNG (ธีม กทปส.)/Feedback/Progress และ Spinner"
- ไอคอนใน Figma มีสองชุด: PrimeIcons `pi-<ชื่อ>` 313 ตัว (ขยายเต็มกรอบเหมือนฟอนต์จริง) และ Icon กลาง `icon/<หมวด>/<ชื่อ>` 26 ตัว (วาดให้เข้ากับ PrimeIcons) ใช้ชื่อหลัง `/` สุดท้ายกับ `p-ui-icon`
- `p-ui-icon` ตั้งความหนาเส้น Icon กลางให้อัตโนมัติ 1.5 คงที่ (ย่อขยายตามรูปเหมือน PrimeIcons) ไม่ต้องใส่ `strokeWidth`
- ตาราง input/output ในหน้า Docs ของ Storybook สร้างจาก Compodoc (`documentation.json` สร้างใหม่ทุกครั้งที่เปิด Storybook ไม่ต้อง commit) คำอธิบายมาจาก comment `/** */` เหนือ input/output ให้เขียนเป็นภาษาไทยทุกตัว member ที่ไม่ใช่ API ให้เป็น `protected` หรือ `private` จะได้ไม่ขึ้นในตาราง
- `p-select`, `p-multiselect`, `p-datepicker` ใน Drawer ให้ใส่ `appendTo="body"` ไม่งั้น overlay จะโดนตัด
- token ใช้ prefix `--p-*` เหมือน PrimeNG และอยู่นอก CSS layer จึงชนะค่าของ PrimeNG เสมอ ชุดสีพื้นฐาน (`--p-blue-500`, `--p-cyan-500`, `--p-gray-500` ฯลฯ 116 ตัว ดู `ALLOWED` ใน `scripts/check-tokens.mjs`) ตั้งใจทับชุดสีของ PrimeNG
  token ใหม่ห้ามตั้งชื่อตรงกับตัวแปรของ PrimeNG โดยไม่ตั้งใจ `npm run check:tokens` จะหยุดถ้าเจอ
- **การตั้งชื่อ (ตกลงกับทีม dev แล้ว):** ทั้งระบบใช้ `p-` อย่างเดียว เหมือน PrimeNG
  - ของที่ PrimeNG มี: ใช้ชื่อ PrimeNG (`p-datepicker`, `p-drawer`) ส่วนที่เพิ่มใช้ directive `<ชื่อ>Defaults`
  - ของที่ PrimeNG ไม่มี: แท็กและ CSS class ใช้ `p-` (`p-status-tag`, `.p-field`) ชื่อ class ใน TypeScript ไม่มี prefix (`StatusTag`, `RowActions`)
  - ห้ามตั้งชื่อตรงกับของที่ PrimeNG มีอยู่แล้ว เช็กด้วยการค้นใน `node_modules/primeng` ก่อนตั้งชื่อใหม่ (ที่เปลี่ยนแล้ว: `.p-native-checkbox` แทน `.p-checkbox`, `.p-simple-table` แทน `.p-table`, `p-ui-icon` แทน `p-icon`)
  - ไม่ชนกับ component ใหม่ของ PrimeNG ตราบใดที่ล็อกรุ่น PrimeNG ไว้ (package.json ใส่เลขตายตัว `21.1.10` ห้ามใช้ `^`) และห้าม import component ของ PrimeNG ที่ชื่อซ้ำกับของเราในหน้าเดียวกัน
- **อัปเกรด PrimeNG ต้องทำ checklist นี้:** (1) อ่าน changelog ว่ามี component หรือ class ใหม่ชื่อตรงกับของเราไหม (2) `npm run check:tokens` (3) แพ็กเกจ `primeng-buddhist-year-datepicker` มีรุ่นที่รองรับไหม (4) `npm run build` และ `npm run build-storybook` (5) เปิด Storybook ดูทุกหน้า
- ลำดับ CSS layer: theme, base, primeng, app, components, utilities (ประกาศใน `src/tailwind.css` และ `app.config.ts` ต้องตรงกัน)
