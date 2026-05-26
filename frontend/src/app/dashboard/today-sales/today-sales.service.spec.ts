import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { TodaySalesService, todaySalesSummary } from './today-sales.service';

describe('TodaySalesService', () => {
  let service: TodaySalesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TodaySalesService],
    });
    service = TestBed.inject(TodaySalesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs todaySalesSummary on first subscribe', () => {
    const payload: todaySalesSummary = {
      date: new Date('2026-05-21T00:00:00Z'),
      totalQuantity: 5,
      totalRevenue: 100,
    };

    let received: todaySalesSummary | undefined;
    service.getTodaySalesSummary().subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/todaySalesSummary',
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);

    expect(received).toEqual(payload);
  });
});
