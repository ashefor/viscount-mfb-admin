import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
  TemplateRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { isString } from '@core/utils/check-types';

export type AmountInputVariant = 'light' | 'dark';

let nextAmountInputId = 0;

@Component({
  selector: 'vmb-amount-input',
  imports: [NgTemplateOutlet],
  templateUrl: './amount-input.html',
  styleUrl: './amount-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AmountInputComponent),
      multi: true,
    },
  ],
})
export class AmountInputComponent implements ControlValueAccessor {
  label = input<string>('Amount');
  labelHint = input<string | TemplateRef<unknown>>('');
  currency = input<string>('₦');
  placeholder = input<string>('0.00');
  locked = input(false, { transform: booleanAttribute });
  variant = input<AmountInputVariant>('light');
  presets = input<readonly number[]>([]);

  protected readonly inputId = `vmb-amount-input-${++nextAmountInputId}`;
  protected readonly displayValue = signal('');
  protected readonly formDisabled = signal(false);
  protected readonly isString = isString;
  protected readonly labelHintTemplate = computed<TemplateRef<unknown> | null>(() => {
    const hint = this.labelHint();
    return typeof hint !== 'string' ? hint : null;
  });
  protected readonly isDisabled = computed(() => this.formDisabled());
  protected readonly isLocked = computed(() => this.locked() || this.isDisabled());
  protected readonly hasPresets = computed(() => this.presets().length > 0 && !this.isLocked());

  private onChange: (value: number) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: number | null): void {
    const amount = this.normalizeAmount(value);
    this.displayValue.set(amount > 0 ? this.formatDisplayValue(amount) : '');
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    if (this.isLocked()) return;

    const inputElement = event.target as HTMLInputElement;
    const formatted = this.formatInputText(inputElement.value);
    const amount = this.parseAmount(formatted);
    inputElement.value = formatted;
    this.displayValue.set(formatted);
    this.onChange(amount);
  }

  protected onBlur(): void {
    this.onTouched();
  }

  protected selectPreset(amount: number): void {
    if (this.isLocked()) return;

    const normalized = this.normalizeAmount(amount);
    this.displayValue.set(this.formatDisplayValue(normalized));
    this.onChange(normalized);
    this.onTouched();
  }

  protected formatPreset(amount: number): string {
    return `${this.currency()}${amount.toLocaleString('en-NG')}`;
  }

  private normalizeAmount(value: number | null): number {
    return Number.isFinite(value) && value !== null ? Math.max(value, 0) : 0;
  }

  private formatDisplayValue(value: number): string {
    const hasDecimals = !Number.isInteger(value);
    return value.toLocaleString('en-NG', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    });
  }

  private formatInputText(value: string): string {
    const clean = value.replace(/[^\d.]/g, '');
    const [integerPart = '', decimalPart, ...extra] = clean.split('.');
    if (extra.length > 0) return this.displayValue();

    const normalizedInteger = integerPart.replace(/^0+(?=\d)/, '');
    const integer = normalizedInteger.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (decimalPart !== undefined) return `${integer}.${decimalPart.slice(0, 2)}`;
    return integer;
  }

  private parseAmount(value: string): number {
    return Number.parseFloat(value.replace(/,/g, '')) || 0;
  }
}
