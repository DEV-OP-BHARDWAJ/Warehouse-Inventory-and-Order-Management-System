import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { TicketComponent } from './ticket.component';
import { TicketService } from './ticket.service';
import { ProductService } from '../shared/product.service';
import { SupplierDaoService } from '../dao/supplierdao.service';
import { ticket, TicketSupplier } from './ticket.model';

function mkTicket(over: Partial<ticket> = {}): ticket {
  return {
    id: 't1',
    productid: 'p1',
    productName: 'Milk',
    requestedQuantity: 5,
    createdAt: new Date().toISOString(),
    status: 'PENDING',
    suppliers: [],
    ...over,
  };
}

function mkSupplier(id: string, rating = 4): TicketSupplier {
  return { id, name: 'Sup ' + id, rating };
}

describe('TicketComponent', () => {
  let component: TicketComponent;
  let fixture: ComponentFixture<TicketComponent>;
  let ticketSpy: jasmine.SpyObj<TicketService>;
  let productSpy: jasmine.SpyObj<ProductService>;
  let supplierDaoSpy: jasmine.SpyObj<SupplierDaoService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;
  let routerSpy: jasmine.SpyObj<Router>;

  function setupDialog(confirmed: boolean) {
    const ref = {
      afterClosed: () => of(confirmed),
    } as unknown as MatDialogRef<any>;
    dialogSpy.open.and.returnValue(ref);
  }

  beforeEach(async () => {
    ticketSpy = jasmine.createSpyObj<TicketService>('TicketService', [
      'checkLowStock',
      'getAllTickets',
      'createTicket',
      'updateSupplier',
      'updateRequestedQuantity',
      'approveTicket',
      'disapproveTicket',
      'filterTickets',
    ]);
    ticketSpy.checkLowStock.and.returnValue(of({ message: 'ok' }));
    ticketSpy.getAllTickets.and.returnValue(of([]));
    ticketSpy.updateSupplier.and.returnValue(of({} as ticket));
    ticketSpy.updateRequestedQuantity.and.returnValue(of({} as ticket));
    ticketSpy.filterTickets.and.callFake((list, filter) =>
      list.filter((t) => t.status === filter),
    );

    productSpy = jasmine.createSpyObj<ProductService>('ProductService', [
      'getAllProducts',
    ]);
    productSpy.getAllProducts.and.returnValue(of([]));

    supplierDaoSpy = jasmine.createSpyObj<SupplierDaoService>(
      'SupplierDaoService',
      ['getAllSuppliers'],
    );
    supplierDaoSpy.getAllSuppliers.and.returnValue(of([]));

    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    dialogSpy = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [TicketComponent],
      providers: [
        { provide: TicketService, useValue: ticketSpy },
        { provide: ProductService, useValue: productSpy },
        { provide: SupplierDaoService, useValue: supplierDaoSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: {} },
      ],
    })
      .overrideComponent(TicketComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TicketComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('on init checks low stock then loads tickets/products/suppliers', () => {
    const tickets = [mkTicket(), mkTicket({ id: 't2', status: 'APPROVED' })];
    ticketSpy.getAllTickets.and.returnValue(of(tickets));

    fixture.detectChanges();

    expect(ticketSpy.checkLowStock).toHaveBeenCalled();
    expect(ticketSpy.getAllTickets).toHaveBeenCalled();
    expect(productSpy.getAllProducts).toHaveBeenCalled();
    expect(supplierDaoSpy.getAllSuppliers).toHaveBeenCalled();
    expect(component.allTickets.length).toBe(2);
  });

  it('still loads data when checkLowStock errors', () => {
    ticketSpy.checkLowStock.and.returnValue(
      throwError(() => new Error('fail')),
    );
    fixture.detectChanges();
    expect(ticketSpy.getAllTickets).toHaveBeenCalled();
  });

  it('assigns default supplier to pending tickets without one', () => {
    const s1 = mkSupplier('s1');
    const t = mkTicket({ suppliers: [s1] });
    ticketSpy.getAllTickets.and.returnValue(of([t]));

    fixture.detectChanges();

    expect(component.allTickets[0].supplierId).toBe('s1');
    expect(ticketSpy.updateSupplier).toHaveBeenCalledWith('t1', 's1');
  });

  it('pendingTickets getter filters by PENDING', () => {
    component.allTickets = [
      mkTicket({ id: 'a', status: 'PENDING' }),
      mkTicket({ id: 'b', status: 'APPROVED' }),
    ];
    expect(component.pendingTickets.map((t) => t.id)).toEqual(['a']);
  });

  it('applyFilter delegates to the service', () => {
    component.allTickets = [
      mkTicket({ id: 'a', status: 'APPROVED' }),
      mkTicket({ id: 'b', status: 'PENDING' }),
    ];
    component.selectedFilter = 'APPROVED';
    component.applyFilter();
    expect(ticketSpy.filterTickets).toHaveBeenCalledWith(
      component.allTickets,
      'APPROVED',
    );
    expect(component.filteredTickets.map((t) => t.id)).toEqual(['a']);
  });

  describe('getDisplaySupplierForTicket', () => {
    it('returns null when there are no suppliers', () => {
      expect(component.getDisplaySupplierForTicket(mkTicket())).toBeNull();
    });

    it('returns the matched supplier when supplierId is set', () => {
      const s1 = mkSupplier('s1');
      const s2 = mkSupplier('s2');
      const result = component.getDisplaySupplierForTicket(
        mkTicket({ supplierId: 's2', suppliers: [s1, s2] }),
      );
      expect(result?.id).toBe('s2');
    });

    it('falls back to the first supplier when no supplierId set', () => {
      const s1 = mkSupplier('s1');
      const s2 = mkSupplier('s2');
      const result = component.getDisplaySupplierForTicket(
        mkTicket({ supplierId: undefined, suppliers: [s1, s2] }),
      );
      expect(result?.id).toBe('s1');
    });
  });

  it('onSupplierChange calls updateSupplier when id present, skips when absent', () => {
    ticketSpy.updateSupplier.calls.reset();
    component.onSupplierChange(mkTicket({ supplierId: undefined }));
    expect(ticketSpy.updateSupplier).not.toHaveBeenCalled();

    component.onSupplierChange(mkTicket({ supplierId: 's9' }));
    expect(ticketSpy.updateSupplier).toHaveBeenCalledWith('t1', 's9');
  });

  describe('raiseTicket', () => {
    it('on success prepends, switches filter to PENDING, snackbars', () => {
      const newT = mkTicket({ id: 'new' });
      ticketSpy.createTicket.and.returnValue(of(newT));
      component.allTickets = [];
      component.raiseTicket('p1', 'Milk', 5);

      expect(component.allTickets[0]).toBe(newT);
      expect(component.selectedFilter).toBe('PENDING');
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Ticket raised successfully',
        'Close',
        jasmine.any(Object),
      );
    });

    it('on 409 surfaces the zone-capacity message', () => {
      ticketSpy.createTicket.and.returnValue(
        throwError(() => ({
          status: 409,
          error: { message: 'Zone full' },
        })),
      );
      component.raiseTicket('p1', 'Milk', 5);
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Zone full',
        'Close',
        jasmine.any(Object),
      );
    });
  });

  describe('confirmApprove', () => {
    it('does nothing if dialog is cancelled', () => {
      setupDialog(false);
      component.allTickets = [mkTicket({ supplierId: 's1' })];
      component.confirmApprove(component.allTickets[0]);
      expect(component.showExpiryModal).toBeFalse();
    });

    it('errors when supplierId missing', () => {
      setupDialog(true);
      component.allTickets = [mkTicket({ supplierId: undefined })];
      component.confirmApprove(component.allTickets[0]);
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Please select a supplier before approving',
        'Close',
        jasmine.any(Object),
      );
    });

    it('opens the expiry modal on success', () => {
      setupDialog(true);
      component.allTickets = [mkTicket({ supplierId: 's1' })];
      component.confirmApprove(component.allTickets[0]);
      expect(component.showExpiryModal).toBeTrue();
    });
  });

  it('closeExpiryModal resets all approval state', () => {
    component.showExpiryModal = true;
    component.ticketToApprove = mkTicket();
    component.expiryDate = '2026-01-01';
    component.price = 99;

    component.closeExpiryModal();

    expect(component.showExpiryModal).toBeFalse();
    expect(component.ticketToApprove).toBeNull();
    expect(component.expiryDate).toBe('');
    expect(component.price).toBeNull();
  });

  describe('submitExpiryAndApprove', () => {
    it('rejects non-positive price', () => {
      component.expiryDate = '2026-12-31';
      component.ticketToApprove = mkTicket({ supplierId: 's1' });
      component.price = 0;
      component.submitExpiryAndApprove();
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Price must be greater than 0',
        'Close',
        jasmine.any(Object),
      );
    });

    it('runs the full approve flow on success', () => {
      const approvedT = mkTicket({ status: 'APPROVED' });
      ticketSpy.approveTicket.and.returnValue(of(approvedT));

      component.expiryDate = '2026-12-31';
      component.price = 50;
      component.ticketToApprove = mkTicket({ supplierId: 's1' });
      component.allTickets = [component.ticketToApprove];

      component.submitExpiryAndApprove();

      expect(ticketSpy.updateSupplier).toHaveBeenCalled();
      expect(ticketSpy.updateRequestedQuantity).toHaveBeenCalled();
      expect(ticketSpy.approveTicket).toHaveBeenCalled();
      expect(component.selectedFilter).toBe('APPROVED');
      expect(routerSpy.navigate).toHaveBeenCalled();
    });
  });

  it('disapprove marks ticket REJECTED and snackbars', () => {
    ticketSpy.disapproveTicket.and.returnValue(of({ message: 'ok' } as any));
    const t = mkTicket();
    component.allTickets = [t];
    component.disapprove(t);

    expect(component.allTickets[0].status).toBe('REJECTED');
    expect(component.selectedFilter).toBe('REJECTED');
    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Ticket rejected',
      'Close',
      jasmine.any(Object),
    );
  });

  describe('saveQuantity', () => {
    it('rejects non-positive quantity', () => {
      const t = mkTicket({ requestedQuantity: 0 });
      component.saveQuantity(t);
      expect(ticketSpy.updateRequestedQuantity).not.toHaveBeenCalled();
    });

    it('on success clears isEditing and snackbars', () => {
      const t = mkTicket({ requestedQuantity: 10 });
      (t as any).isEditing = true;
      ticketSpy.updateRequestedQuantity.and.returnValue(of({} as ticket));

      component.saveQuantity(t);
      expect((t as any).isEditing).toBeFalse();
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Quantity updated',
        'Close',
        jasmine.any(Object),
      );
    });
  });
});
