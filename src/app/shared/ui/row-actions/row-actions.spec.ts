import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Confirmation, ConfirmationService } from 'primeng/api';
import { RowActions } from './row-actions';

/** ปุ่มทั้งหมดใน p-row-actions เรียงตามที่แสดงบนจอ */
function buttons(fixture: ComponentFixture<RowActions>): HTMLButtonElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('button'));
}

function ariaLabels(fixture: ComponentFixture<RowActions>): (string | null)[] {
  return buttons(fixture).map((b) => b.getAttribute('aria-label'));
}

describe('RowActions (p-row-actions)', () => {
  let fixture: ComponentFixture<RowActions>;
  let confirmation: ConfirmationService;
  let lastConfirm: Confirmation | undefined;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RowActions],
      providers: [ConfirmationService],
    }).compileComponents();

    confirmation = TestBed.inject(ConfirmationService);
    lastConfirm = undefined;
    // จับค่าที่ส่งไปเปิดป๊อปอัปยืนยัน แทนการเปิด p-confirmdialog จริง
    vi.spyOn(confirmation, 'confirm').mockImplementation((c: Confirmation) => {
      lastConfirm = c;
      return confirmation;
    });

    fixture = TestBed.createComponent(RowActions);
  });

  async function render(inputs: Partial<{ actions: string; itemLabel: string }> = {}) {
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  describe('ลำดับปุ่ม: ดู แก้ไข ลบ เสมอ', () => {
    it('ค่าเริ่มต้นแสดงครบ 3 ปุ่มตามลำดับ', async () => {
      await render();
      expect(ariaLabels(fixture)).toEqual(['ดูรายละเอียด', 'แก้ไข', 'ลบ']);
    });

    it.each([
      ['delete,edit,view', ['ดูรายละเอียด', 'แก้ไข', 'ลบ']],
      ['edit,view', ['ดูรายละเอียด', 'แก้ไข']],
      ['delete,view', ['ดูรายละเอียด', 'ลบ']],
      ['delete', ['ลบ']],
      [' edit , delete ', ['แก้ไข', 'ลบ']],
    ])('actions="%s" แสดง %j', async (actions, expected) => {
      await render({ actions });
      expect(ariaLabels(fixture)).toEqual(expected);
    });

    it('ไม่แสดงค่าที่ไม่รู้จัก และไม่แสดงปุ่มซ้ำ', async () => {
      await render({ actions: 'view,view,print,edit' });
      expect(ariaLabels(fixture)).toEqual(['ดูรายละเอียด', 'แก้ไข']);
    });

    it('actions ว่าง ไม่แสดงปุ่มเลย', async () => {
      await render({ actions: '' });
      expect(buttons(fixture)).toHaveLength(0);
    });
  });

  describe('ปุ่มดูและแก้ไข', () => {
    it('กดดูส่ง event view', async () => {
      await render();
      const view = vi.fn();
      fixture.componentInstance.view.subscribe(view);
      buttons(fixture)[0].click();
      expect(view).toHaveBeenCalledTimes(1);
    });

    it('กดแก้ไขส่ง event edit', async () => {
      await render();
      const edit = vi.fn();
      fixture.componentInstance.edit.subscribe(edit);
      buttons(fixture)[1].click();
      expect(edit).toHaveBeenCalledTimes(1);
    });
  });

  describe('ปุ่มลบ: ต้องยืนยันก่อนทุกครั้ง', () => {
    it('กดลบแล้วเปิดป๊อปอัปยืนยัน ยังไม่ส่ง event delete', async () => {
      await render({ itemLabel: '2569/0042' });
      const del = vi.fn();
      fixture.componentInstance.delete.subscribe(del);

      buttons(fixture)[2].click();

      expect(confirmation.confirm).toHaveBeenCalledTimes(1);
      expect(del).not.toHaveBeenCalled();
    });

    it('ส่ง event delete เฉพาะหลังกดยืนยัน', async () => {
      await render({ itemLabel: '2569/0042' });
      const del = vi.fn();
      fixture.componentInstance.delete.subscribe(del);

      buttons(fixture)[2].click();
      lastConfirm!.accept!();

      expect(del).toHaveBeenCalledTimes(1);
    });

    it('กดยกเลิกแล้วไม่ส่ง event delete', async () => {
      await render();
      const del = vi.fn();
      fixture.componentInstance.delete.subscribe(del);

      buttons(fixture)[2].click();
      lastConfirm!.reject?.();

      expect(del).not.toHaveBeenCalled();
    });

    it('ข้อความในป๊อปอัปมี itemLabel และปุ่มตามกฎการลบ', async () => {
      await render({ itemLabel: '2569/0042' });
      buttons(fixture)[2].click();

      expect(lastConfirm!.header).toBe('ยืนยันการลบ');
      expect(lastConfirm!.message).toContain('2569/0042');
      expect(lastConfirm!.message).toContain('กู้คืนไม่ได้');
      expect(lastConfirm!.acceptLabel).toBe('ลบ');
      expect(lastConfirm!.rejectLabel).toBe('ยกเลิก');
      expect(lastConfirm!.acceptButtonProps).toMatchObject({ severity: 'danger' });
      expect(lastConfirm!.rejectButtonProps).toMatchObject({ severity: 'secondary', outlined: true });
    });

    it('ไม่ใส่ itemLabel ใช้คำว่า "รายการนี้"', async () => {
      await render();
      buttons(fixture)[2].click();
      expect(lastConfirm!.message).toContain('รายการนี้');
    });
  });

  describe('การเข้าถึง', () => {
    it('ทุกปุ่มมี aria-label และไม่มีข้อความบนปุ่ม (ปุ่มไอคอน)', async () => {
      await render();
      for (const b of buttons(fixture)) {
        expect(b.getAttribute('aria-label')).toBeTruthy();
        expect(b.textContent?.trim()).toBe('');
      }
    });

    it('ปุ่มลบเป็นสีอันตราย ปุ่มอื่นเป็นสีรอง', async () => {
      await render();
      const [view, edit, del] = buttons(fixture);
      expect(view.className).toContain('p-button-secondary');
      expect(edit.className).toContain('p-button-secondary');
      expect(del.className).toContain('p-button-danger');
    });
  });
});
