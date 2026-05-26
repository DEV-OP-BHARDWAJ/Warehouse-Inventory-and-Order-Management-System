import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { SupplierService } from './supplier.service';
import { ProductSupplierService } from './product-supplier.service';
import { ProductService } from '../../../stock-container/products-list/product.service';
import {
  Supplier,
  SupplierWithoutId,
  SupplierWithProducts,
} from './supplier.model';

function mkSupplierBase(id: string): Supplier {
  return {
    id,
    name: 'Sup-' + id,
    contact: '9',
    address: 'a',
    performance: 'Good',
    email: id + '@x',
    zoneid: 'z1',
    categoryid: 'c1',
    active: true,
    rating: 3,
    productids: [],
  } as unknown as Supplier;
}

function mkSupplierWithProducts(
  id: string,
  productNames: string[],
): SupplierWithProducts {
  return {
    ...mkSupplierBase(id),
    products: productNames.map((n, i) => ({
      id: 'p' + i,
      name: n,
      zoneid: 'z1',
      categoryid: 'c1',
      supplierids: [id],
      price: 1,
      description: '',
      updatedat: '',
      inventory: [],
    })),
  } as SupplierWithProducts;
}

describe('SupplierService', () => {
  let service: SupplierService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SupplierService,
        { provide: ProductSupplierService, useValue: {} },
        { provide: ProductService, useValue: {} },
      ],
    });
    service = TestBed.inject(SupplierService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSuppliers (cached)', () => {
    it('fetches once and pushes into the BehaviorSubject', () => {
      const payload = [mkSupplierBase('s1')];
      const seen: Supplier[][] = [];
      service.getSuppliersBhSubject$.subscribe((v) => seen.push(v));

      service.getSuppliers();
      const req = httpMock.expectOne('http://localhost:4040/suppliers');
      req.flush(payload);

      expect(seen[seen.length - 1]).toEqual(payload);
    });

    it('skips fetch when the cache already has data', () => {
      service.getSuppliers();
      httpMock.expectOne('http://localhost:4040/suppliers').flush([
        mkSupplierBase('s1'),
      ]);

      service.getSuppliers();
      httpMock.expectNone('http://localhost:4040/suppliers');
    });
  });

  it('getSuppliersByCategoryId GETs with categoryid + zoneid params', () => {
    service.getSuppliersByCategoryId('c1', 'z1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/suppliers?categoryid=c1&zoneid=z1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('addSupplier POSTs the new supplier', () => {
    const data: SupplierWithoutId = {
      name: 'New',
      contact: '9',
      address: 'a',
      performance: 'Good',
      email: 'n@x',
      zoneid: 'z1',
      categoryid: 'c1',
      active: true,
      rating: 3,
      productids: [],
    };

    service.addSupplier(data).subscribe();
    const req = httpMock.expectOne('http://localhost:4040/suppliers');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(data);
    req.flush(mkSupplierBase('new'));
  });

  it('updateSupplierDetails PUTs to /suppliers/:id', () => {
    const data: SupplierWithoutId = {
      name: 'X',
      contact: '9',
      address: 'a',
      performance: 'Good',
      email: 'x@x',
      zoneid: 'z1',
      categoryid: 'c1',
      active: true,
      rating: 4,
      productids: [],
    };

    service.updateSupplierDetails('s1', data).subscribe();
    const req = httpMock.expectOne('http://localhost:4040/suppliers/s1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(data);
    req.flush({});
  });

  it('DeleteSupplierById DELETEs /suppliers/:id', () => {
    service.DeleteSupplierById('s1').subscribe();
    const req = httpMock.expectOne('http://localhost:4040/suppliers/s1');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('getSupplierById GETs /suppliers/:id', () => {
    let received: Supplier | undefined;
    service.getSupplierById('s1').subscribe((s) => (received = s));
    const req = httpMock.expectOne('http://localhost:4040/suppliers/s1');
    expect(req.request.method).toBe('GET');
    req.flush(mkSupplierBase('s1'));
    expect(received?.id).toBe('s1');
  });

  it('getOptimalSuppliersListForTicket GETs /suppliers/optimal with productid', () => {
    service.getOptimalSuppliersListForTicket('p1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/suppliers/optimal?productid=p1',
    );
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('calculateRating averages the new and stored rating then PATCHes', () => {
    service.calculateRating('s1', 5);
    const get = httpMock.expectOne('http://localhost:4040/suppliers/s1');
    get.flush({ ...mkSupplierBase('s1'), rating: 4 });

    const patch = httpMock.expectOne(
      'http://localhost:4040/suppliers/s1/updaterating',
    );
    expect(patch.request.method).toBe('PATCH');
    // (4 + 5) / 6 = 1.5
    expect(patch.request.body).toEqual({ rating: 1.5 });
    patch.flush({});
  });

  it('removeSupplierFromProducts PATCHes /sup_pro_remove_supplier with the right body', () => {
    service
      .removeSupplierFromProducts('sup1', ['p1', 'p2'])
      .subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/suppliers/sup_pro_remove_supplier',
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({
      productids: ['p1', 'p2'],
      supplierid: 'sup1',
    });
    req.flush({});
  });

  it('getAllSuppliers GETs /suppliers', () => {
    service.getAllSuppliers().subscribe();
    const req = httpMock.expectOne('http://localhost:4040/suppliers');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  describe('searchName', () => {
    it('returns the original list unchanged when the search value is whitespace', () => {
      const list = [mkSupplierWithProducts('s1', ['Milk'])];
      expect(service.searchName(list, '   ')).toBe(list);
    });

    it('keeps only suppliers whose products match (case-insensitive)', () => {
      const list = [
        mkSupplierWithProducts('s1', ['Milk', 'Bread']),
        mkSupplierWithProducts('s2', ['Tea']),
        mkSupplierWithProducts('s3', []),
      ];
      const filtered = service.searchName(list, 'mi');
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('s1');
      expect(filtered[0].products.map((p) => p.name)).toEqual(['Milk']);
    });
  });
});
