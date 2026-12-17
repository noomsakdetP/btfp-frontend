# ระบบบริหารจัดการทุน กทปส. : Front-end นำร่อง

หน้าเว็บหุ่นจำลอง (markup + CSS) จากงานออกแบบใน Figma ให้ทีม dev ใช้เป็นแบบ

- **Angular 21** (standalone, zoneless, signals)
- **PrimeNG 21** ธีม Aura ปรับด้วย preset จาก Figma token
- **Tailwind CSS 4** + `tailwindcss-primeui` สำหรับ Responsive Layout
- **Storybook 10** ดู component และหน้าตัวอย่าง
- ไอคอน **PrimeIcons 7.0.0** ฟอนต์ **Sarabun** (เนื้อหา) และ **IBM Plex Sans Thai** (หัวข้อ)

เอกสารอื่น
- [`DESIGN.md`](DESIGN.md) แนวทางการออกแบบ: สี ตัวอักษร component สถานะ รูปแบบหน้า
- [`CLAUDE.md`](CLAUDE.md) กฎการเขียนโค้ด โครงสร้างโฟลเดอร์ หน้าที่ทำแล้ว (สำหรับคนและ AI)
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
