import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccueilRestaurantsComponent } from './accueil-restaurants.component';

describe('AccueilRestaurantsComponent', () => {
  let component: AccueilRestaurantsComponent;
  let fixture: ComponentFixture<AccueilRestaurantsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccueilRestaurantsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccueilRestaurantsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
