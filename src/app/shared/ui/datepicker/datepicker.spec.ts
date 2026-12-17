import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DatePicker } from 'primeng-buddhist-year-datepicker';
import { providePrimeNG } from 'primeng/config';
import { TH_LOCALE } from '../../../theme/th-locale';
import { DatePickerDefaults } from './datepicker';

@Component({
  imports: [DatePicker, DatePickerDefaults, FormsModule],
  template: `
    <p-datepicker inputId="d" [(ngModel)]="value" />
    <p-datepicker inputId="m" view="month" [(ngModel)]="month" />
    <p-datepicker inputId="r" selectionMode="range" [(ngModel)]="range" />
  `,
})
class Host {
  value = signal<Date | null>(null);
  month = signal<Date | null>(null);
  range = signal<Date[] | null>(null);
}

/** ค่าที่เก็บเป็น yyyy-mm-dd (ค.ศ.) */
function iso(d: Date | null): string | null {
  if (!d) return null;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

describe('DatePickerDefaults (p-datepicker ปี พ.ศ.)', () => {
  let fixture: ComponentFixture<Host>;

  beforeEach(async () => {
    // ชื่อเดือนภาษาไทยมาจาก TH_LOCALE แบบเดียวกับ app.config.ts
    await TestBed.configureTestingModule({ imports: [Host], providers: [providePrimeNG({ translation: TH_LOCALE })] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function input(id: string): HTMLInputElement {
    return (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(`#${id}`)!;
  }

  /** พิมพ์ข้อความลงช่องเหมือนผู้ใช้ (PrimeNG อ่านค่าตอน input หลังมี keydown) แล้วออกจากช่อง */
  async function type(id: string, text: string) {
    const el = input(id);
    el.focus();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: text.slice(-1), bubbles: true }));
    el.value = text;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function setModel(d: Date) {
    fixture.componentInstance.value.set(d);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  describe('แสดงผล', () => {
    it('ค่า ค.ศ. ในฟอร์ม แสดงเป็น พ.ศ. รูปแบบ 1 ม.ค. 2569', async () => {
      await setModel(new Date(2026, 0, 1));
      expect(input('d').value).toBe('1 ม.ค. 2569');
    });

    it('29 ก.พ. 2024 แสดง 29 ก.พ. 2567', async () => {
      await setModel(new Date(2024, 1, 29));
      expect(input('d').value).toBe('29 ก.พ. 2567');
    });

    it('ตั้งค่าเริ่มต้นตามระบบ: placeholder ไอคอน ปุ่มวันนี้และล้าง', () => {
      expect(input('d').placeholder).toBe('เลือกวันที่');
      expect(input('m').placeholder).toBe('เลือกเดือน');
    });
  });

  describe('พิมพ์วันที่เป็นปี พ.ศ. แล้วเก็บเป็น ค.ศ.', () => {
    it.each([
      ['1 ม.ค. 2569', '2026-01-01', '1 ม.ค. 2569'],
      ['31 ธ.ค. 2568', '2025-12-31', '31 ธ.ค. 2568'],
      ['29 ก.พ. 2567', '2024-02-29', '29 ก.พ. 2567'],
      ['1/1/2569', '2026-01-01', '1 ม.ค. 2569'],
      ['15/03/2569', '2026-03-15', '15 มี.ค. 2569'],
      ['15-3-2569', '2026-03-15', '15 มี.ค. 2569'],
    ])('พิมพ์ "%s" เก็บ %s และแสดง "%s"', async (typed, stored, shown) => {
      await type('d', typed);
      expect(iso(fixture.componentInstance.value())).toBe(stored);
      expect(input('d').value).toBe(shown);
    });

    it('ปี ค.ศ. ที่พิมพ์มา (ต่ำกว่า 2400) ยังรับเป็น ค.ศ. เหมือนเดิม', async () => {
      await type('d', '15 มี.ค. 2026');
      expect(iso(fixture.componentInstance.value())).toBe('2026-03-15');
      expect(input('d').value).toBe('15 มี.ค. 2569');
    });

    it.each(['29 ก.พ. 2568', '32 ม.ค. 2569', 'ไม่ใช่วันที่'])('ค่าที่ไม่ใช่วันที่จริง "%s" ไม่เก็บค่า', async (typed) => {
      await type('d', typed);
      expect(fixture.componentInstance.value()).toBeNull();
    });

    it('ช่วงวันที่ พิมพ์ "1 ม.ค. 2569 - 31 ม.ค. 2569" เก็บทั้งสองวันเป็น ค.ศ.', async () => {
      await type('r', '1 ม.ค. 2569 - 31 ม.ค. 2569');
      expect(fixture.componentInstance.range()?.map(iso)).toEqual(['2026-01-01', '2026-01-31']);
    });

    it('มุมมองเดือน พิมพ์ "มี.ค. 2569" เก็บเดือน มี.ค. 2026', async () => {
      await type('m', 'มี.ค. 2569');
      const m = fixture.componentInstance.month();
      expect(m?.getFullYear()).toBe(2026);
      expect(m?.getMonth()).toBe(2);
    });
  });
});
