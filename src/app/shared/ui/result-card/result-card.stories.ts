import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
// ชื่อ story ซ้ำกับชื่อ class จึง import ผ่าน namespace
import * as c from './result-card';

const meta: Meta = {
  title: 'Components/Public website/Project Result Card',
  tags: ['autodocs'],
  id: 'components-public-result-card',
  decorators: [moduleMetadata({ imports: [c.ResultCard] })],
  parameters: {
    backgrounds: { default: 'white' },
    docs: { description: { component: 'Figma: Public/Project Result Card ผลงานในฐานข้อมูล แบบรูปซ้าย' } },
  },
};
export default meta;

export const ResultCard: StoryObj = {
  name: 'Project Result Card',
  render: () => ({
    template: `
      <div style="max-width:520px">
        <p-result-card image="images/landing/result-1.jpg" category="การศึกษาและรู้เท่าทันสื่อ"
          heading="หลักสูตรนักสืบข่าวดิจิทัลสำหรับโรงเรียน" meta="มูลนิธิสื่อเพื่อเยาวชน 2568" outcome="นำร่อง 35 โรงเรียน" />
      </div>`,
  }),
};
