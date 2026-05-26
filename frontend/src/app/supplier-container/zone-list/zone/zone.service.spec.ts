import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ZoneService } from './zone.service';
import { Zone, ZoneWithSupplierAndCategories } from './zone.model';

describe('ZoneService', () => {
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

  describe('getZones', () => {
    it('GETs /zones/zone-supplier and pushes into the BehaviorSubject', () => {
      const payload: ZoneWithSupplierAndCategories[] = [
        {
          id: 'z1',
          name: 'Zone 1',
          maxcapacity: 100,
          currentcapacity: 50,
          availablecapacity: 50,
          categories: [],
          suppliers: [],
        },
      ];

      const seen: ZoneWithSupplierAndCategories[][] = [];
      service.getZonesBhSubject$.subscribe((v) => seen.push(v));

      service.getZones();
      const req = httpMock.expectOne(
        'http://localhost:4040/zones/zone-supplier',
      );
      expect(req.request.method).toBe('GET');
      req.flush(payload);

      // First emit is the initial [], second is the flushed payload
      expect(seen.length).toBe(2);
      expect(seen[1]).toEqual(payload);
    });

    it('does not re-fetch when the BehaviorSubject already has data', () => {
      service.getZones();
      const first = httpMock.expectOne(
        'http://localhost:4040/zones/zone-supplier',
      );
      first.flush([
        {
          id: 'z1',
          name: 'Z',
          maxcapacity: 1,
          currentcapacity: 0,
          availablecapacity: 1,
          categories: [],
          suppliers: [],
        },
      ]);

      service.getZones();
      httpMock.expectNone('http://localhost:4040/zones/zone-supplier');
    });
  });

  describe('getZone', () => {
    it('GETs the single zone by id', () => {
      const zone: Zone = {
        id: 'z1',
        name: 'Cold',
        maxcapacity: 200,
        currentcapacity: 80,
        availablecapacity: 120,
      };

      let received: Zone | undefined;
      service.getZone('z1').subscribe((z) => (received = z));

      const req = httpMock.expectOne(
        'http://localhost:4040/zones/zone-supplier?zoneid=z1',
      );
      expect(req.request.method).toBe('GET');
      req.flush(zone);

      expect(received).toEqual(zone);
    });
  });
});
