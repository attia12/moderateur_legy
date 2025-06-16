import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeliveryPersonneComponent } from './delivery-personne.component';

describe('DeliveryPersonneComponent', () => {
  let component: DeliveryPersonneComponent;
  let fixture: ComponentFixture<DeliveryPersonneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeliveryPersonneComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeliveryPersonneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
