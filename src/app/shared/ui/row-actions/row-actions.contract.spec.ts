import { TestBed } from '@angular/core/testing';
import { ConfirmationService } from 'primeng/api';
import contract from '../../../../../contracts/row-actions.contract.json';
import { RowAction, RowActions } from './row-actions';

/** contract ต้องตรงกับโค้ดเสมอ แก้ RowActions แล้วเทสต์นี้ไม่ผ่าน ให้แก้ contracts/row-actions.contract.json ให้ตรง แล้วเพิ่ม version */
describe('contracts/row-actions.contract.json ตรงกับ RowActions', () => {
  const actions = contract.props.find((p) => p.name === 'actions')!;

  it('ค่าของ actions คือ ดู แก้ไข ลบ ตามลำดับที่ระบบเรียง', () => {
    const order: RowAction[] = ['view', 'edit', 'delete'];
    expect(actions.type.list).toEqual(order);
    expect(Object.keys(actions.values!)).toEqual(order);
  });

  it('input, output และค่าเริ่มต้นใน contract มีอยู่จริง', () => {
    TestBed.configureTestingModule({ imports: [RowActions], providers: [ConfirmationService] });
    const cmp = TestBed.createComponent(RowActions).componentInstance as unknown as Record<string, () => unknown>;
    for (const p of contract.props.filter((x) => x.availability?.code !== false)) {
      expect(typeof cmp[p.bindings.code.input]).toBe('function');
      expect(cmp[p.bindings.code.input]()).toBe(p.default);
    }
    for (const e of contract.events) expect(cmp[e.name]).toBeDefined();
  });

  it('prop ที่ contract บอกว่าโค้ดยังไม่มี ต้องยังไม่มีจริง (ทำแล้วให้ลบ availability ใน contract)', () => {
    TestBed.configureTestingModule({ imports: [RowActions], providers: [ConfirmationService] });
    const cmp = TestBed.createComponent(RowActions).componentInstance as unknown as Record<string, unknown>;
    for (const p of contract.props.filter((x) => x.availability?.code === false)) expect(cmp[p.bindings.code.input]).toBeUndefined();
  });

  // งานค้างฝั่งโค้ด: Figma มีแล้ว (Domain/Table Row Actions)
  for (const p of contract.props.filter((x) => x.availability?.code === false)) it.todo(`ทำ ${p.name}: ${p.description}`);
});
