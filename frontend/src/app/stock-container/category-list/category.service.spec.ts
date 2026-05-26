import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { CategoryService } from './category.service';

describe('CategoryService (stock)', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CategoryService],
    });
    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getCategories GETs the base categories URL', () => {
    service.getCategories().subscribe();
    const req = httpMock.expectOne('http://localhost:4040/categories');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getCategoryByCategoryId GETs /categories/:id', () => {
    service.getCategoryByCategoryId('c1').subscribe();
    httpMock.expectOne('http://localhost:4040/categories/c1').flush({} as any);
  });

  it('getCategoryByZoneId GETs /categories?zoneid=', () => {
    service.getCategoryByZoneId('z1').subscribe();
    httpMock
      .expectOne('http://localhost:4040/categories?zoneid=z1')
      .flush([]);
  });

  it('getZoneById GETs /zones/:id', () => {
    service.getZoneById('z1').subscribe();
    httpMock.expectOne('http://localhost:4040/zones/z1').flush({} as any);
  });

  it('getProductsByCategoryId GETs /products?categoryid=', () => {
    service.getProductsByCategoryId('c1').subscribe();
    httpMock
      .expectOne('http://localhost:4040/products?categoryid=c1')
      .flush([]);
  });

  it('getCategoryWithDetails GETs /categories?zoneid=', () => {
    service.getCategoryWithDetails('z1').subscribe();
    httpMock
      .expectOne('http://localhost:4040/categories?zoneid=z1')
      .flush([]);
  });
});
