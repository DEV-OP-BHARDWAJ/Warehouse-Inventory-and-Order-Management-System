import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ZonedaoService } from './zonedao.service';
import { Zone } from '../models/zone.model';

describe('ZonedaoService', () => {
  let service: ZonedaoService;
  let httpMock: HttpTestingController;
  const base = 'http://localhost:4040/zones/ticket';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ZonedaoService],
    });
    service = TestBed.inject(ZonedaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllZones GETs /zones/ticket', () => {
    service.getAllZones().subscribe();
    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getZoneById GETs /zones/ticket/:id', () => {
    service.getZoneById('z1').subscribe();
    const req = httpMock.expectOne(`${base}/z1`);
    req.flush({} as Zone);
  });
});
