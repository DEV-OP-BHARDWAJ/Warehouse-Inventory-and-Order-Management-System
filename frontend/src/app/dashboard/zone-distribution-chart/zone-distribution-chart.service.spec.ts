import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ZoneDistributionChartService } from './zone-distribution-chart.service';

describe('ZoneDistributionChartService', () => {
  let service: ZoneDistributionChartService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ZoneDistributionChartService],
    });
    service = TestBed.inject(ZoneDistributionChartService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs the list of zones', () => {
    const zones = [
      { id: 'z1', name: 'Cold' },
      { id: 'z2', name: 'Dry' },
    ];

    let received: { id: string; name: string }[] | undefined;
    service.getZones().subscribe((d) => (received = d));

    const req = httpMock.expectOne('http://localhost:4040/dashboard/zones');
    expect(req.request.method).toBe('GET');
    req.flush(zones);

    expect(received).toEqual(zones);
  });

  it('GETs the distribution for a zone and reshapes it', () => {
    let received:
      | { categoryName: string[]; distribution: number[] }
      | undefined;

    service.getZoneDistribution('z1').subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/getCategoryDistrubitionByZoneId?zoneid=z1',
    );
    expect(req.request.method).toBe('GET');

    req.flush([
      { categoryName: 'Dairy', percentage: 60 },
      { categoryName: 'Produce', percentage: 40 },
    ]);

    expect(received).toEqual({
      categoryName: ['Dairy', 'Produce'],
      distribution: [60, 40],
    });
  });
});
