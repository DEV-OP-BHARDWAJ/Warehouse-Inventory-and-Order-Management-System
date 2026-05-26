import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { CategoryService } from './category.service';
import { SupplierService } from '../../supplier-list/supplier/supplier.service';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CategoryService,
        { provide: SupplierService, useValue: {} },
      ],
    });
    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs categories with suppliers for a given zoneid', () => {
    const payload = [
      { id: 'c1', name: 'Dairy', zoneid: 'z1', description: 'd', suppliers: [] },
    ];

    let received: any;
    service.getCategoriesByZoneId('z1').subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/categories/category-supplier?zoneid=z1',
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);

    expect(received).toEqual(payload);
  });
});
