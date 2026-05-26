import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { SupplierDaoService } from './supplierdao.service';
import { Supplier } from '../models/supplier.model';

function mkSupplier(id: string): Supplier {
  return {
    id,
    name: 'S' + id,
    contact: '9',
    email: id + '@x',
    address: 'a',
    performance: 'Good',
    zoneid: 'z1',
    categoryid: 'c1',
    rating: 3,
    active: true,
    productids: [],
  };
}

describe('SupplierDaoService', () => {
  let service: SupplierDaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SupplierDaoService],
    });
    service = TestBed.inject(SupplierDaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllSuppliers GETs /suppliers/ticket', () => {
    service.getAllSuppliers().subscribe();
    const req = httpMock.expectOne('http://localhost:4040/suppliers/ticket');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getSupplierById GETs /suppliers/ticket/:id', () => {
    service.getSupplierById('s1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/suppliers/ticket/s1',
    );
    req.flush({} as Supplier);
  });

  it('getSuppliersByIds filters the full list to the requested ids', () => {
    let received: Supplier[] | undefined;
    service.getSuppliersByIds(['s1', 's3']).subscribe((s) => (received = s));

    const req = httpMock.expectOne('http://localhost:4040/suppliers/ticket');
    expect(req.request.method).toBe('GET');
    req.flush([mkSupplier('s1'), mkSupplier('s2'), mkSupplier('s3')]);

    expect(received!.map((s) => s.id)).toEqual(['s1', 's3']);
  });
});
