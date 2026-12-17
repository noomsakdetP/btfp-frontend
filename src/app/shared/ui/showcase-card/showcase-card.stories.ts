import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
// ชื่อ story ซ้ำกับชื่อ class จึง import ผ่าน namespace
import * as c from './showcase-card';

const meta: Meta = {
  title: 'Components/Public website/Project Showcase Card',
  tags: ['autodocs'],
  id: 'components-public-showcase-card',
  decorators: [moduleMetadata({ imports: [c.ShowcaseCard] })],
  parameters: {
    backgrounds: { default: 'white' },
    docs: { description: { component: 'Figma: Public/Project Showcase Card ผลงานเด่น' } },
  },
};
export default meta;

export const ShowcaseCard: StoryObj = {
  name: 'Project Showcase Card',
  render: () => ({
    template: `
      <div style="max-width:520px">
        <p-showcase-card image="images/landing/showcase-1.jpg" meta="ทุนประเภท 1 2568" heading="เครือข่ายสื่อสารฉุกเฉินสำหรับชุมชนพื้นที่สูง"
          org="มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา" description="เชื่อมศูนย์ประสานงานชุมชนกับหน่วยแพทย์และระบบเตือนภัยในพื้นที่สัญญาณจำกัด"
          outcome="เข้าถึง 18 ชุมชน อาสาสมัคร 240 คน" />
      </div>`,
  }),
};
