import { TestBed } from '@angular/core/testing';

import { RegionStoreService } from './region-store.service';

describe('RegionStoreService', () => {
  let service: RegionStoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RegionStoreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
