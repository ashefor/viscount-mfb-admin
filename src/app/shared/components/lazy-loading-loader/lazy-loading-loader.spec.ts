import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LazyLoadingLoader } from './lazy-loading-loader';

describe('LazyLoadingLoader', () => {
  let component: LazyLoadingLoader;
  let fixture: ComponentFixture<LazyLoadingLoader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LazyLoadingLoader]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LazyLoadingLoader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
