import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ExportButton, ExportFormat } from './export-button';

describe('ExportButton (p-export-button)', () => {
  let fixture: ComponentFixture<ExportButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ExportButton] }).compileComponents();
    fixture = TestBed.createComponent(ExportButton);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    // เมนูแบบ popup ต่อไว้ที่ body ลบทิ้งไม่ให้ค้างไปเทสต์ถัดไป
    document.querySelectorAll('.p-menu').forEach((m) => m.remove());
  });

  async function openMenu(): Promise<HTMLElement[]> {
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    return Array.from(document.querySelectorAll<HTMLElement>('.p-menu .p-menu-item'));
  }

  it('ปุ่มแสดง "ส่งออก" และมี aria-label เดียวกัน', () => {
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    expect(button.textContent).toContain('ส่งออก');
    expect(button.getAttribute('aria-label')).toBe('ส่งออก');
  });

  it('เปลี่ยนข้อความปุ่มได้ด้วย label', async () => {
    fixture.componentRef.setInput('label', 'ส่งออกที่เลือก');
    fixture.detectChanges();
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    expect(button.textContent).toContain('ส่งออกที่เลือก');
    expect(button.getAttribute('aria-label')).toBe('ส่งออกที่เลือก');
  });

  it('size="small" ทำให้ปุ่มเป็นขนาดเล็ก ไม่ใส่ = ขนาดปกติ', async () => {
    const button = () => (fixture.nativeElement as HTMLElement).querySelector('button')!;
    expect(button().classList).not.toContain('p-button-sm');
    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(button().classList).toContain('p-button-sm');
  });

  it('เมนูมี Excel, PDF, CSV ตามลำดับ (เหมือนกันทุกหน้า)', async () => {
    const items = await openMenu();
    expect(items.map((i) => i.textContent?.trim())).toEqual(['Excel (.xlsx)', 'PDF (.pdf)', 'CSV (.csv)']);
  });

  it.each<[number, ExportFormat]>([
    [0, 'xlsx'],
    [1, 'pdf'],
    [2, 'csv'],
  ])('เลือกรายการที่ %i ส่ง event export = %s', async (index, format) => {
    const exportSpy = vi.fn();
    fixture.componentInstance.export.subscribe(exportSpy);
    const items = await openMenu();
    items[index].querySelector<HTMLElement>('.p-menu-item-link')!.click();
    expect(exportSpy).toHaveBeenCalledTimes(1);
    expect(exportSpy).toHaveBeenCalledWith(format);
  });
});
