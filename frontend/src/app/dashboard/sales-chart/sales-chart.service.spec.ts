import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { SalesChartService } from './sales-chart.service';
import { DailyRevenue } from './dailyRevenue.model';

describe('SalesChartService', () => {
  let service: SalesChartService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SalesChartService],
    });
    service = TestBed.inject(SalesChartService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs salesSummary with the days query param', () => {
    const payload: DailyRevenue = {
      dates: ['2026-05-21'],
      revenue: [99],
    };

    let received: DailyRevenue | undefined;
    service.getDailyRevenue(10).subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/salesSummary?days=10',
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);

    expect(received).toEqual(payload);
  });
});
