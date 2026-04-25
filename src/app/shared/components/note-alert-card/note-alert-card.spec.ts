import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoteAlertCard } from './note-alert-card';

describe('NoteAlertCard', () => {
  let component: NoteAlertCard;
  let fixture: ComponentFixture<NoteAlertCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteAlertCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NoteAlertCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
