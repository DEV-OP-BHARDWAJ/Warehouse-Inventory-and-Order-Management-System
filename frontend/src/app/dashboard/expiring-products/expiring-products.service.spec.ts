import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import {
  ExpiringProductsService,
  ExpiringProductSummary,
} from './expiring-products.service';

describe('ExpiringProductsService', () => {
  let service: ExpiringProductsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ExpiringProductsService],
    });
    service = TestBed.inject(ExpiringProductsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs expiringProducts with the days query param', () => {
    const payload: ExpiringProductSummary = {
      count: 1,
      expiringItems: [
        { name: 'X', id: '1', expirydate: new Date(), quantity: 1 },
      ],
    };

    let received: ExpiringProductSummary | undefined;
    service.getExpiringProducts(14).subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/expiringProducts?days=14',
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);

    expect(received).toEqual(payload);
  });
});
