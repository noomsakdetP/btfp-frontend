import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
// ชื่อ story ซ้ำกับชื่อ class จึง import ผ่าน namespace
import * as c from './grant-call-card';

const meta: Meta = {
  title: 'Components/Public website/Grant Call Card',
  tags: ['autodocs'],
  id: 'components-public-grant-call-card',
  decorators: [moduleMetadata({ imports: [c.GrantCallCard] })],
  parameters: {
    backgrounds: { default: 'white' },
    docs: { description: { component: 'Figma: Domain/Grant Call Card การ์ดประกาศทุน 3 สถานะ' } },
  },
};
export default meta;

export const GrantCallCard: StoryObj = {
  name: 'Grant Call Card (3 สถานะ)',
  render: () => ({
    template: `
      <div class="grid gap-6 md:grid-cols-3">
        <p-grant-call-card image="images/landing/cover-1.jpg" sector="กิจการโทรคมนาคม" grantType="ทุนประเภท 1" state="open"
          heading="ทุนประเภท 1 ประจำปี 2569" deadline="ปิดรับ 30 พ.ย. 2569 เวลา 16:30 น."
          scope="มาตรา 52(1)–(6) เลือกวัตถุประสงค์ได้ 1 ข้อ" budget="วงเงินรวม 150,000,000 บาท" />
        <p-grant-call-card image="images/landing/cover-2.jpg" sector="ทุกด้านกิจการ" grantType="ทุนประเภท 2" state="closing-soon"
          heading="ทุนประเภท 2 TOR ทักษะดิจิทัลชุมชน" deadline="ปิดรับ 3 ต.ค. 2569 เหลืออีก 3 วัน"
          scope="ตามนโยบายคณะกรรมการบริหารกองทุน" budget="วงเงินรวม 150,000,000 บาท" />
        <p-grant-call-card image="images/landing/cover-3.jpg" sector="ทุกด้านกิจการ" grantType="ทุนประเภท 2" state="closed"
          heading="ทุนประเภท 2 โครงการต่อเนื่อง" deadline="ปิดรับเมื่อ 15 ก.ย. 2569"
          scope="ต่อยอดโครงการทุนประเภท 2 ที่ปิดแล้ว" budget="วงเงินรวม 150,000,000 บาท" />
      </div>`,
  }),
};
