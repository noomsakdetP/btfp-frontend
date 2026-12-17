import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
// ชื่อ story ซ้ำกับชื่อ class จึง import ผ่าน namespace
import * as c from './section-header';

const meta: Meta = {
  title: 'Components/Public website/Section Header',
  tags: ['autodocs'],
  id: 'components-public-section-header',
  decorators: [moduleMetadata({ imports: [c.SectionHeader] })],
  parameters: {
    backgrounds: { default: 'white' },
    docs: { description: { component: 'Figma: Public/Section Header หัวข้อของแต่ละส่วนในเว็บไซต์สาธารณะ' } },
  },
};
export default meta;

export const SectionHeader: StoryObj = {
  name: 'Section Header',
  render: () => ({
    template: `
      <p-section-header eyebrow="ประกาศทุนที่เปิดรับ" heading="โอกาสทุนสำหรับโครงการที่พร้อมสร้างผลลัพธ์"
        description="ตรวจสอบประเภททุน วัตถุประสงค์ตามมาตรา 52 หรือ TOR และกำหนดส่งข้อเสนอของแต่ละประกาศ">
        <a href="#" style="color:var(--p-action-link)">ดูประกาศทั้งหมด</a>
      </p-section-header>`,
  }),
};
