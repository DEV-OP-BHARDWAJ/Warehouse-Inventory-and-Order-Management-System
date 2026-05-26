import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { TicketService } from './ticket.service';
import { TicketDaoService } from '../dao/ticketdao.service';
import { ticket } from './ticket.model';

function mkTicket(id: string, status: string): ticket {
  return {
    id,
    productid: 'p1',
    productName: 'P',
    requestedQuantity: 5,
    createdAt: new Date().toISOString(),
    status,
    supplierId: 's1',
  };
}

describe('TicketService', () => {
  let service: TicketService;
  let daoSpy: jasmine.SpyObj<TicketDaoService>;

  beforeEach(() => {
    daoSpy = jasmine.createSpyObj<TicketDaoService>('TicketDaoService', [
      'getTickets',
      'createTicket',
      'patchTicket',
      'approveTicket',
      'disapproveTicket',
      'checkLowStock',
    ]);

    TestBed.configureTestingModule({
      providers: [
        TicketService,
        { provide: TicketDaoService, useValue: daoSpy },
      ],
    });
    service = TestBed.inject(TicketService);
  });

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllTickets delegates to dao.getTickets', () => {
    const list = [mkTicket('1', 'PENDING')];
    daoSpy.getTickets.and.returnValue(of(list));
    let received: ticket[] | undefined;
    service.getAllTickets().subscribe((d) => (received = d));
    expect(received).toBe(list);
  });

  it('createTicket forwards args to the dao', () => {
    daoSpy.createTicket.and.returnValue(of(mkTicket('1', 'PENDING')));
    service.createTicket('p1', 'Milk', 10).subscribe();
    expect(daoSpy.createTicket).toHaveBeenCalledWith('p1', 'Milk', 10);
  });

  it('updateSupplier patches { supplierId }', () => {
    daoSpy.patchTicket.and.returnValue(of(mkTicket('1', 'PENDING')));
    service.updateSupplier('t1', 's2').subscribe();
    expect(daoSpy.patchTicket).toHaveBeenCalledWith('t1', { supplierId: 's2' });
  });

  it('updateRequestedQuantity patches { requestedQuantity }', () => {
    daoSpy.patchTicket.and.returnValue(of(mkTicket('1', 'PENDING')));
    service.updateRequestedQuantity('t1', 42).subscribe();
    expect(daoSpy.patchTicket).toHaveBeenCalledWith('t1', {
      requestedQuantity: 42,
    });
  });

  it('updateTicketStatus patches { status }', () => {
    daoSpy.patchTicket.and.returnValue(of(mkTicket('1', 'APPROVED')));
    service.updateTicketStatus('t1', 'APPROVED').subscribe();
    expect(daoSpy.patchTicket).toHaveBeenCalledWith('t1', {
      status: 'APPROVED',
    });
  });

  it('approveTicket calls dao.approveTicket with the right args', () => {
    daoSpy.approveTicket.and.returnValue(of(mkTicket('1', 'APPROVED')));
    const t = mkTicket('t1', 'PENDING');
    service.approveTicket(t, '2026-12-31', 99.5).subscribe();
    expect(daoSpy.approveTicket).toHaveBeenCalledWith(
      't1',
      's1',
      '2026-12-31',
      99.5,
    );
  });

  it('disapproveTicket calls dao.disapproveTicket', () => {
    daoSpy.disapproveTicket.and.returnValue(of({ message: 'ok' } as any));
    service.disapproveTicket(mkTicket('t1', 'PENDING')).subscribe();
    expect(daoSpy.disapproveTicket).toHaveBeenCalledWith('t1');
  });

  it('checkLowStock delegates to dao.checkLowStock', () => {
    daoSpy.checkLowStock.and.returnValue(of({ message: 'ok' }));
    service.checkLowStock().subscribe();
    expect(daoSpy.checkLowStock).toHaveBeenCalled();
  });

  describe('filterTickets', () => {
    const list = [
      mkTicket('1', 'PENDING'),
      mkTicket('2', 'APPROVED'),
      mkTicket('3', 'REJECTED'),
      mkTicket('4', 'PENDING'),
    ];

    it('filters by PENDING', () => {
      expect(service.filterTickets(list, 'PENDING').length).toBe(2);
    });
    it('filters by APPROVED', () => {
      expect(service.filterTickets(list, 'APPROVED').length).toBe(1);
    });
    it('filters by REJECTED', () => {
      expect(service.filterTickets(list, 'REJECTED').length).toBe(1);
    });
  });
});
