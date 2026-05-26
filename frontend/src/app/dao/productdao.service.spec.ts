import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ProductDaoService } from './productdao.service';
import { Product } from '../models/product.model';

describe('ProductDaoService', () => {
  let service: ProductDaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductDaoService],
    });
    service = TestBed.inject(ProductDaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllProducts GETs /products/ticket', () => {
    service.getAllProducts().subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products/ticket');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getProductByName GETs with the ?name= query', () => {
    service.getProductByName('Milk').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/products/ticket?name=Milk',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getProductById GETs /products/ticket/:id', () => {
    service.getProductById('p1').subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products/ticket/p1');
    req.flush({} as Product);
  });

  it('updateProduct PATCHes the partial body', () => {
    service.updateProduct('p1', { name: 'New' }).subscribe();
    const req = httpMock.expectOne('http://localhost:4040/products/ticket/p1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ name: 'New' });
    req.flush({} as Product);
  });

  it('getProductsByZoneAndCategory GETs with both params', () => {
    service.getProductsByZoneAndCategory('z1', 'c1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/products/ticket?zoneid=z1&categoryid=c1',
    );
    req.flush([]);
  });
});
