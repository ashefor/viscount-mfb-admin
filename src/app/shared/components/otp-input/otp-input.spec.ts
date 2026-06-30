import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { OtpInputComponent } from './otp-input';

@Component({
  imports: [ReactiveFormsModule, OtpInputComponent],
  template: `
    <form [formGroup]="form">
      <vmb-otp-input
        formControlName="code"
        label="Security code"
        variant="dark"
        [error]="error"
        (complete)="completed = $event" />
    </form>
  `,
})
class OtpHostComponent {
  readonly form = new FormGroup({
    code: new FormControl('', { nonNullable: true }),
  });
  error = false;
  completed = '';
}

describe('OtpInputComponent', () => {
  let fixture: ComponentFixture<OtpHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OtpHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OtpHostComponent);
    fixture.detectChanges();
  });

  it('supports paste and emits complete value', () => {
    const paste = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(paste, 'clipboardData', {
      value: { getData: () => '123456' },
    });

    cells()[0].dispatchEvent(paste);
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls.code.value).toBe('123456');
    expect(fixture.componentInstance.completed).toBe('123456');
  });

  it('moves back and clears the previous digit on backspace', () => {
    typeDigit(0, '8');
    cells()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls.code.value).toBe('');
    expect(cells()[0].value).toBe('');
  });

  it('reflects disabled and error states', () => {
    fixture.componentInstance.form.controls.code.disable();
    fixture.componentInstance.error = true;
    fixture.detectChanges();

    expect(cells().every((cell) => cell.disabled)).toBe(true);
    expect(fixture.nativeElement.querySelector('.code-wrap')?.classList.contains('has-error')).toBe(true);
  });

  function typeDigit(index: number, value: string): void {
    const cell = cells()[index];
    cell.value = value;
    cell.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }

  function cells(): HTMLInputElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.code-cell'));
  }
});
