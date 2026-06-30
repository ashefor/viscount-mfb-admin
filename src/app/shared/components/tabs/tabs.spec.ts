import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TabComponent } from './tab';
import { TabsComponent } from './tabs';

@Component({
  imports: [TabsComponent, TabComponent],
  template: `
    <vmb-tabs defaultActiveTabId="all">
      <vmb-tab id="all" label="All" />
      <vmb-tab id="active" label="Active" />
      <vmb-tab id="closed" label="Closed" />
    </vmb-tabs>
  `,
})
class UncontrolledTabsHostComponent {}

@Component({
  imports: [TabsComponent, TabComponent],
  template: `
    <vmb-tabs
      [activeTabId]="activeTabId"
      (activeTabIdChange)="activeTabId = $event">
      <vmb-tab id="all" label="All" />
      <vmb-tab id="active" label="Active" />
      <vmb-tab id="closed" label="Closed" />
    </vmb-tabs>
  `,
})
class ControlledTabsHostComponent {
  activeTabId = 'active';
}

describe('TabsComponent', () => {
  it('changes active tab in uncontrolled mode', async () => {
    const fixture = await createFixture(UncontrolledTabsHostComponent);
    const buttons = tabButtons(fixture);

    buttons[1].click();
    fixture.detectChanges();

    expect(buttons[1].classList.contains('active')).toBe(true);
    expect(buttons[1].getAttribute('aria-selected')).toBe('true');
    expect(buttons[0].getAttribute('tabindex')).toBe('-1');
  });

  it('supports controlled active tab state', async () => {
    const fixture = await createFixture(ControlledTabsHostComponent);
    const buttons = tabButtons(fixture);

    expect(buttons[1].classList.contains('active')).toBe(true);

    buttons[2].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.activeTabId).toBe('closed');
    expect(buttons[2].classList.contains('active')).toBe(true);
  });

  it('moves between tabs with keyboard shortcuts', async () => {
    const fixture = await createFixture(UncontrolledTabsHostComponent);
    const buttons = tabButtons(fixture);

    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();

    expect(buttons[1].classList.contains('active')).toBe(true);

    buttons[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();

    expect(buttons[2].classList.contains('active')).toBe(true);

    buttons[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();

    expect(buttons[0].classList.contains('active')).toBe(true);
  });
});

async function createFixture<T>(component: new () => T): Promise<ComponentFixture<T>> {
  await TestBed.configureTestingModule({ imports: [component] }).compileComponents();
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return fixture;
}

function tabButtons<T>(fixture: ComponentFixture<T>): HTMLButtonElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('[role="tab"]'));
}
