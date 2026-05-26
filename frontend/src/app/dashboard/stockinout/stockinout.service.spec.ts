import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { StockinoutService } from './stockinout.service';

describe('StockinoutService', () => {
  let service: StockinoutService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StockinoutService],
    });
    service = TestBed.inject(StockinoutService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs stockInStockOut, formats dates and negates stockIn', () => {
    let received:
      | { dates: string[]; stockIn: number[]; stockOut: number[] }
      | undefined;

    service.getStockInOut().subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/stockInStockOut',
    );
    expect(req.request.method).toBe('GET');

    req.flush({
      dates: ['2026-05-20T00:00:00Z', '2026-05-21T00:00:00Z'],
      stockIn: [10, 20],
      stockOut: [3, 4],
    });

    expect(received).toBeDefined();
    // stockIn is negated for the diverging-bar effect
    expect(received!.stockIn).toEqual([-10, -20]);
    expect(received!.stockOut).toEqual([3, 4]);
    // Dates pass through toLocaleDateString; just assert the count + non-empty
    expect(received!.dates.length).toBe(2);
    received!.dates.forEach((d) => expect(d.length).toBeGreaterThan(0));
  });
});
