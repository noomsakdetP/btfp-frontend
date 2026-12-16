import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiIcon } from '../icon/icon';

/** p-showcase-card : ผลงานเด่น (Figma: Public/Project Showcase Card) */
@Component({
  selector: 'p-showcase-card',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cover">
      <img [src]="image()" alt="" loading="lazy" />
      <span class="badge">ภาพประกอบ</span>
    </div>
    <div class="body">
      <p class="meta">{{ meta() }}</p>
      <h3 class="title">{{ heading() }}</h3>
      <p class="org">{{ org() }}</p>
      <p class="desc">{{ description() }}</p>
      <p class="outcome"><p-ui-icon name="trending-up" size="16" />{{ outcome() }}</p>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--p-surface-raised);
      border: 1px solid var(--p-border-subtle);
      border-radius: var(--p-radius-card);
    }
    .cover {
      position: relative;
      aspect-ratio: 517 / 270;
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
      flex: 1;
      flex-direction: column;
      gap: 8px;
      padding: 24px;
    }
    .meta {
      margin: 0;
      font-size: var(--p-typography-body-s-medium-size);
      font-weight: var(--p-typography-body-s-medium-weight);
      color: var(--p-action-link);
    }
    .title {
      font-size: var(--p-typography-h2-size);
      line-height: 1.35;
    }
    .org {
      margin: 0;
      font-size: var(--p-typography-body-s-medium-size);
      font-weight: var(--p-typography-body-s-medium-weight);
      color: var(--p-text-secondary);
    }
    .desc {
      margin: 8px 0 0;
      font-size: var(--p-typography-body-s-size);
    }
    .outcome {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: auto 0 0;
      padding-top: 16px;
      border-top: 1px solid var(--p-border-subtle);
      font-size: var(--p-typography-body-s-medium-size);
      font-weight: var(--p-typography-body-s-medium-weight);
      color: var(--p-success-text);
    }
  `,
})
export class ShowcaseCard {
  readonly image = input.required<string>();
  readonly meta = input<string>('');
  readonly heading = input.required<string>();
  readonly org = input<string>('');
  readonly description = input<string>('');
  readonly outcome = input<string>('');
}
