import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
// ชื่อ story ซ้ำกับชื่อ class จึง import ผ่าน namespace
import * as c from './process-step';

const meta: Meta = {
  title: 'Components/Public website/Process Step',
  tags: ['autodocs'],
  id: 'components-public-process-step',
  decorators: [moduleMetadata({ imports: [c.ProcessStep] })],
  parameters: {
    backgrounds: { default: 'white' },
    docs: { description: { component: 'Figma: Public/Process Step ขั้นตอนการสมัคร วางบนพื้นน้ำเงินเข้ม' } },
  },
};
export default meta;

export const ProcessStep: StoryObj = {
  name: 'Process Step',
  render: () => ({
    template: `
      <div class="grid gap-5 p-6 md:grid-cols-2" style="background:var(--p-navy-900)">
        <p-process-step step="01" icon="user-check" heading="ลงทะเบียนและยืนยันตัวตน" description="สร้างบัญชีหน่วยงาน และยืนยันตัวตนด้วยรหัส OTP ทางอีเมลทุกครั้งที่เข้าสู่ระบบ" />
        <p-process-step step="02" icon="pi-filter" heading="เลือกประกาศและขอบเขต" description="เลือกประเภททุน วัตถุประสงค์ตามมาตรา 52 หรือ TOR" />
      </div>`,
  }),
};
