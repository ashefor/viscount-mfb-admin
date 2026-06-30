import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppButtonComponent } from './app-button';

describe('AppButtonComponent', () => {
  let fixture: ComponentFixture<AppButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AppButtonComponent);
    fixture.componentRef.setInput('label', 'Save');
    fixture.detectChanges();
  });

  it('prevents clicks while disabled', () => {
    let clicks = 0;
    fixture.componentInstance.clicked.subscribe(() => clicks++);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    const button = buttonElement();
    button.click();

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(clicks).toBe(0);
  });

  it('reflects loading and dark variant state', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('variant', 'dark');
    fixture.detectChanges();

    const button = buttonElement();

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.classList.contains('variant-dark')).toBe(true);
  });

  function buttonElement(): HTMLButtonElement {
    const button = fixture.nativeElement.querySelector('button');
    if (!(button instanceof HTMLButtonElement)) throw new Error('Button was not rendered');
    return button;
  }
});
