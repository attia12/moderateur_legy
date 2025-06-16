import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftRegionComponent } from './shift-region.component';

describe('ShiftRegionComponent', () => {
  let component: ShiftRegionComponent;
  let fixture: ComponentFixture<ShiftRegionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftRegionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShiftRegionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
