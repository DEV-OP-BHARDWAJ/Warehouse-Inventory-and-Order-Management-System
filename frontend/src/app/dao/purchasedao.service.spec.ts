import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { PurchaseDaoService } from './purchasedao.service';
import { Purchase } from '../models/purchase.model';

describe('PurchaseDaoService', () => {
  let service: PurchaseDaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PurchaseDaoService],
    });
    service = TestBed.inject(PurchaseDaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('addPurchase POSTs to /purchase', () => {
    const p: Purchase = {
      id: '',
      productid: 'p1',
      quantity: 5,
      timestamp: new Date().toISOString(),
      supplierid: 's1',
    };

    let received: Purchase | undefined;
    service.addPurchase(p).subscribe((r) => (received = r));

    const req = httpMock.expectOne('http://localhost:4040/purchase');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(p);
    req.flush({ ...p, id: 'new' });

    expect(received?.id).toBe('new');
  });
});
