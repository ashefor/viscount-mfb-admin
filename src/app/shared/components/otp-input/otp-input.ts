import { NgTemplateOutlet } from '@angular/common';
import {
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

@Component({
  selector: 'vmb-otp-input',
  templateUrl: './otp-input.html',
  styleUrl: './otp-input.css',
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
  error = input<boolean>(false);
  label = input<string>('Activation Code');
  cellStyle = input<string | null>(null);
  /** Accessible label for screen readers */
  ariaLabel = input<string>('One-time code');

   labelSuffix = input<string | TemplateRef<any>>('');
  protected readonly labelSuffixTemplate = computed<TemplateRef<unknown> | null>(() => {
    const h = this.labelSuffix();
    return typeof h !== 'string' ? h : null;
  });

  protected readonly isString = isString;
  complete = output<string>();

  @ViewChildren('cell') cellRefs!: QueryList<ElementRef<HTMLInputElement>>;

  protected readonly cells = signal<string[]>([]);
  protected readonly hasError = signal<boolean>(false);

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['length']) {
      this.cells.set(Array(this.length()).fill(''));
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

  setDisabledState(): void {}

  protected onCellInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const rawVal = input.value.replace(/\D/g, '');
    const val = rawVal.slice(-1); // take only last digit typed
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
    if (event.key === 'Backspace' && !this.cells()[index] && index > 0) {
      const updated = [...this.cells()];
      updated[index - 1] = '';
      this.cells.set(updated);
      this.focusCell(index - 1);
      this.emitValue(updated);
    }
  }

  protected onCellPaste(event: ClipboardEvent, index: number): void {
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
    this.focusCell(0);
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
    this.hasError.set(true);
    setTimeout(() => this.hasError.set(false), 500);
  }
}
