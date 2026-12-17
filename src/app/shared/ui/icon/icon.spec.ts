import { TestBed } from '@angular/core/testing';
import { BTFP_CENTRAL_ICONS } from '../../../theme/central-icons';
import { UiIcon } from './icon';

describe('UiIcon (p-ui-icon)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UiIcon] }).compileComponents();
  });

  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(UiIcon);
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('ซ่อนจาก screen reader (aria-hidden)', async () => {
    const el = await render({ name: 'pi-eye' });
    expect(el.getAttribute('aria-hidden')).toBe('true');
  });

  describe('ชื่อขึ้นต้นด้วย pi- แสดงเป็น PrimeIcons', () => {
    it('ใช้ <i class="pi pi-ชื่อ"> ไม่มี svg', async () => {
      const el = await render({ name: 'pi-trash' });
      const i = el.querySelector('i')!;
      expect(i.classList).toContain('pi');
      expect(i.classList).toContain('pi-trash');
      expect(el.querySelector('svg')).toBeNull();
    });

    it('ขนาดเป็น px ตามที่ใส่ (รับค่าเป็นข้อความได้)', async () => {
      const el = await render({ name: 'pi-trash', size: '18' });
      const i = el.querySelector('i')!;
      expect(i.style.fontSize).toBe('18px');
      expect(i.style.width).toBe('18px');
      expect(i.style.height).toBe('18px');
    });

    it('ไม่ใส่ size ใช้ 20px', async () => {
      const el = await render({ name: 'pi-trash' });
      expect(el.querySelector('i')!.style.fontSize).toBe('20px');
    });
  });

  describe('ชื่ออื่นแสดงเป็น Icon กลาง (svg)', () => {
    const names = Object.keys(BTFP_CENTRAL_ICONS);

    it('มี Icon กลางให้ทดสอบ', () => {
      expect(names.length).toBeGreaterThan(0);
    });

    it.each(names)('"%s" วาดเป็น svg ที่มีเส้นครบตามข้อมูล', async (name) => {
      const el = await render({ name, size: 16 });
      const svg = el.querySelector('svg')!;
      expect(svg).not.toBeNull();
      expect(el.querySelector('i')).toBeNull();
      expect(svg.getAttribute('width')).toBe('16');
      expect(svg.getAttribute('height')).toBe('16');
      expect(svg.childElementCount).toBe(BTFP_CENTRAL_ICONS[name].nodes.length);
      expect(svg.getAttribute('stroke')).toBe('currentColor');
    });

    it('ความหนาเส้นค่าเริ่มต้น 1.5 และเปลี่ยนได้', async () => {
      expect((await render({ name: names[0] })).querySelector('svg')!.getAttribute('stroke-width')).toBe('1.5');
      expect((await render({ name: names[0], strokeWidth: '2' })).querySelector('svg')!.getAttribute('stroke-width')).toBe('2');
    });

    it('ชื่อที่ไม่มีอยู่ เตือนใน console และวาด svg ว่าง ไม่ทำให้หน้าพัง', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const el = await render({ name: 'not-an-icon' });
      expect(el.querySelector('svg')!.childElementCount).toBe(0);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('not-an-icon'));
      warn.mockRestore();
    });
  });
});
