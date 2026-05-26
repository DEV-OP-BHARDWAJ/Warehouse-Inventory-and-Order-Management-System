import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { StockRequestDaoService } from './stockrequestdao.service';
import { ticket } from '../ticket/ticket.model';

function mkTicket(): ticket {
  return {
    id: 't1',
    productid: 'p1',
    productName: 'Milk',
    requestedQuantity: 5,
    createdAt: new Date().toISOString(),
    status: 'PENDING',
  };
}

describe('StockRequestDaoService', () => {
  let service: StockRequestDaoService;
  let httpMock: HttpTestingController;
  const base = 'http://localhost:4040/tickets';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StockRequestDaoService],
    });
    service = TestBed.inject(StockRequestDaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('createRequest POSTs the payload to /tickets', () => {
    const t = mkTicket();
    service.createRequest(t).subscribe();
    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(t);
    req.flush(t);
  });

  it('getAllTickets GETs /tickets', () => {
    service.getAllTickets().subscribe();
    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('updateTicket PATCHes /tickets/:id with the partial body', () => {
    service.updateTicket('t1', { status: 'APPROVED' }).subscribe();
    const req = httpMock.expectOne(`${base}/t1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'APPROVED' });
    req.flush(mkTicket());
  });
});
