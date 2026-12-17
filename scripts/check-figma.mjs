#!/usr/bin/env node
/**
 * npm run check:figma
 *
 * เทียบ contracts/*.contract.json กับ snapshot ของ Figma library (contracts/figma/<ชื่อ>.snapshot.json)
 * snapshot อ่านจาก Figma ด้วย contracts/figma/read-snapshot.js ผ่าน Figma MCP (ดู contracts/FIGMA-CHECK.md)
 * สคริปต์นี้ไม่ต่อ Figma เอง รันใน CI ได้ จับได้ว่า contract หรือโค้ดเปลี่ยนจนไม่ตรงกับ Figma ครั้งล่าสุดที่อ่าน
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const dir = join(ROOT, 'contracts');
const errors = [];
const notes = [];
let checked = 0;

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

for (const f of readdirSync(dir).filter((x) => x.endsWith('.contract.json'))) {
  const c = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const slug = f.replace('.contract.json', '');
  const snapFile = join(dir, 'figma', `${slug}.snapshot.json`);
  const fig = c.bindings?.figma ?? {};
  if (!existsSync(snapFile)) {
    notes.push(`${slug}: ยังไม่มี snapshot ของ Figma (ข้าม)`);
    continue;
  }
  checked++;
  const snap = JSON.parse(readFileSync(snapFile, 'utf8'));
  const E = (m) => errors.push(`${slug}: ${m}`);
  const N = (m) => notes.push(`${slug}: ${m}`);

  if (fig.fileKey !== snap.fileKey || fig.nodeId !== snap.nodeId) E(`contract ชี้ ${fig.fileKey}/${fig.nodeId} แต่ snapshot มาจาก ${snap.fileKey}/${snap.nodeId}`);
  if (fig.component && fig.component !== snap.name) E(`ชื่อ component ใน Figma เปลี่ยนเป็น "${snap.name}" (contract: "${fig.component}")`);

  const used = new Set();
  for (const p of c.props) {
    const b = p.bindings?.figma;
    const inFigma = p.availability?.figma !== false;
    if (p.availability?.code === false) N(`${p.name} มีใน Figma แล้ว โค้ดยังไม่มี (งานค้างของ dev)`);

    // ค่าของ list ที่ผูกกับ boolean ของ Figma ทีละค่า เช่น Show view
    if (p.type.list && p.values) {
      for (const [v, meta] of Object.entries(p.values)) {
        const prop = meta.figma?.property;
        if (!prop) continue;
        used.add(prop);
        if (!snap.properties[prop]) E(`${p.name}="${v}" ผูกกับ "${prop}" แต่ Figma ไม่มี property นี้`);
      }
      continue;
    }
    if (!b?.property) continue;
    used.add(b.property);
    const sp = snap.properties[b.property];
    if (!sp) {
      if (inFigma) E(`${p.name} ผูกกับ "${b.property}" แต่ Figma ไม่มี property นี้`);
      continue;
    }
    if (b.kind && sp.type !== b.kind) E(`${p.name}: Figma เป็น ${sp.type} แต่ contract บอก ${b.kind}`);

    if (p.type.enum && sp.options) {
      const onlyFigma = sp.options.filter((o) => !p.type.enum.includes(o));
      const onlyContract = p.type.enum.filter((o) => !sp.options.includes(o));
      if (onlyFigma.length) E(`${p.name}: Figma มีค่า ${onlyFigma.join(', ')} ที่ contract ไม่มี (Figma นำหน้า)`);
      if (onlyContract.length) E(`${p.name}: contract มีค่า ${onlyContract.join(', ')} ที่ Figma ไม่มี (โค้ดนำหน้า)`);
      // ข้อความและไอคอนของแต่ละค่า
      if (p.values) {
        for (const [v, meta] of Object.entries(p.values)) {
          const variant = snap.variants.find((x) => x.props?.[b.property] === v);
          if (!variant) continue;
          if (meta.label && !variant.texts.includes(meta.label)) E(`${p.name}="${v}" ข้อความ Figma "${variant.texts.join(' / ')}" ไม่ตรงกับ "${meta.label}"`);
          if (meta.icon && !variant.icons.includes(meta.icon)) E(`${p.name}="${v}" ไอคอน Figma ${variant.icons.join(', ') || '(ไม่มี)'} ไม่ตรงกับ ${meta.icon}`);
        }
      }
    } else if (b.values && sp.options) {
      const missing = Object.values(b.values).filter((o) => !sp.options.includes(o));
      if (missing.length) E(`${p.name}: Figma "${b.property}" ไม่มีค่า ${missing.join(', ')}`);
    }
  }
  for (const name of Object.keys(snap.properties)) if (!used.has(name)) E(`Figma มี property "${name}" ที่ contract ไม่มี (Figma นำหน้า)`);
}

for (const n of notes) console.log(`หมายเหตุ  ${n}`);
for (const e of errors) console.log(`ไม่ตรง    ${e}`);
console.log(errors.length ? `\ncheck:figma ไม่ผ่าน ${errors.length} จุด` : `check:figma ผ่าน (${checked} contract ตรงกับ snapshot ของ Figma)`);
process.exitCode = errors.length ? 1 : 0;
