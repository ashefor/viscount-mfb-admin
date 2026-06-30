import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

export type ButtonTheme = 'primary' | 'secondary' | 'gold' | 'white' | 'neutral';
export type ButtonFill = 'block' | 'clear' | 'outline';
export type ButtonSize = 'small' | 'medium' | 'large';
export type ButtonVariant = 'light' | 'dark';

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
  size = input<ButtonSize>('medium');
  variant = input<ButtonVariant>('light');
  loading = input<boolean>(false);
  disabled = input<boolean>(false);
  type = input<'button' | 'submit' | 'reset'>('button');
  showIcon = input(false, { transform: booleanAttribute });
  iconPosition = input<'before' | 'after'>('after');
  isNavigation = input(false, { transform: booleanAttribute });

  clicked = output<void>();
  protected readonly isInactive = computed(() => this.disabled() || this.loading());

  onClick(): void {
    if (!this.isInactive()) {
      this.clicked.emit();
    }
  }
}
