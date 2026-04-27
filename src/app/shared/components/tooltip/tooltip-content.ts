import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'vmb-tooltip-content',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(4px)' }),
        animate('180ms cubic-bezier(0.2, 0.7, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
  template: `
    <div class="tooltip-box" @fadeIn role="tooltip">{{ text() }}</div>
  `,
  styles: [`
    :host { display: block; }
    .tooltip-box {
      padding: 8px 12px;
      max-width: 240px;
      background: var(--navy-card, #142347);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      font-family: var(--body);
      font-size: 12px;
      font-weight: 400;
      line-height: 1.5;
      color: rgba(244, 245, 249, 0.9);
      box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.4);
      pointer-events: none;
      white-space: normal;
    }
  `],
})
export class TooltipContentComponent {
  text = input.required<string>();
}
