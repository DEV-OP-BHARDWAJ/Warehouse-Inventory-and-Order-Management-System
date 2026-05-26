import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ZoneService } from './zone.service';
import { Zone, ZoneWithCounts } from './zone.model';

describe('ZoneService (stock)', () => {
  let service: ZoneService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ZoneService],
    });
    service = TestBed.inject(ZoneService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getZones GETs /zones', () => {
    const list: Zone[] = [
      { id: 'z1', name: 'Cold', maxcapacity: 100, currentcapacity: 0, availablecapacity: 100 },
    ];
    let received: Zone[] | undefined;
    service.getZones().subscribe((z) => (received = z));

    const req = httpMock.expectOne('http://localhost:4040/zones');
    expect(req.request.method).toBe('GET');
    req.flush(list);
    expect(received).toEqual(list);
  });

  it('getZoneById GETs /zones/:id', () => {
    service.getZoneById('z1').subscribe();
    const req = httpMock.expectOne('http://localhost:4040/zones/z1');
    expect(req.request.method).toBe('GET');
    req.flush({} as Zone);
  });

  it('getCategoryByZoneId GETs /categories?zoneid=', () => {
    service.getCategoryByZoneId('z1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/categories?zoneid=z1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getProductsByZoneid GETs /products?zoneid=', () => {
    service.getProductsByZoneid('z1').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/products?zoneid=z1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getZoneWithCounts GETs /zones', () => {
    const list: ZoneWithCounts[] = [
      {
        id: 'z1',
        name: 'Cold',
        maxcapacity: 100,
        currentcapacity: 0,
        availablecapacity: 100,
        categoryCount: 2,
        productCount: 5,
        status: 'Active',
      },
    ];
    let received: ZoneWithCounts[] | undefined;
    service.getZoneWithCounts().subscribe((z) => (received = z));

    const req = httpMock.expectOne('http://localhost:4040/zones');
    expect(req.request.method).toBe('GET');
    req.flush(list);
    expect(received).toEqual(list);
  });
});
