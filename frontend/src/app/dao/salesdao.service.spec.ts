import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { SalesdaoService } from './salesdao.service';
import { sales } from '../sales/sales.model';

describe('SalesdaoService', () => {
  let service: SalesdaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SalesdaoService],
    });
    service = TestBed.inject(SalesdaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getsales GETs /sales', () => {
    let received: sales[] | undefined;
    service.getsales().subscribe((s) => (received = s));

    const req = httpMock.expectOne('http://localhost:4040/sales');
    expect(req.request.method).toBe('GET');
    req.flush([]);

    expect(received).toEqual([]);
  });

  it('addSale POSTs the new sale', () => {
    const sale: sales = {
      id: '',
      productid: 'p1',
      productname: 'Milk',
      categoryid: 'c1',
      category: 'Dairy',
      timestamp: new Date().toISOString(),
      quantity: 2,
      avgprice: 10,
    };

    service.addSale(sale).subscribe();
    const req = httpMock.expectOne('http://localhost:4040/sales');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(sale);
    req.flush(sale);
  });
});
