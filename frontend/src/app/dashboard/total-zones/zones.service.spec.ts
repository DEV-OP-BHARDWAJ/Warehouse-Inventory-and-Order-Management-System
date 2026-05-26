import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ZonesService, zonesSummary } from './zones.service';

describe('ZonesService (dashboard/total-zones)', () => {
  let service: ZonesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ZonesService],
    });
    service = TestBed.inject(ZonesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs zonesSummary on first subscribe', () => {
    const payload: zonesSummary = {
      totalZones: 3,
      totalMaximumCapacity: 300,
      totalCurrentCapacity: 100,
      totalAvailableCapacity: 200,
    };

    let received: zonesSummary | undefined;
    service.getZoneStats().subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/zonesSummary',
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);

    expect(received).toEqual(payload);
  });
});
