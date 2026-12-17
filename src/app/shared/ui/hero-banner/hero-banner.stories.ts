import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { Button } from 'primeng/button';
import { UiIcon } from '../icon/icon';
// ชื่อ story ซ้ำกับชื่อ class จึง import ผ่าน namespace
import * as c from './hero-banner';

const meta: Meta = {
  title: 'Components/Public website/Hero Banner',
  tags: ['autodocs'],
  id: 'components-public-hero-banner',
  decorators: [moduleMetadata({ imports: [Button, UiIcon, c.HeroBanner, c.HeroSlide] })],
  parameters: {
    backgrounds: { default: 'white' },
    docs: { description: { component: 'Figma: Domain/Hero Banner ใช้ในหน้าแรกสาธารณะ รับค่าเป็น attribute ธรรมดา ใช้ในหน้าหุ่นจำลองได้โดยไม่มี binding' } },
  },
};
export default meta;

export const HeroBanner: StoryObj = {
  name: 'Hero Banner (สไลด์)',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Figma: Domain/Hero Banner เลื่อนเองทุก 4 วินาที (interval="0" เพื่อปิด) หยุดเมื่อชี้เมาส์หรือโฟกัส ลูกศรซ้ายขวา ปุ่มลูกศรบนคีย์บอร์ด ปัดบนจอสัมผัส และจุดเลือกสไลด์ รูปเดียวใช้ทั้งคอมพิวเตอร์และมือถือ (1920x720 มือถือครอปช่วงกลาง) รูปห้ามมีตัวหนังสือ หัวข้อ คำอธิบาย ป้าย และปุ่มเป็นข้อความ HTML ที่วางทับ ใส่ overlay ทุกสไลด์ ตามกฎหลังบ้าน CT-01',
      },
    },
  },
  render: () => ({
    template: `
      <p-hero-banner label="ประกาศและผลงานเด่น">
        <p-hero-slide image="images/landing/hero-slide-1.jpg" overlay>
          <h1>เปิดรับข้อเสนอโครงการ<br class="hidden md:inline" /> เพื่อขอรับทุนจาก กสทช.</h1>
          <p>สนับสนุนการพัฒนาเทคโนโลยี นวัตกรรม และการสื่อสาร เพื่อประโยชน์สูงสุดของประชาชน</p>
          <p-button size="large"><span>ดูประกาศทุนทั้งหมด</span><p-ui-icon name="pi-chevron-right" size="20" /></p-button>
        </p-hero-slide>
        <p-hero-slide image="images/landing/hero-slide-2.jpg" overlay tag="ทุนประเภท 2 เปิดรับแล้ว" tagSeverity="success">
          <h2>ทุนวิจัยและพัฒนาด้านโทรคมนาคม<br class="hidden md:inline" /> เพื่อประโยชน์สาธารณะ ปี 2570</h2>
          <p>ยื่นข้อเสนอโครงการได้ถึงวันที่ 31 ต.ค. 2569 ผ่านระบบออนไลน์</p>
          <p-button size="large"><span>ยื่นข้อเสนอ</span><p-ui-icon name="pi-chevron-right" size="20" /></p-button>
        </p-hero-slide>
        <p-hero-slide image="images/landing/hero-slide-3.jpg" overlay tag="ผลงานเด่น">
          <h2>ผลงานทุน กทปส. ที่ต่อยอด<br class="hidden md:inline" /> สู่การใช้งานจริงในชุมชน</h2>
          <p>รวมผลงานวิจัยและนวัตกรรมจากหน่วยงานผู้รับทุนทั่วประเทศ</p>
          <p-button size="large"><span>ดูผลงานทั้งหมด</span><p-ui-icon name="pi-chevron-right" size="20" /></p-button>
        </p-hero-slide>
      </p-hero-banner>`,
  }),
};
