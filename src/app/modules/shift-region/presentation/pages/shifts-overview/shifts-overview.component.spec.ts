import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftsOverviewComponent } from './shifts-overview.component';

describe('ShiftsOverviewComponent', () => {
  let component: ShiftsOverviewComponent;
  let fixture: ComponentFixture<ShiftsOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftsOverviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShiftsOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
