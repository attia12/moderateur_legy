import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingShiftRequestsComponent } from './pending-shift-requests.component';

describe('PendingShiftRequestsComponent', () => {
  let component: PendingShiftRequestsComponent;
  let fixture: ComponentFixture<PendingShiftRequestsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingShiftRequestsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PendingShiftRequestsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
