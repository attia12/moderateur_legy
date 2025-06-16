import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftByZoneComponent } from './shift-by-zone.component';

describe('ShiftByZoneComponent', () => {
  let component: ShiftByZoneComponent;
  let fixture: ComponentFixture<ShiftByZoneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftByZoneComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShiftByZoneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
