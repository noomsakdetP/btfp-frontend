import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BTFP_CENTRAL_ICONS } from '../../../theme/central-icons';
import { BTFP_STATUS, StatusTag, StatusType } from './status-tag';

/** ไอคอนที่แสดงใน p-status-tag: ชื่อ PrimeIcons (pi-xxx) หรือ 'svg' ถ้าเป็น Icon กลาง หรือ null ถ้าไม่มี */
function renderedIcon(host: HTMLElement): string | null {
  const i = host.querySelector('p-ui-icon i');
  if (i) return Array.from(i.classList).find((c) => c.startsWith('pi-')) ?? null;
  return host.querySelector('p-ui-icon svg') ? 'svg' : null;
}

const STATUSES = Object.keys(BTFP_STATUS) as StatusType[];

describe('StatusTag (p-status-tag)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StatusTag] }).compileComponents();
  });

  async function renderStatus(status: StatusType) {
    const fixture = TestBed.createComponent(StatusTag);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('มีครบ 14 สถานะตาม Figma', () => {
    expect(STATUSES).toHaveLength(14);
  });

  describe.each(STATUSES)('status="%s"', (status) => {
    const expected = BTFP_STATUS[status];

    it(`แสดงข้อความ "${expected.label}"`, async () => {
      const el = await renderStatus(status);
      expect(el.querySelector('.label')?.textContent?.trim()).toBe(expected.label);
    });

    it(`สี ${expected.severity}`, async () => {
      const el = await renderStatus(status);
      expect(el.getAttribute('data-severity')).toBe(expected.severity);
    });

    it(`ไอคอน ${expected.icon}`, async () => {
      const el = await renderStatus(status);
      if (expected.icon.startsWith('pi-')) {
        expect(renderedIcon(el)).toBe(expected.icon);
      } else {
        // Icon กลางต้องมีอยู่จริงใน central-icons.ts และวาดเป็น svg ที่มีเส้นอยู่ข้างใน
        expect(BTFP_CENTRAL_ICONS[expected.icon]).toBeDefined();
        expect(renderedIcon(el)).toBe('svg');
        expect(el.querySelector('p-ui-icon svg')!.childElementCount).toBeGreaterThan(0);
      }
    });
  });

  it('ไม่มีสถานะไหนใช้ข้อความหรือคู่สีกับไอคอนซ้ำกัน', () => {
    const labels = STATUSES.map((s) => BTFP_STATUS[s].label);
    expect(new Set(labels).size).toBe(labels.length);
    const combos = STATUSES.map((s) => `${BTFP_STATUS[s].severity}|${BTFP_STATUS[s].icon}`);
    expect(new Set(combos).size).toBe(combos.length);
  });

  it('ข้อความไม่มี "—" และ "•" (กฎข้อความบนหน้าจอ)', () => {
    for (const s of STATUSES) expect(BTFP_STATUS[s].label).not.toMatch(/[—•]/);
  });

  describe('ใส่ severity + icon + ข้อความเอง', () => {
    @Component({
      imports: [StatusTag],
      template: `
        <p-status-tag id="custom" severity="teal" icon="pi-check-circle">ตรวจแล้ว</p-status-tag>
        <p-status-tag id="override" status="review" severity="danger" icon="pi-ban">ข้อความเอง</p-status-tag>
        <p-status-tag id="empty" />
      `,
    })
    class Host {}

    async function renderHost() {
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      await fixture.whenStable();
      return fixture.nativeElement as HTMLElement;
    }

    it('แสดงสี ไอคอน และข้อความที่ใส่', async () => {
      const el = (await renderHost()).querySelector<HTMLElement>('#custom')!;
      expect(el.getAttribute('data-severity')).toBe('teal');
      expect(renderedIcon(el)).toBe('pi-check-circle');
      expect(el.querySelector('.label')?.textContent?.trim()).toBe('ตรวจแล้ว');
    });

    it('ใส่ status แล้วยังเปลี่ยนสี ไอคอน และข้อความได้', async () => {
      const el = (await renderHost()).querySelector<HTMLElement>('#override')!;
      expect(el.getAttribute('data-severity')).toBe('danger');
      expect(renderedIcon(el)).toBe('pi-ban');
      expect(el.querySelector('.label')?.textContent?.trim()).toBe('ข้อความเอง');
    });

    it('ไม่ใส่อะไรเลย ใช้สี info ไม่มีไอคอน', async () => {
      const el = (await renderHost()).querySelector<HTMLElement>('#empty')!;
      expect(el.getAttribute('data-severity')).toBe('info');
      expect(renderedIcon(el)).toBeNull();
    });
  });
});
