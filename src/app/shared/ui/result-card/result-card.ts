import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiIcon } from '../icon/icon';

/** p-result-card : ผลงานในฐานข้อมูล แบบรูปซ้าย (Figma: Public/Project Result Card) */
@Component({
  selector: 'p-result-card',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cover">
      <img [src]="image()" alt="" loading="lazy" />
      <span class="badge">ภาพประกอบ</span>
    </div>
    <div class="body">
      <p class="category">{{ category() }}</p>
      <h3 class="title">{{ heading() }}</h3>
      <p class="meta">{{ meta() }}</p>
      <p class="outcome"><p-ui-icon name="pi-check-circle" size="16" />{{ outcome() }}</p>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 180px minmax(0, 1fr);
      min-height: 230px;
      overflow: hidden;
      background: var(--p-bg-subtle);
      border: 1px solid var(--p-border-subtle);
      border-radius: var(--p-radius-card);
    }
    .cover {
      position: relative;
    }
    .cover img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .badge {
      position: absolute;
      top: 12px;
      left: 12px;
      padding: 2px 8px;
      border-radius: var(--p-radius-tag);
      background: var(--p-badge-on-image);
      font-size: var(--p-typography-caption-size);
      color: var(--p-text-secondary);
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 20px;
    }
    .category {
      margin: 0;
      font-size: var(--p-typography-caption-size);
      color: var(--p-action-link);
    }
    .title {
      font-size: var(--p-typography-body-l-size);
      line-height: 1.35;
    }
    .meta {
      margin: 0;
      font-size: var(--p-typography-caption-size);
      color: var(--p-text-secondary);
    }
    .outcome {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 4px 0 0;
      font-size: var(--p-typography-body-s-medium-size);
      font-weight: var(--p-typography-body-s-medium-weight);
      color: var(--p-success-text);
    }
  `,
})
export class ResultCard {
  readonly image = input.required<string>();
  readonly category = input<string>('');
  readonly heading = input.required<string>();
  readonly meta = input<string>('');
  readonly outcome = input<string>('');
}
