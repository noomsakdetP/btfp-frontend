import { TestBed } from '@angular/core/testing';
import { BTFP_CENTRAL_ICONS } from '../../../theme/central-icons';
import { EmptyState, EmptyStateType } from './empty-state';

describe('EmptyState (p-empty-state)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EmptyState] }).compileComponents();
  });

  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(EmptyState);
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('แสดงหัวข้อและคำอธิบาย', async () => {
    const { el } = await render({ title: 'ยังไม่มีข้อเสนอโครงการ', description: 'เริ่มยื่นข้อเสนอแรกได้เลย' });
    expect(el.querySelector('.empty__title')?.textContent?.trim()).toBe('ยังไม่มีข้อเสนอโครงการ');
    expect(el.querySelector('.empty__desc')?.textContent?.trim()).toBe('เริ่มยื่นข้อเสนอแรกได้เลย');
  });

  it('ไม่ใส่คำอธิบาย ไม่มีย่อหน้าว่าง', async () => {
    const { el } = await render({ title: 'ไม่มีข้อมูล' });
    expect(el.querySelector('.empty__desc')).toBeNull();
  });

  it.each<[EmptyStateType, string]>([
    ['general', 'pi-folder-open'],
    ['no-results', 'search-x'],
    ['no-files', 'file-x'],
    ['error', 'pi-exclamation-triangle'],
  ])('type="%s" ใช้ไอคอน %s', async (type, icon) => {
    const { el } = await render({ title: 'x', type });
    expect(el.querySelector('.empty__icon')!.classList).toContain(`empty__icon--${type}`);
    if (icon.startsWith('pi-')) {
      expect(el.querySelector(`.empty__icon i.${icon}`)).not.toBeNull();
    } else {
      expect(BTFP_CENTRAL_ICONS[icon]).toBeDefined();
      expect(el.querySelector('.empty__icon svg')!.childElementCount).toBeGreaterThan(0);
    }
  });

  describe('ปุ่ม', () => {
    it('ไม่ใส่ actionLabel ไม่มีปุ่ม', async () => {
      const { el } = await render({ title: 'x' });
      expect(el.querySelector('button')).toBeNull();
    });

    it('กดปุ่มแล้วส่ง event action', async () => {
      const { fixture, el } = await render({ title: 'x', actionLabel: 'ยื่นข้อเสนอใหม่' });
      const action = vi.fn();
      fixture.componentInstance.action.subscribe(action);
      const button = el.querySelector('button')!;
      expect(button.textContent?.trim()).toBe('ยื่นข้อเสนอใหม่');
      button.click();
      expect(action).toHaveBeenCalledTimes(1);
    });

    it('type general ปุ่มทึบ type อื่นเป็นปุ่มเส้นขอบ', async () => {
      const general = (await render({ title: 'x', actionLabel: 'ก', type: 'general' })).el.querySelector('button')!;
      const noResults = (await render({ title: 'x', actionLabel: 'ก', type: 'no-results' })).el.querySelector('button')!;
      expect(general.className).not.toContain('p-button-outlined');
      expect(noResults.className).toContain('p-button-outlined');
    });
  });
});
