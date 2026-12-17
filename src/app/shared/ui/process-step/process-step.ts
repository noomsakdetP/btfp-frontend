import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiIcon } from '../icon/icon';

/** p-process-step : ขั้นตอนการสมัคร (Figma: Public/Process Step) วางบนพื้นน้ำเงินเข้ม */
@Component({
  selector: 'p-process-step',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-between">
      <span class="num">{{ step() }}</span>
      <span class="icon"><p-ui-icon [name]="icon()" size="20" /></span>
    </div>
    <h3 class="title">{{ heading() }}</h3>
    <p class="desc">{{ description() }}</p>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 26px;
      min-height: 250px;
      border-radius: var(--p-radius-card);
      background: var(--p-navy-800);
    }
    .num {
      font-family: var(--p-font-heading);
      font-size: var(--p-typography-h1-size);
      font-weight: var(--p-typography-h1-weight);
      line-height: 1.2;
      color: var(--p-cyan-200);
    }
    .icon {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: var(--p-radius-full);
      background: var(--p-action-primary);
      color: var(--p-text-inverse);
    }
    .title {
      font-size: var(--p-typography-h3-size);
      color: var(--p-text-inverse);
    }
    .desc {
      margin: 0;
      font-size: var(--p-typography-body-s-size);
      color: var(--p-text-inverse-secondary);
    }
  `,
})
export class ProcessStep {
  readonly step = input.required<string>();
  readonly icon = input.required<string>();
  readonly heading = input.required<string>();
  readonly description = input<string>('');
}
