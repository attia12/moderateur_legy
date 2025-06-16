import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientStatCardComponent } from './client-stat-card.component';

describe('ClientStatCardComponent', () => {
  let component: ClientStatCardComponent;
  let fixture: ComponentFixture<ClientStatCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientStatCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientStatCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
