import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AmountInputComponent } from './amount-input';

@Component({
  imports: [ReactiveFormsModule, AmountInputComponent],
  template: `
    <form [formGroup]="form">
      <vmb-amount-input
        formControlName="amount"
        label="Amount"
        labelHint="Min ₦100"
        variant="dark"
        [locked]="locked"
        [presets]="[500, 1000]" />
    </form>
  `,
})
class AmountHostComponent {
  readonly form = new FormGroup({
    amount: new FormControl(0, { nonNullable: true }),
  });
  locked = false;
}

describe('AmountInputComponent', () => {
  let fixture: ComponentFixture<AmountHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AmountHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AmountHostComponent);
    fixture.detectChanges();
  });

  it('formats typed values and emits a numeric form value', () => {
    const input = inputElement();
    input.value = '1234.567';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(input.value).toBe('1,234.56');
    expect(fixture.componentInstance.form.controls.amount.value).toBe(1234.56);
  });

  it('applies preset values', () => {
    presetButtons()[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls.amount.value).toBe(500);
    expect(inputElement().value).toBe('500');
  });

  it('respects locked state', () => {
    const lockedFixture = TestBed.createComponent(AmountHostComponent);
    lockedFixture.componentInstance.locked = true;
    lockedFixture.detectChanges();
    const lockedInput = lockedFixture.nativeElement.querySelector('.amount-input') as HTMLInputElement;
    const lockedPresets = lockedFixture.nativeElement.querySelectorAll('.preset-chip');

    expect(lockedInput.readOnly).toBe(true);
    expect(lockedPresets.length).toBe(0);
  });

  function inputElement(): HTMLInputElement {
    const input = fixture.nativeElement.querySelector('.amount-input');
    if (!(input instanceof HTMLInputElement)) throw new Error('Amount input was not rendered');
    return input;
  }

  function presetButtons(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.preset-chip'));
  }
});
