#!/usr/bin/env node
/**
 * npm run check:contracts [-- <โฟลเดอร์หรือไฟล์> ...] [--json]
 *
 * ตัวตรวจหน้าหุ่นจำลองตาม contracts/*.contract.json และ contracts/rules.json
 * (แนวคิด self-healing loop ของ Southleft: AI เขียนหน้า > ตัวตรวจบอกจุดผิดพร้อมวิธีแก้ > AI แก้ > ตรวจซ้ำจนผ่าน)
 * ไม่ใช้ AI ตัดสิน ผลเหมือนเดิมทุกครั้ง ไม่ระบุ path = ตรวจ src/app/pages
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targets = args.filter((a) => !a.startsWith('--'));
if (targets.length === 0) targets.push('src/app/pages');

// ---------- โหลด contract และรายชื่อแท็กที่มีอยู่จริง ----------
const contractDir = join(ROOT, 'contracts');
const contracts = new Map();
for (const f of readdirSync(contractDir)) {
  if (!f.endsWith('.contract.json')) continue;
  const c = JSON.parse(readFileSync(join(contractDir, f), 'utf8'));
  contracts.set(c.selector, c);
}

const walk = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

const selectorRe = /selector:\s*'([^']+)'/g;
const collectSelectors = (files) => {
  const set = new Set();
  for (const f of files) {
    if (!f.endsWith('.mjs') && !f.endsWith('.ts')) continue;
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(selectorRe)) for (const s of m[1].split(',')) set.add(s.trim());
  }
  return set;
};
const primengDir = join(ROOT, 'node_modules/primeng/fesm2022');
const primengTags = collectSelectors(walk(primengDir).filter((f) => f.endsWith('.mjs')));
for (const t of [...primengTags]) primengTags.add(t.toLowerCase());
const repoTags = collectSelectors(walk(join(ROOT, 'src/app')).filter((f) => !f.includes('/pages/')));
// แพ็กเกจที่ทีมใช้แทน PrimeNG ที่ชื่อแท็กเดียวกัน
primengTags.add('p-datepicker');

const primeIconsCss = join(ROOT, 'node_modules/primeicons/primeicons.css');
const primeIcons = new Set(existsSync(primeIconsCss) ? [...readFileSync(primeIconsCss, 'utf8').matchAll(/\.(pi-[a-z0-9-]+):before/g)].map((m) => m[1]) : []);
const centralSrc = readFileSync(join(ROOT, 'src/app/theme/central-icons.ts'), 'utf8');
const centralIcons = new Set([...centralSrc.matchAll(/^\s{2}'?([a-z0-9-]+)'?:\s*\{/gm)].map((m) => m[1]));

const ruleText = Object.fromEntries(JSON.parse(readFileSync(join(contractDir, 'rules.json'), 'utf8')).rules.map((r) => [r.id, r.statement]));
const statusContract = contracts.get('p-status-tag');
const statusLabels = statusContract
  ? Object.entries(statusContract.props.find((p) => p.name === 'status').values).map(([id, v]) => [v.label, id])
  : [];

// ---------- ตัวช่วยอ่าน HTML ----------
const GENERIC_ATTRS = /^(class|id|title|role|tabindex|routerlink|routerlinkactive|aria-[\w-]+|data-[\w-]+|#[\w-]+)$/i;
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
const blankComments = (s) => s.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
const tagRe = /<([a-zA-Z][\w-]*)((?:\s+[^\s=>/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)\s*(\/?)>/g;
const attrRe = /([^\s=>/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
const parseAttrs = (s) => {
  const out = [];
  for (const m of s.matchAll(attrRe)) out.push({ name: m[1], value: m[2] ?? m[3] ?? m[4] ?? null });
  return out;
};
const tags = (html) => {
  const out = [];
  for (const m of html.matchAll(tagRe)) out.push({ name: m[1], attrs: parseAttrs(m[2] || ''), index: m.index, end: m.index + m[0].length, selfClosing: m[3] === '/' });
  return out;
};
/** ช่วงของ element ตั้งแต่แท็กเปิดถึงแท็กปิดตัวที่ตรงกัน */
const elementRanges = (html, name) => {
  const ranges = [];
  const re = new RegExp(`<(/?)${name}(?=[\\s>/])[^>]*?(/?)>`, 'g');
  const stack = [];
  for (const m of html.matchAll(re)) {
    if (m[1] === '/') {
      const start = stack.pop();
      if (start !== undefined) ranges.push([start, m.index + m[0].length]);
    } else if (m[2] === '/') ranges.push([m.index, m.index + m[0].length]);
    else stack.push(m.index);
  }
  return ranges;
};
const inside = (ranges, i) => ranges.some(([a, b]) => i >= a && i < b);
const innerText = (html, t) => {
  if (t.selfClosing) return '';
  const close = html.indexOf(`</${t.name}>`, t.end);
  return close === -1 ? '' : html.slice(t.end, close).replace(/<[^>]+>/g, '').trim();
};

// ---------- ตรวจ ----------
const findings = [];
let allowedCount = 0;
const add = (rule, file, line, message, fix) => findings.push({ rule, file: relative(ROOT, file), line, message, fix: fix ?? ruleText[rule] ?? '' });

function checkHtml(file, raw, offsetLine = 0) {
  // ยกเว้นกฎทีละจุด: <!-- check-contracts: allow <rule> เหตุผล --> ใช้กับแท็กถัดไปแท็กเดียว ต้องมีเหตุผลเสมอ
  const allowed = [];
  for (const m of raw.matchAll(/<!--\s*check-contracts:\s*allow\s+([\w-]+)\s*([\s\S]*?)-->/g)) {
    const next = raw.indexOf('<', m.index + m[0].length);
    if (!m[2].trim()) add('allow-needs-reason', file, lineOf(raw, m.index) + offsetLine, `ยกเว้นกฎ ${m[1]} โดยไม่มีเหตุผล`, 'เขียนเหตุผลต่อท้ายชื่อกฎ');
    else if (next !== -1) allowed.push({ rule: m[1], line: lineOf(raw, next) + offsetLine });
  }
  const before = findings.length;
  checkHtmlInner(file, raw, offsetLine);
  for (let i = findings.length - 1; i >= before; i--) {
    const f = findings[i];
    if (allowed.some((a) => a.rule === f.rule && a.line === f.line)) { findings.splice(i, 1); allowedCount++; }
  }
}

function checkHtmlInner(file, raw, offsetLine = 0) {
  const html = blankComments(raw);
  const L = (i) => lineOf(html, i) + offsetLine;
  const all = tags(html);
  const statusRanges = elementRanges(html, 'p-status-tag');
  const rowActionRanges = elementRanges(html, 'p-row-actions');
  const exportRanges = elementRanges(html, 'p-export-button');
  const tableRanges = elementRanges(html, 'table');
  // เซลล์ที่มี p-row-actions = คอลัมน์จัดการ
  const actionCellRanges = elementRanges(html, 'td').filter(([a, b]) => /<p-row-actions\b/.test(html.slice(a, b)));

  // ข้อความและค่าที่ผู้ใช้เห็น
  for (const m of html.matchAll(/>([^<]+)</g)) {
    const text = m[1];
    const i = m.index + 1;
    if (/[—•]/.test(text)) add('no-forbidden-chars', file, L(i), `ข้อความมี — หรือ •: "${text.trim().slice(0, 40)}"`, 'เปลี่ยนเป็นเว้นวรรค : หรือขึ้นบรรทัดใหม่');
    if (/\b[FBM]-\d{2}(\.\d+)?\b/.test(text)) add('no-screen-codes', file, L(i), `ข้อความมีรหัสหน้าจอ: "${text.trim().slice(0, 40)}"`);
    if (/\{\{/.test(text)) add('mockup-no-bindings', file, L(i), 'มี {{ }} ในหน้า', 'พิมพ์ข้อความลงไปตรง ๆ');
    if (/@(if|for|switch|defer)\b/.test(text)) add('mockup-no-bindings', file, L(i), 'มี control flow (@if @for @switch) ในหน้า', 'เขียนแต่ละแถวหรือแต่ละกรณีออกมาเป็น markup ตรง ๆ');
  }

  // ข้อความสถานะที่ไม่ได้อยู่ใน p-status-tag
  for (const m of html.matchAll(/<([a-zA-Z][\w-]*)\b[^>]*>([^<]+)</g)) {
    const parent = m[1].toLowerCase();
    const text = m[2].trim();
    const hit = statusLabels.find(([label]) => label === text);
    if (!hit || inside(statusRanges, m.index)) continue;
    if (['button', 'p-button', 'a', 'th', 'label', 'option', 'h1', 'h2', 'h3', 'h4', 'p'].includes(parent)) continue;
    add('status-tag', file, L(m.index), `ข้อความสถานะ "${text}" ไม่ได้ใช้ p-status-tag`, `ใช้ <p-status-tag status="${hit[1]}" /> แทน`);
  }

  for (const t of all) {
    const name = t.name;
    const lname = name.toLowerCase();
    const line = L(t.index);
    const attr = (n) => t.attrs.find((a) => a.name.toLowerCase() === n.toLowerCase());

    for (const a of t.attrs) {
      if (/^[\[(*]/.test(a.name) || /^bind-|^on-/.test(a.name)) add('mockup-no-bindings', file, line, `<${name}> มี binding ${a.name}`, 'ใส่ค่าเป็น attribute ธรรมดา เช่น severity="secondary" หรือเปิดสถานะด้วย route ลูก');
      if (a.value && /[—•]/.test(a.value) && !/^(class|style)$/i.test(a.name)) add('no-forbidden-chars', file, line, `<${name} ${a.name}> มี — หรือ •`, 'เปลี่ยนเป็นเว้นวรรค : หรือขึ้นบรรทัดใหม่');
      if (a.value && /^(label|title|header|placeholder|alt|heading|description)$/i.test(a.name) && /\b[FBM]-\d{2}(\.\d+)?\b/.test(a.value)) add('no-screen-codes', file, line, `<${name} ${a.name}="${a.value}"> มีรหัสหน้าจอ`);
      if (a.name === 'style' && a.value && /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(a.value)) add('tokens-only', file, line, `<${name} style> ใส่สีตรง`, 'ใช้ var(--p-*) หรือ class ที่มีอยู่');
      if (a.name === 'class' && a.value) {
        if (/\[(#|rgb|hsl)/i.test(a.value)) add('tokens-only', file, line, `<${name}> ใช้สีตรงใน class: ${a.value.match(/\S*\[(#|rgb|hsl)[^\]]*\]\S*/i)?.[0]}`, 'ใช้ [var(--p-*)] หรือ class ของ token');
        if (/(^|\s)(min|max)-\[/.test(a.value)) add('no-arbitrary-breakpoints', file, line, `<${name}> ใช้ breakpoint แบบ min-[...]`);
        if (lname === 'i' && !/(^|\s)pi(\s|$)/.test(a.value)) add('icon-set', file, line, `<i class="${a.value}"> ไม่ใช่ PrimeIcons`);
        if (lname === 'i') {
          const icon = a.value.match(/(^|\s)(pi-[a-z0-9-]+)/)?.[2];
          if (icon && primeIcons.size && !primeIcons.has(icon) && !['pi-spin', 'pi-fw'].includes(icon)) add('icon-set', file, line, `ไม่มีไอคอน ${icon} ใน PrimeIcons 7`, 'ดูรายชื่อใน Storybook Foundations/Icons หรือใช้ Icon กลางผ่าน p-ui-icon');
          if (/(^|\s)pi-(eye|pencil|trash)(\s|$)/.test(a.value) && inside(tableRanges, t.index) && !inside(rowActionRanges, t.index)) add('row-actions', file, line, 'ปุ่มดู แก้ไข ลบ ในตารางวางเอง', 'ใช้ <p-row-actions itemLabel="..." />');
        }
      }
    }

    if (['mat-icon', 'lucide-icon', 'lucide-angular', 'fa-icon'].includes(lname)) add('icon-set', file, line, `<${name}> ไม่ใช่ชุดไอคอนของระบบ`);
    if (lname === 'ngx-ui-loader' || lname === 'p-route-progress') add('no-page-loader', file, line, `<${name}> อยู่ในหน้า`);
    if ((lname === 'p-confirmdialog' || lname === 'p-confirmpopup') ) add('row-actions', file, line, `<${name}> อยู่ในหน้า`, 'ป๊อปอัปยืนยันลบมาจาก p-staff-layout และ p-row-actions แล้ว ลบแท็กนี้ออก');
    if (lname === 'p-table') add('simple-table', file, line, '<p-table> ใช้ในหน้า', 'ใช้ <table class="p-simple-table">');
    if (lname === 'table' && !/(^|\s)p-simple-table(\s|$)/.test(attr('class')?.value ?? '')) add('simple-table', file, line, '<table> ไม่มี class p-simple-table');

    // ปุ่ม
    if (lname === 'p-button' || attr('pButton')) {
      const sev = attr('severity')?.value;
      if (attr('outlined') && !sev) add('secondary-button', file, line, `<${name} outlined> ไม่มี severity จะเป็นสีน้ำเงิน`, 'ปุ่ม secondary ใช้ outlined severity="secondary"');
      const icon = attr('icon')?.value ?? '';
      const label = attr('label')?.value ?? innerText(html, t);
      if ((/ส่งออก|export/i.test(label) || /pi-download/.test(icon)) && !inside(exportRanges, t.index)) add('export-button', file, line, `<${name}> ปุ่มส่งออกสร้างเอง`, 'ใช้ <p-export-button />');
      if (inside(actionCellRanges, t.index)) add('row-actions', file, line, `<${name}> วางปุ่มเองในคอลัมน์จัดการ`, 'ใช้ <p-row-actions actions="..." itemLabel="..." /> อย่างเดียว ปุ่มที่ไม่รองรับให้ใส่ comment GAP');
      else if (/pi-(eye|pencil|trash)\b/.test(icon) && inside(tableRanges, t.index) && !inside(rowActionRanges, t.index)) add('row-actions', file, line, 'ปุ่มดู แก้ไข ลบ ในตารางวางเอง', 'ใช้ <p-row-actions itemLabel="..." />');
    }

    // ป้ายสถานะที่ทำด้วย p-tag
    if (lname === 'p-tag' || attr('pTag')) {
      const text = attr('value')?.value ?? innerText(html, t);
      const hit = statusLabels.find(([label]) => label === text?.trim());
      if (hit) add('status-tag', file, line, `ป้ายสถานะ "${text}" ใช้ ${name}`, `ใช้ <p-status-tag status="${hit[1]}" /> แทน`);
    }

    if (lname === 'p-datepicker' && attr('appendTo')?.value !== 'body') add('datepicker', file, line, '<p-datepicker> ไม่มี appendTo="body"');

    if (lname === 'p-ui-icon') {
      const n = attr('name')?.value;
      if (attr('strokeWidth')) add('icon-set', file, line, '<p-ui-icon> ใส่ strokeWidth', 'ลบ strokeWidth ออก ระบบตั้ง 1.5 ให้');
      if (n && n.startsWith('pi-') && primeIcons.size && !primeIcons.has(n)) add('icon-set', file, line, `ไม่มีไอคอน ${n} ใน PrimeIcons 7`);
      if (n && !n.startsWith('pi-') && !centralIcons.has(n)) add('icon-set', file, line, `ไม่มี Icon กลางชื่อ ${n}`, 'ดูรายชื่อใน src/app/theme/central-icons.ts หรือรายงานว่าขาด');
      if (n && /^pi-(eye|pencil|trash)$/.test(n) && inside(tableRanges, t.index) && !inside(rowActionRanges, t.index)) add('row-actions', file, line, 'ปุ่มดู แก้ไข ลบ ในตารางวางเอง', 'ใช้ <p-row-actions itemLabel="..." />');
    }

    // แท็ก p-* ต้องมีอยู่จริง
    if (lname.startsWith('p-')) {
      const contract = contracts.get(lname);
      if (!contract && !primengTags.has(lname) && !repoTags.has(lname)) {
        add('components-from-contracts', file, line, `ไม่มี component <${name}>`, 'ใช้ component ที่มีอยู่ หรือใส่ <!-- GAP: ... --> แล้วรายงานผู้ใช้');
        continue;
      }
      if (!contract) continue;
      const props = new Map(contract.props.map((p) => [p.name.toLowerCase(), p]));
      for (const a of t.attrs) {
        const an = a.name.replace(/^\[|\]$/g, '').toLowerCase();
        if (/^[\[(*]/.test(a.name) || GENERIC_ATTRS.test(an)) continue;
        const p = props.get(an);
        if (!p) {
          add('contract-props', file, line, `<${name}> ไม่มี prop "${a.name}"`, `prop ที่ใช้ได้: ${contract.props.filter((x) => x.availability?.code !== false).map((x) => x.name).join(', ')}`);
          continue;
        }
        if (p.availability?.code === false) {
          add('contract-props', file, line, `<${name} ${p.name}> มีใน Figma แล้วแต่โค้ดยังไม่มี`, 'ห้ามใช้ prop นี้และห้ามแก้ component กลางเอง ใส่ <!-- GAP: ... --> แล้วรายงานผู้ใช้');
          continue;
        }
        if (p.type.enum && !p.type.enum.includes(a.value ?? '')) add('contract-props', file, line, `<${name} ${p.name}="${a.value}"> ไม่มีค่านี้`, `ค่าที่ใช้ได้: ${p.type.enum.join(', ')}`);
        if (p.type.list) for (const v of (a.value ?? '').split(',').map((s) => s.trim()).filter(Boolean)) if (!p.type.list.includes(v)) add('contract-props', file, line, `<${name} ${p.name}> ไม่มีค่า "${v}"`, `ค่าที่ใช้ได้: ${p.type.list.join(', ')}`);
      }
      for (const p of contract.props) if (p.availability?.code !== false && p.required && !attr(p.name) && !attr(`[${p.name}]`)) add('contract-props', file, line, `<${name}> ขาด prop ${p.name}`);
      if (contract.parent) {
        const parentSel = [...contracts.values()].find((c) => c.id === contract.parent)?.selector;
        if (parentSel && !inside(elementRanges(html, parentSel), t.index)) add('contract-placement', file, line, `<${name}> ต้องอยู่ใน <${parentSel}>`);
      }
      if (contract.allowedIn) add('contract-placement', file, line, `<${name}> ใช้ได้เฉพาะใน ${contract.allowedIn.join(', ')}`);

      if (lname === 'p-status-tag') {
        const status = attr('status') ?? attr('[status]');
        const text = innerText(html, t);
        if (status && (attr('severity') || attr('icon') || text)) add('contract-constraints', file, line, '<p-status-tag> ใส่ status แล้วห้ามใส่ severity, icon หรือข้อความ', `เหลือแค่ <p-status-tag status="${status.value}" />`);
        if (!status && !(attr('severity') && text)) add('contract-constraints', file, line, '<p-status-tag> ไม่มี status ต้องใส่ severity และข้อความ', 'สถานะข้อเสนอโครงการใช้ status ป้ายอื่นใช้ severity="..." พร้อมข้อความ');
        if (!status && text) {
          const hit = statusLabels.find(([label]) => label === text);
          if (hit) add('contract-constraints', file, line, `ป้าย "${text}" เป็นสถานะใน 14 แบบ`, `ใช้ <p-status-tag status="${hit[1]}" />`);
        }
      }
    }
  }
}

function checkScss(file, raw) {
  const css = raw.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '');
  css.split('\n').forEach((text, i) => {
    if (/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(text) && !/var\(--/.test(text.match(/rgba?\([^)]*\)/)?.[0] ?? '')) add('tokens-only', file, i + 1, `ใส่สีตรง: ${text.trim()}`, 'ใช้ var(--p-*) จาก src/styles/_tokens.scss');
    // page-scss-no-layout ยังเป็นกฎแบบ agent: หน้าเดิมใช้ display/margin กับชิ้นเล็ก ๆ ในหน้า แยกจาก layout ด้วยสคริปต์ไม่ได้
  });
}

function checkTs(file, src) {
  if (/from\s+'primeng\/datepicker'/.test(src)) add('datepicker', file, lineOf(src, src.search(/from\s+'primeng\/datepicker'/)), "import จาก 'primeng/datepicker'", "import { DatePicker } from 'primeng-buddhist-year-datepicker' คู่กับ DatePickerDefaults");
  if (/from\s+'(lucide-angular|@fortawesome|@angular\/material\/icon)/.test(src)) add('icon-set', file, 1, 'import ชุดไอคอนอื่น');
  if (/NgxUiLoader/.test(src)) add('no-page-loader', file, 1, 'import ngx-ui-loader ในหน้า');
  for (const m of src.matchAll(/template:\s*`([\s\S]*?)`/g)) checkHtml(file, m[1], lineOf(src, m.index) - 1);
  for (const m of src.matchAll(/styles:\s*`([\s\S]*?)`/g)) checkScss(file, m[1]);
  const cls = src.match(/export class \w+\s*\{([\s\S]*)\}\s*$/);
  if (cls && /^\s*(readonly|protected|private|public)?\s*\w+\s*[=:(]/m.test(cls[1])) add('mockup-no-bindings', file, lineOf(src, cls.index), 'คลาสของหน้ามี property หรือ method', 'คลาสของหน้ามีแค่ imports');
}

const files = targets.flatMap((t) => (statSync(join(ROOT, t)).isDirectory() ? walk(join(ROOT, t)) : [join(ROOT, t)]));
for (const f of files) {
  const ext = extname(f);
  if (f.endsWith('.stories.ts') || f.endsWith('.spec.ts')) continue;
  const src = readFileSync(f, 'utf8');
  if (ext === '.html') checkHtml(f, src);
  else if (ext === '.scss') checkScss(f, src);
  else if (ext === '.ts') checkTs(f, src);
}

if (asJson) {
  console.log(JSON.stringify({ files: files.length, findings }, null, 2));
} else if (findings.length === 0) {
  console.log(`check:contracts ผ่าน (${files.length} ไฟล์ ${contracts.size} contract${allowedCount ? ` ยกเว้นกฎ ${allowedCount} จุดตาม comment` : ''})`);
} else {
  for (const f of findings) console.log(`${f.file}:${f.line}  [${f.rule}] ${f.message}\n    แก้: ${f.fix}`);
  console.log(`\ncheck:contracts ไม่ผ่าน ${findings.length} จุด ใน ${new Set(findings.map((f) => f.file)).size} ไฟล์`);
}
process.exitCode = findings.length ? 1 : 0;
