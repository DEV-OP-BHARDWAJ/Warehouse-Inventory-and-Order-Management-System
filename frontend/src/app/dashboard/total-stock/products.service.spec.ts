import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ProductsService } from './products.service';
import { productSummary } from './productSummary.model';

describe('ProductsService (dashboard/total-stock)', () => {
  let service: ProductsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductsService],
    });
    service = TestBed.inject(ProductsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs productSummary on first subscribe', () => {
    const payload: productSummary = { products: 12, quantity: 99 };

    let received: productSummary | undefined;
    service.getProducts().subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/productSummary',
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);

    expect(received).toEqual(payload);
  });
});
