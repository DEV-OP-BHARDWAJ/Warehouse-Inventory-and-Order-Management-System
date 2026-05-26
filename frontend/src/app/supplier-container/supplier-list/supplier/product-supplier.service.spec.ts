import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ProductSupplierService } from './product-supplier.service';
import { Product } from './product.model';

describe('ProductSupplierService', () => {
  let service: ProductSupplierService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductSupplierService],
    });
    service = TestBed.inject(ProductSupplierService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs products by supplier id (note: hits port 5000 per current source)', () => {
    const payload: Product[] = [
      {
        id: 'p1',
        name: 'Milk',
        zoneid: 'z1',
        categoryid: 'c1',
        supplierids: ['s1'],
        price: 1,
        description: '',
        updatedat: '',
        inventory: [],
      },
    ];

    let received: Product[] | undefined;
    service
      .getProductsBySupplierId('s1', 'c1', 'z1')
      .subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:5000/suppliers/getproductsbysupplierid?supplierid=s1',
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);

    expect(received).toEqual(payload);
  });
});
