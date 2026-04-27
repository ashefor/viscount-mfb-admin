import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'vmb-page-eyebrow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-block;' },
  template: `
    <div class="page-eyebrow"
      [style.color]="color() || null"
      [style.background-color]="backgroundColor() || null">
      {{ label() }}
    </div>
  `,
  styleUrl: './page-eyebrow.scss',
})
export class PageEyebrowComponent {
  label = input.required<string>();
  color = input<string>('');
  backgroundColor = input<string>('');
}
