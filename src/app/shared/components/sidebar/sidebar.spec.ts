import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SidebarComponent } from './sidebar';

@Component({
  template: '',
})
class EmptyRouteComponent {}

describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        provideRouter([
          { path: 'transfers/send-money', component: EmptyRouteComponent },
          { path: 'transfers/bulk', component: EmptyRouteComponent },
          { path: 'transfers/approvals', component: EmptyRouteComponent },
          { path: 'transfers/beneficiaries', component: EmptyRouteComponent },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    await router.navigateByUrl('/transfers/send-money');
    fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();
  });

  it('opens transfers accordion and marks send money as active and current', () => {
    const host = fixture.nativeElement as HTMLElement;
    const trigger = host.querySelector<HTMLButtonElement>('.sb-accordion-trigger');
    const link = host.querySelector('a[routerLink="/transfers/send-money"]');

    expect(trigger?.classList.contains('active')).toBe(true);
    expect(trigger?.getAttribute('aria-expanded')).toBe('true');
    expect(link?.classList.contains('active')).toBe(true);
    expect(link?.getAttribute('aria-current')).toBe('page');
  });
});
