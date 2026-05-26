import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { CategorydaoService } from './categorydao.service';
import { Product } from '../models/product.model';

describe('CategorydaoService', () => {
  let service: CategorydaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CategorydaoService],
    });
    service = TestBed.inject(CategorydaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getCategoriesByZone GETs /categories/ticket?zoneid=', () => {
    service.getCategoriesByZone('z1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/categories/ticket?zoneid=z1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  describe('getCategoryNameByProductName', () => {
    it('chains products → category and returns the category name', () => {
      let received: string | undefined;
      service
        .getCategoryNameByProductName('Milk')
        .subscribe((name) => (received = name));

      const productsReq = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:4040/products/ticket' &&
          r.params.get('name') === 'Milk',
      );
      expect(productsReq.request.method).toBe('GET');
      productsReq.flush([
        { id: 'p1', categoryid: 'c1' } as unknown as Product,
      ]);

      const catReq = httpMock.expectOne(
        'http://localhost:4040/categories/ticket/c1',
      );
      catReq.flush({ id: 'c1', name: 'Dairy' });

      expect(received).toBe('Dairy');
    });

    it('errors when no matching product is found', () => {
      let caught: any;
      service
        .getCategoryNameByProductName('Nope')
        .subscribe({ error: (e) => (caught = e) });

      const req = httpMock.expectOne(
        (r) => r.url === 'http://localhost:4040/products/ticket',
      );
      req.flush([]);

      expect(caught instanceof Error).toBeTrue();
      expect(caught.message).toContain('Product not found');
    });
  });
});
