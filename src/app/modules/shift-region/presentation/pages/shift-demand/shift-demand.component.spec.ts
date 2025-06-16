import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftDemandComponent } from './shift-demand.component';

describe('ShiftDemandComponent', () => {
  let component: ShiftDemandComponent;
  let fixture: ComponentFixture<ShiftDemandComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftDemandComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShiftDemandComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
