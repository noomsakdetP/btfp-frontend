import contract from '../../../../../contracts/status-tag.contract.json';
import { BTFP_STATUS, StatusSeverity } from './status-tag';

/**
 * contract ต้องตรงกับโค้ดเสมอ (ตรวจ drift)
 * ถ้าแก้ BTFP_STATUS แล้วเทสต์นี้ไม่ผ่าน ให้แก้ contracts/status-tag.contract.json ให้ตรง แล้วเพิ่ม version
 */
describe('contracts/status-tag.contract.json ตรงกับ StatusTag', () => {
  const status = contract.props.find((p) => p.name === 'status')!;
  const severity = contract.props.find((p) => p.name === 'severity')!;

  it('enum ของ status เท่ากับ 14 สถานะใน BTFP_STATUS ตามลำดับ', () => {
    expect(status.type.enum).toEqual(Object.keys(BTFP_STATUS));
  });

  it('ข้อความ สี และไอคอนของแต่ละสถานะตรงกับ BTFP_STATUS', () => {
    expect(status.values).toEqual(BTFP_STATUS);
  });

  it('enum ของ severity ครอบคลุมสีที่ BTFP_STATUS ใช้', () => {
    const used = new Set<StatusSeverity>(Object.values(BTFP_STATUS).map((s) => s.severity));
    for (const s of used) expect(severity.type.enum).toContain(s);
  });

  it('selector และ input ใน contract มีอยู่จริง', () => {
    expect(contract.selector).toBe('p-status-tag');
    expect(contract.props.map((p) => p.bindings.code.input)).toEqual(['status', 'severity', 'icon']);
  });
});
