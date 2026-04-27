import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  linkedSignal,
  signal,
  TemplateRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { isString } from '@core/utils/check-types';
import { SvgIcon } from '../svg-icon/svg-icon';

export type PasswordStrength = 'none' | 'weak' | 'fair' | 'good' | 'strong';

interface StrengthResult {
  score: number;
  label: string;
  level: PasswordStrength;
}

@Component({
  selector: 'app-input',
  templateUrl: './app-input.html',
  styleUrl: './app-input.scss',
  imports: [NgTemplateOutlet, SvgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputComponent),
      multi: true,
    },
  ],
})
export class AppInputComponent implements ControlValueAccessor {
  label = input<string>('');
  type = input<string>('text');
  placeholder = input<string>('');
  disabled = input(false, { transform: booleanAttribute });

  prefixIcon = input<string>('');

  suffixIcon = input<string>('');

  suffixIconLocked = input(false, { transform: booleanAttribute });

  labelHint = input<string | TemplateRef<any>>('');
  protected readonly labelHintTemplate = computed<TemplateRef<unknown> | null>(() => {
    const h = this.labelHint();
    return typeof h !== 'string' ? h : null;
  });

  showPasswordStrength = input(false, { transform: booleanAttribute });
  value = input<string>('');

  variant = input<'light' | 'dark'>('light');
  size = input<'sm' | 'md' | 'lg'>('md');

  protected readonly isDark = computed(() => this.variant() === 'dark');

  protected readonly internalValue = linkedSignal(() => this.value());
  protected readonly showPassword = signal<boolean>(false);
  protected readonly isTouched = signal<boolean>(false);

  protected readonly effectiveType = computed<string>(() => {
    if (this.type() === 'password') {
      return this.showPassword() ? 'text' : 'password';
    }
    return this.type();
  });

  protected readonly isString = isString;
  protected readonly isFilled = computed(() => !!this.internalValue());
  protected readonly isPassword = computed(() => this.type() === 'password');

  protected readonly hasPrefixIcon = computed(() => !!this.prefixIcon());
  protected readonly hasSuffixIcon = computed(
    () => this.isPassword() || !!this.suffixIcon()
  );

  protected readonly strength = computed<StrengthResult>(() => {
    if (!this.isPassword()) return { score: 0, label: '', level: 'none' };
    const pwd = this.internalValue();
    if (!pwd) return { score: 0, label: 'Enter a password', level: 'none' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1) return { score, label: 'Weak', level: 'weak' };
    if (score === 2) return { score, label: 'Fair', level: 'fair' };
    if (score === 3) return { score, label: 'Good', level: 'good' };
    return { score: 4, label: 'Strong', level: 'strong' };
  });

  private onChange: (v: string) => void = () => { };
  private onTouched: () => void = () => { };

  writeValue(value: string): void {
    this.internalValue.set(value ?? '');
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // disabled is an input(); Angular forms call this but we reflect via the input signal
    // For programmatic disable support we track it here too
    this._formDisabled.set(isDisabled);
  }

  protected readonly _formDisabled = signal<boolean>(false);
  protected readonly isDisabled = computed(
    () => this.disabled() || this._formDisabled()
  );

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.internalValue.set(value);
    this.onChange(value);
  }

  protected onBlur(): void {
    this.isTouched.set(true);
    this.onTouched();
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  protected segmentClass(index: number): string {
    const s = this.strength();
    const filledUpTo =
      s.level === 'none' ? 0 :
        s.level === 'weak' ? 1 :
          s.level === 'fair' ? 2 :
            s.level === 'good' ? 3 : 4;
    if (index >= filledUpTo) return 'strength-segment';
    return `strength-segment ${s.level}`;
  }
}
