import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** p-news-card : ข่าวสาร (Figma: Public/News Card) */
@Component({
  selector: 'p-news-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cover">
      <img [src]="image()" alt="" loading="lazy" />
      <span class="date">
        <span class="day">{{ day() }}</span>
        <span class="month">{{ month() }}</span>
      </span>
    </div>
    <div class="body">
      <p class="category">{{ category() }}</p>
      <h3 class="title">{{ heading() }}</h3>
      <p class="desc">{{ description() }}</p>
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
      aspect-ratio: 517 / 260;
    }
    .cover img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .date {
      position: absolute;
      top: 12px;
      left: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 60px;
      padding: 8px 10px;
      border-radius: var(--p-radius-button);
      background: var(--p-surface-raised);
    }
    .day {
      font-family: var(--p-font-heading);
      font-size: var(--p-typography-h1-size);
      font-weight: var(--p-typography-h1-weight);
      line-height: 1.1;
      color: var(--p-action-link);
    }
    .month {
      font-size: var(--p-typography-caption-size);
      color: var(--p-text-secondary);
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 20px;
    }
    .category {
      margin: 0;
      font-size: var(--p-typography-body-s-medium-size);
      font-weight: var(--p-typography-body-s-medium-weight);
      color: var(--p-action-link);
    }
    .title {
      font-size: var(--p-typography-body-l-size);
      line-height: 1.35;
      white-space: pre-line;
    }
    .desc {
      margin: 4px 0 0;
      font-size: var(--p-typography-body-s-size);
      color: var(--p-text-secondary);
    }
  `,
})
export class NewsCard {
  readonly image = input.required<string>();
  readonly day = input.required<string>();
  readonly month = input.required<string>();
  readonly category = input<string>('');
  readonly heading = input.required<string>();
  readonly description = input<string>('');
}
