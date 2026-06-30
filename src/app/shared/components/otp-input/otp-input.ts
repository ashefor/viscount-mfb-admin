import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  input,
  OnChanges,
  output,
  QueryList,
  signal,
  SimpleChanges,
  TemplateRef,
  ViewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { isString } from '@core/utils/check-types';

export type OtpInputVariant = 'light' | 'dark';
export type OtpInputSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'vmb-otp-input',
  templateUrl: './otp-input.html',
  styleUrl: './otp-input.scss',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OtpInputComponent),
      multi: true,
    },
  ],
})
export class OtpInputComponent implements ControlValueAccessor, OnChanges {
  length = input<number>(6);
  label = input<string>('Activation Code');
  variant = input<OtpInputVariant>('light');
  size = input<OtpInputSize>('md');
  error = input(false, { transform: booleanAttribute });
  disabled = input(false, { transform: booleanAttribute });
  /** Accessible label for screen readers */
  ariaLabel = input<string>('One-time code');

  labelSuffix = input<string | TemplateRef<unknown>>('');
  protected readonly labelSuffixTemplate = computed<TemplateRef<unknown> | null>(() => {
    const h = this.labelSuffix();
    return typeof h !== 'string' ? h : null;
  });

  protected readonly isString = isString;
  complete = output<string>();

  @ViewChildren('cell') cellRefs!: QueryList<ElementRef<HTMLInputElement>>;

  protected readonly cells = signal<string[]>(Array(this.length()).fill(''));
  protected readonly shakeError = signal<boolean>(false);
  protected readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly hasError = computed(() => this.error() || this.shakeError());
  protected readonly gridTemplateColumns = computed(() => `repeat(${this.length()}, minmax(0, 1fr))`);

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['length']) {
      this.resizeCells();
    }
    if (changes['error'] && changes['error'].currentValue === true) {
      this.triggerShake();
    }
  }

  writeValue(value: string): void {
    const chars = (value ?? '').split('').slice(0, this.length());
    const filled = chars.concat(Array(this.length() - chars.length).fill(''));
    this.cells.set(filled);
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  protected onCellInput(event: Event, index: number): void {
    if (this.isDisabled()) return;

    const input = event.target as HTMLInputElement;
    const rawVal = input.value.replace(/\D/g, '');
    const val = rawVal.slice(-1);
    input.value = val;

    const updated = [...this.cells()];
    updated[index] = val;
    this.cells.set(updated);

    if (val && index < this.length() - 1) {
      this.focusCell(index + 1);
    }

    this.emitValue(updated);
  }

  protected onCellKeydown(event: KeyboardEvent, index: number): void {
    if (this.isDisabled()) return;

    if (event.key === 'Backspace' && !this.cells()[index] && index > 0) {
      const updated = [...this.cells()];
      updated[index - 1] = '';
      this.cells.set(updated);
      this.focusCell(index - 1);
      this.emitValue(updated);
    }
  }

  protected onCellPaste(event: ClipboardEvent, index: number): void {
    if (this.isDisabled()) return;

    event.preventDefault();
    const paste = (event.clipboardData?.getData('text') ?? '')
      .replace(/\D/g, '')
      .slice(0, this.length());

    const updated = [...this.cells()];
    paste.split('').forEach((d, i) => {
      if (i < this.length()) updated[i] = d;
    });
    this.cells.set(updated);
    this.emitValue(updated);

    const focusIndex = Math.min(paste.length, this.length() - 1);
    this.focusCell(focusIndex);
  }

  protected onBlur(): void {
    this.onTouched();
  }

  protected trackByIndex(index: number): number {
    return index;
  }

  focusFirst(): void {
    if (this.isDisabled()) return;
    this.focusCell(0);
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  private focusCell(index: number): void {
    const els = this.cellRefs?.toArray();
    if (els?.[index]) {
      els[index].nativeElement.focus();
    }
  }

  private emitValue(cells: string[]): void {
    const value = cells.join('');
    this.onChange(value);
    if (value.length === this.length()) {
      this.complete.emit(value);
    }
  }

  private triggerShake(): void {
    this.shakeError.set(true);
    setTimeout(() => this.shakeError.set(false), 500);
  }

  private resizeCells(): void {
    const nextLength = this.length();
    const current = this.cells().slice(0, nextLength);
    this.cells.set(current.concat(Array(Math.max(nextLength - current.length, 0)).fill('')));
  }
}
