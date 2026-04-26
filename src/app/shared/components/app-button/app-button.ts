import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

export type ButtonTheme = 'primary' | 'secondary';
export type ButtonFill = 'block' | 'clear' | 'outline';
export type ButtonWidth = 'full' | 'auto';

@Component({
  selector: 'app-button',
  templateUrl: './app-button.html',
  styleUrl: './app-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.btn-loading]': 'loading()',
    '[class.btn-disabled]': 'disabled() || loading()',
  },
})
export class AppButtonComponent {
  label = input.required<string>();
  theme = input<ButtonTheme>('primary');
  fill = input<ButtonFill>('block');
  loading = input<boolean>(false);
  disabled = input<boolean>(false);
  type = input<'button' | 'submit' | 'reset'>('button');
  showIcon = input(true, { transform: booleanAttribute });

  clicked = output<void>();

  onClick(): void {
    if (!this.disabled() && !this.loading()) {
      this.clicked.emit();
    }
  }
}
