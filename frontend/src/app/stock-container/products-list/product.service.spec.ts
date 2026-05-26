import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ProductService } from './product.service';
import { Product } from './product.model';

function mkProduct(id: string): Product {
  return {
    id,
    name: 'P' + id,
    zoneid: 'z1',
    categoryid: 'c1',
    supplierids: [],
    inventory: [],
  };
}

describe('ProductService (stock)', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getProducts GETs /products', () => {
    service.getProducts().subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getProductsById GETs /products/:id', () => {
    service.getProductsById('p1').subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products/p1');
    expect(req.request.method).toBe('GET');
    req.flush({} as Product);
  });

  it('getProductsByZoneid GETs /products?zoneid=', () => {
    service.getProductsByZoneid('z1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/products?zoneid=z1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getProductsByCategoryId GETs /products?categoryid=', () => {
    service.getProductsByCategoryId('c1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/products?categoryid=c1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('addProduct POSTs /products', () => {
    const p = mkProduct('1');
    service.addProduct(p).subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(p);
    req.flush(p);
  });

  it('updateProduct PATCHes /products/:id', () => {
    service.updateProduct('p1', { name: 'New' }).subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products/p1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ name: 'New' });
    req.flush({} as Product);
  });

  it('deleteProduct DELETEs /products/:id', () => {
    service.deleteProduct('p1').subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products/p1');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('deleteBatch DELETEs /products/:id/batch/:batchId', () => {
    service.deleteBatch('p1', 'b1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/products/p1/batch/b1',
    );
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('getProductsWithNames GETs /products?categoryid=', () => {
    service.getProductsWithNames('c1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/products?categoryid=c1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
