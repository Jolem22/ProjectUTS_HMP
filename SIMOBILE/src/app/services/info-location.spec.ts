import { TestBed } from '@angular/core/testing';
import { InfoLocation } from '../services/info-location';

describe('InfoLocation', () => {
  let service: InfoLocation;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InfoLocation);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
