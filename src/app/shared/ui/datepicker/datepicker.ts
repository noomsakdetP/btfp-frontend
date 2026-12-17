import { Directive, OnInit, inject } from '@angular/core';
import { DatePicker } from 'primeng-buddhist-year-datepicker';

/**
 * รูปแบบวันที่ของระบบ (รูปแบบราชการ) เช่น 1 ม.ค. 2569
 * ตามรูปแบบของ PrimeNG: d = วันไม่มี 0 นำหน้า, M = ชื่อเดือนย่อจาก TH_LOCALE, yy = ปี 4 หลัก
 */
export const BTFP_DATE_FORMAT = 'd M yy';

/** ส่วนต่างปี พ.ศ. กับ ค.ศ. */
const BE_OFFSET = 543;

/**
 * ปีที่พิมพ์มาตั้งแต่ค่านี้ขึ้นไปถือเป็น พ.ศ. (2400 = ค.ศ. 1857)
 * ต่ำกว่านี้ถือเป็น ค.ศ. เช่น พิมพ์ 2026 ยังได้ปี ค.ศ. 2026 (แสดง 2569)
 */
const BE_MIN_YEAR = 2400;

/** วันที่แบบตัวเลข วัน/เดือน/ปี คั่นด้วย / - หรือ . เช่น 1/1/2569, 15-03-2569 */
const NUMERIC_DATE = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/;

/** ปี 4 หลักในข้อความ เช่น "1 ม.ค. 2569" */
const YEAR_4 = /(^|\D)(\d{4})(?!\d)/;

/** แปลงปีที่ผู้ใช้พิมพ์เป็น ค.ศ. (ถ้าเป็น พ.ศ.) */
function toGregorianYear(year: number): number {
  return year >= BE_MIN_YEAR ? year - BE_OFFSET : year;
}

/**
 * อ่านวันที่แบบตัวเลข (วัน/เดือน/ปี) คืนค่า Date ค.ศ.
 * ค่าที่ไม่ใช่วันที่จริง เช่น 29/2/2568 (2025 ไม่ใช่ปีอธิกสุรทิน) หรือ 32/1/2569 โยน error แบบเดียวกับ PrimeNG
 */
function parseNumericDate(text: string): Date | null {
  const m = NUMERIC_DATE.exec(text);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]) - 1;
  const year = toGregorianYear(Number(m[3]));
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) throw 'Invalid date';
  return date;
}

/**
 * ค่าเริ่มต้นของช่องเลือกวันที่ตามกฎของระบบ (Figma: Forms/DatePicker)
 *
 * ใช้คู่กับ DatePicker จากแพ็กเกจ primeng-buddhist-year-datepicker (สำเนา DatePicker ของ PrimeNG ที่แสดงปี พ.ศ. ได้)
 * เกาะบนแท็ก p-datepicker ทุกตัวในหน้าที่ import ไม่ต้องใส่ attribute เพิ่ม เขียนแบบเอกสาร PrimeNG ได้เลย
 *
 * ค่าที่ตั้งให้ (ใส่ attribute ทับได้ เช่น placeholder="เลือกวันเริ่มต้น")
 * - isBudhistYear: แสดงปีเป็น พ.ศ. ค่าใน ngModel / FormControl ยังเป็น Date ค.ศ. ส่ง API ได้เลย
 * - dateFormat d M yy (1 ม.ค. 2569) เลือกเดือนเป็น M yy เลือกปีเป็น yy
 * - ไอคอนปฏิทินในช่อง ปุ่ม "วันนี้" และ "ล้าง" ข้อความ "เลือกวันที่" กว้างเต็มช่อง
 * appendTo ต้องใส่เองในหน้า (PrimeNG ไม่ให้ตั้งจากโค้ด) แนะนำ appendTo="body" ทุกครั้ง
 *
 * @example
 * imports: [DatePicker, DatePickerDefaults]   // DatePicker จาก 'primeng-buddhist-year-datepicker'
 * <p-datepicker appendTo="body" inputId="start" [(ngModel)]="startDate" />
 */
@Directive({
  selector: 'p-datepicker, p-datePicker, p-date-picker',
})
export class DatePickerDefaults implements OnInit {
  // property ของ DatePicker เป็น @Input แบบเดิม ตั้งค่าเริ่มต้นได้ และ attribute ในหน้าจะทับทีหลัง
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private readonly dp = inject(DatePicker) as any;

  constructor() {
    const dp = this.dp;
    dp.isBudhistYear = true;
    dp.dateFormat = BTFP_DATE_FORMAT;
    dp.placeholder = 'เลือกวันที่';
    dp.showIcon = true;
    dp.iconDisplay = 'input';
    dp.showButtonBar = true;
    dp.styleClass = 'w-full';

    // แพ็กเกจแสดงปีเป็น พ.ศ. แต่ตอนผู้ใช้พิมพ์วันที่เอง อ่านปีเป็น ค.ศ. ตรง ๆ
    // (พิมพ์ "1 ม.ค. 2569" ได้ปี ค.ศ. 2569 และแสดงเป็น 3112) จึงแปลงปีก่อนส่งให้ PrimeNG อ่าน
    // ใช้กับทุกโหมด (วัน เดือน ปี ช่วงวันที่) เพราะ PrimeNG อ่านข้อความทีละวันผ่าน parseDateTime
    const parseDateTime = dp.parseDateTime.bind(dp) as (text: string) => Date;
    dp.parseDateTime = (text: string): Date => {
      if (!dp.isBudhistYear || dp.inputBudhistYear || dp.timeOnly) return parseDateTime(text);
      const trimmed = text.trim();
      if (dp.view === 'date' && !dp.showTime) {
        const numeric = parseNumericDate(trimmed);
        if (numeric) return numeric;
      }
      const gregorian = trimmed.replace(YEAR_4, (_, before: string, year: string) => before + toGregorianYear(Number(year)));
      return parseDateTime(gregorian);
    };
  }

  ngOnInit(): void {
    const dp = this.dp;
    if (dp.dateFormat === BTFP_DATE_FORMAT) {
      if (dp.view === 'month') dp.dateFormat = 'M yy';
      if (dp.view === 'year') dp.dateFormat = 'yy';
    }
    if (dp.view !== 'date' && dp.placeholder === 'เลือกวันที่') dp.placeholder = dp.view === 'year' ? 'เลือกปี' : 'เลือกเดือน';
  }
}
