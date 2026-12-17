// โค้ดสำหรับ Figma MCP (use_figma) อ่าน component set ใน library แล้วคืนค่าเป็น snapshot
// วิธีใช้: แก้ PAGE_ID และ SET_IDS ตาม bindings.figma.nodeId ใน contract แล้วส่งให้ use_figma (อ่านอย่างเดียว ไม่แก้ไฟล์)
// บันทึกผลเป็น contracts/figma/<ชื่อ contract>.snapshot.json แล้วรัน npm run check:figma
const PAGE_ID = '3005:5532'; // Domain Components
const SET_IDS = { 'status-tag': '13:287', 'row-actions': '250:104487' };

const page = await figma.getNodeByIdAsync(PAGE_ID);
if (page?.type !== 'PAGE') return { pageNotFound: PAGE_ID };
await figma.setCurrentPageAsync(page);
const out = {};
for (const [slug, id] of Object.entries(SET_IDS)) {
  const set = await figma.getNodeByIdAsync(id);
  if (!set || set.type !== 'COMPONENT_SET') { out[slug] = { missing: id }; continue; }
  const properties = {};
  for (const [k, d] of Object.entries(set.componentPropertyDefinitions)) {
    properties[k.replace(/#[\d:]+$/, '')] = { type: d.type, default: d.defaultValue, ...(d.variantOptions ? { options: d.variantOptions } : {}) };
  }
  const variants = [];
  for (const v of set.children) {
    if (v.type !== 'COMPONENT') continue;
    // มองเห็นจริง = ตัวเองและทุกชั้นที่ครอบอยู่ไม่ได้ซ่อน
    const shown = (n) => { for (let x = n; x && x.id !== v.id; x = x.parent) if (!x.visible) return false; return true; };
    const texts = v.findAllWithCriteria({ types: ['TEXT'] }).filter(shown).map((t) => t.characters);
    const icons = [];
    for (const i of v.findAllWithCriteria({ types: ['INSTANCE'] })) {
      if (!shown(i)) continue;
      const mc = await i.getMainComponentAsync();
      const main = mc && mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name : mc ? mc.name : null;
      if (main && (main.startsWith('pi-') || main.startsWith('icon/'))) icons.push(main.replace(/^icon\/[^/]+\//, ''));
    }
    variants.push({ props: v.variantProperties, texts, icons });
  }
  out[slug] = { fileKey: figma.fileKey, nodeId: set.id, name: set.name, description: set.description, properties, variants };
}
return out;
