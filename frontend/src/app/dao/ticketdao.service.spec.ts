import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { TicketDaoService } from './ticketdao.service';
import { ticket } from '../ticket/ticket.model';

describe('TicketDaoService', () => {
  let service: TicketDaoService;
  let httpMock: HttpTestingController;
  const base = 'http://localhost:4040/tickets';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TicketDaoService],
    });
    service = TestBed.inject(TicketDaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getTickets GETs /tickets', () => {
    service.getTickets().subscribe();
    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getTicketById GETs /tickets/:id', () => {
    service.getTicketById('t1').subscribe();
    httpMock.expectOne(`${base}/t1`).flush({} as ticket);
  });

  it('createTicket POSTs { productid, productName, requestedQuantity }', () => {
    service.createTicket('p1', 'Milk', 10).subscribe();
    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      productid: 'p1',
      productName: 'Milk',
      requestedQuantity: 10,
    });
    req.flush({} as ticket);
  });

  it('patchTicket PATCHes /tickets/:id with the partial body', () => {
    service.patchTicket('t1', { status: 'APPROVED' }).subscribe();
    const req = httpMock.expectOne(`${base}/t1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'APPROVED' });
    req.flush({} as ticket);
  });

  it('approveTicket POSTs supplierId/expirydate/price to /:id/approve', () => {
    service.approveTicket('t1', 's1', '2026-12-31', 99.5).subscribe();
    const req = httpMock.expectOne(`${base}/t1/approve`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      supplierId: 's1',
      expirydate: '2026-12-31',
      price: 99.5,
    });
    req.flush({} as ticket);
  });

  it('disapproveTicket POSTs an empty body to /:id/disapprove', () => {
    service.disapproveTicket('t1').subscribe();
    const req = httpMock.expectOne(`${base}/t1/disapprove`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush({ message: 'ok' });
  });

  it('checkLowStock POSTs /check-stock', () => {
    service.checkLowStock().subscribe();
    const req = httpMock.expectOne(`${base}/check-stock`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'ok' });
  });
});
