import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
// ชื่อ story ซ้ำกับชื่อ class จึง import ผ่าน namespace
import * as c from './news-card';

const meta: Meta = {
  title: 'Components/Public website/News Card',
  tags: ['autodocs'],
  id: 'components-public-news-card',
  decorators: [moduleMetadata({ imports: [c.NewsCard] })],
  parameters: {
    backgrounds: { default: 'white' },
    docs: { description: { component: 'Figma: Public/News Card ข่าวสาร' } },
  },
};
export default meta;

export const NewsCard: StoryObj = {
  name: 'News Card',
  render: () => ({
    template: `
      <div style="max-width:520px">
        <p-news-card image="images/landing/news-1.jpg" day="30" month="พ.ย. 69" category="กำหนดการ"
          heading="วันสุดท้ายรับข้อเสนอโครงการทุนประเภท 1 ประจำปี 2569"
          description="ระบบปิดรับข้อเสนอเวลา 16.30 น. ควรส่งล่วงหน้าเพื่อเผื่อเวลาตรวจสอบเอกสาร" />
      </div>`,
  }),
};
