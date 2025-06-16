import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftTemplateConfigComponent } from './shift-template-config.component';

describe('ShiftTemplateConfigComponent', () => {
  let component: ShiftTemplateConfigComponent;
  let fixture: ComponentFixture<ShiftTemplateConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftTemplateConfigComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShiftTemplateConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
