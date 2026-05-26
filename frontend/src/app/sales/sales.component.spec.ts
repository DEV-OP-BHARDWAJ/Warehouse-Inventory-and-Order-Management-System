import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { SalesComponent } from './sales.component';
import { SalesService } from './sales.service';
import { CategorydaoService } from '../dao/categorydao.service';
import { ProductDaoService } from '../dao/productdao.service';
import { ZonedaoService } from '../dao/zonedao.service';
import { TicketDaoService } from '../dao/ticketdao.service';
import { SupplierService } from '../supplier-container/supplier-list/supplier/supplier.service';
import { ActivityDaoService } from '../dao/activitydao.service';
import { sales } from './sales.model';
import { Product } from '../models/product.model';

function mkSale(id: string): sales {
  return {
    id,
    productid: 'p' + id,
    productname: 'P' + id,
    categoryid: 'c1',
    category: 'Dairy',
    timestamp: new Date().toISOString(),
    quantity: 1,
    avgprice: 10,
  };
}

describe('SalesComponent', () => {
  let component: SalesComponent;
  let fixture: ComponentFixture<SalesComponent>;
  let salesSpy: jasmine.SpyObj<SalesService>;
  let zoneDaoSpy: jasmine.SpyObj<ZonedaoService>;
  let catDaoSpy: jasmine.SpyObj<CategorydaoService>;
  let prodDaoSpy: jasmine.SpyObj<ProductDaoService>;
  let ticketDaoSpy: jasmine.SpyObj<TicketDaoService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(async () => {
    salesSpy = jasmine.createSpyObj<SalesService>('SalesService', [
      'getAllSales',
      'submitSale',
      'filterSales',
    ]);
    salesSpy.getAllSales.and.returnValue(of([mkSale('1')]));
    salesSpy.filterSales.and.callFake((list) => list);

    zoneDaoSpy = jasmine.createSpyObj<ZonedaoService>('ZonedaoService', [
      'getAllZones',
    ]);
    zoneDaoSpy.getAllZones.and.returnValue(
      of([
        { id: 'z1', name: 'Cold', maxcapacity: 100, currentcapacity: 0, availablecapacity: 100 },
      ] as any),
    );

    catDaoSpy = jasmine.createSpyObj<CategorydaoService>('CategorydaoService', [
      'getCategoriesByZone',
    ]);
    catDaoSpy.getCategoriesByZone.and.returnValue(
      of([{ id: 'c1', name: 'Dairy', zoneid: 'z1', description: '' } as any]),
    );

    prodDaoSpy = jasmine.createSpyObj<ProductDaoService>('ProductDaoService', [
      'getProductsByZoneAndCategory',
      'getProductByName',
    ]);
    prodDaoSpy.getProductsByZoneAndCategory.and.returnValue(of([] as Product[]));
    prodDaoSpy.getProductByName.and.returnValue(of([] as Product[]));

    ticketDaoSpy = jasmine.createSpyObj<TicketDaoService>('TicketDaoService', [
      'createTicket',
    ]);

    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    dialogSpy = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [SalesComponent],
      providers: [
        { provide: SalesService, useValue: salesSpy },
        { provide: CategorydaoService, useValue: catDaoSpy },
        { provide: ProductDaoService, useValue: prodDaoSpy },
        { provide: ZonedaoService, useValue: zoneDaoSpy },
        { provide: TicketDaoService, useValue: ticketDaoSpy },
        { provide: SupplierService, useValue: {} },
        { provide: ActivityDaoService, useValue: {} },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: MatDialog, useValue: dialogSpy },
      ],
    })
      .overrideComponent(SalesComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(SalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads zones and sales on init', () => {
    expect(zoneDaoSpy.getAllZones).toHaveBeenCalled();
    expect(salesSpy.getAllSales).toHaveBeenCalled();
    expect(component.zones.length).toBe(1);
    expect(component.filteredSales.length).toBe(1);
  });

  it('isStockExceeded reflects newSale.quantity vs availableQuantity', () => {
    component.availableQuantity = null;
    component.newSale.quantity = 100;
    expect(component.isStockExceeded).toBeFalse();

    component.availableQuantity = 5;
    component.newSale.quantity = 10;
    expect(component.isStockExceeded).toBeTrue();

    component.newSale.quantity = 3;
    expect(component.isStockExceeded).toBeFalse();
  });

  it('sortByCategory alternates between ASC and DESC', () => {
    component.filteredSales = [
      { ...mkSale('1'), category: 'Bakery' },
      { ...mkSale('2'), category: 'Apparel' },
    ];

    component.sortByCategory();
    expect(component.filteredSales.map((s) => s.category)).toEqual([
      'Apparel',
      'Bakery',
    ]);
    expect(component.sortCategoryOrder).toBe('DESC');

    component.sortByCategory();
    expect(component.filteredSales.map((s) => s.category)).toEqual([
      'Bakery',
      'Apparel',
    ]);
    expect(component.sortCategoryOrder).toBe('ASC');
  });

  it('onZoneChange clears state and fetches categories', () => {
    component.selectedZoneId = '';
    catDaoSpy.getCategoriesByZone.calls.reset();
    component.onZoneChange();
    expect(catDaoSpy.getCategoriesByZone).not.toHaveBeenCalled();

    component.selectedZoneId = 'z1';
    component.onZoneChange();
    expect(catDaoSpy.getCategoriesByZone).toHaveBeenCalledWith('z1');
    expect(component.categories.length).toBe(1);
  });

  it('onCategoryChange fetches products when category selected', () => {
    prodDaoSpy.getProductsByZoneAndCategory.calls.reset();
    component.selectedCategoryId = '';
    component.onCategoryChange();
    expect(prodDaoSpy.getProductsByZoneAndCategory).not.toHaveBeenCalled();

    component.selectedZoneId = 'z1';
    component.selectedCategoryId = 'c1';
    prodDaoSpy.getProductsByZoneAndCategory.and.returnValue(
      of([{ id: 'p1', name: 'Milk' } as any]),
    );
    component.onCategoryChange();
    expect(prodDaoSpy.getProductsByZoneAndCategory).toHaveBeenCalledWith(
      'z1',
      'c1',
    );
    expect(component.products.length).toBe(1);
  });

  it('onProductChange computes availableQuantity ignoring expired batches', () => {
    const past = new Date();
    past.setDate(past.getDate() - 10);
    const future = new Date();
    future.setDate(future.getDate() + 10);

    prodDaoSpy.getProductByName.and.returnValue(
      of([
        {
          id: 'p1',
          name: 'Milk',
          inventory: [
            { quantity: 5, expirydate: future.toISOString() },
            { quantity: 100, expirydate: past.toISOString() },
            { quantity: 3, expirydate: future.toISOString() },
          ],
        } as any,
      ]),
    );

    component.newSale.productname = 'Milk';
    component.onProductChange();

    expect(component.selectedProductId).toBe('p1');
    expect(component.availableQuantity).toBe(8);
  });

  describe('submitSale', () => {
    it('does nothing when quantity invalid or stock exceeded', () => {
      component.newSale.productname = '';
      component.newSale.quantity = 5;
      component.submitSale();
      expect(salesSpy.submitSale).not.toHaveBeenCalled();

      component.newSale.productname = 'Milk';
      component.newSale.quantity = 100;
      component.availableQuantity = 1;
      component.submitSale();
      expect(salesSpy.submitSale).not.toHaveBeenCalled();
    });

    it('on success unshifts sale and resets form', () => {
      const fresh = mkSale('new');
      salesSpy.submitSale.and.returnValue(of(fresh));
      component.newSale.productname = 'Milk';
      component.newSale.quantity = 2;
      component.availableQuantity = 5;
      component.allsales = [];

      component.submitSale();

      expect(component.allsales[0]).toBe(fresh);
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Sale recorded successfully',
        'Close',
        jasmine.any(Object),
      );
      expect(component.newSale.productname).toBe('');
    });

    it('on error snackbars the message', () => {
      salesSpy.submitSale.and.returnValue(
        throwError(() => ({ message: 'nope' })),
      );
      component.newSale.productname = 'Milk';
      component.newSale.quantity = 2;
      component.availableQuantity = 5;
      component.submitSale();

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'nope',
        'Close',
        jasmine.any(Object),
      );
    });
  });

  describe('raiseTicket', () => {
    function openDialogReturning(confirmed: boolean) {
      const ref = {
        afterClosed: () => of(confirmed),
      } as unknown as MatDialogRef<any>;
      dialogSpy.open.and.returnValue(ref as any);
    }

    it('skips when product name or quantity missing', () => {
      component.newSale.productname = '';
      component.raiseTicket();
      expect(dialogSpy.open).not.toHaveBeenCalled();
    });

    it('does nothing if the dialog returns false', () => {
      openDialogReturning(false);
      component.newSale.productname = 'Milk';
      component.newSale.quantity = 5;
      component.raiseTicket();
      expect(ticketDaoSpy.createTicket).not.toHaveBeenCalled();
    });

    it('creates a ticket on confirm', () => {
      openDialogReturning(true);
      ticketDaoSpy.createTicket.and.returnValue(of({} as any));
      component.newSale.productname = 'Milk';
      component.newSale.quantity = 5;
      component.selectedProductId = 'p1';
      component.raiseTicket();
      expect(ticketDaoSpy.createTicket).toHaveBeenCalledWith('p1', 'Milk', 5);
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Stock request ticket raised successfully',
        'Close',
        jasmine.any(Object),
      );
    });

    it('on 409 shows the zone-capacity message', () => {
      openDialogReturning(true);
      ticketDaoSpy.createTicket.and.returnValue(
        throwError(() => ({
          status: 409,
          error: { message: 'Zone is full' },
        })),
      );
      component.newSale.productname = 'Milk';
      component.newSale.quantity = 5;
      component.selectedProductId = 'p1';
      component.raiseTicket();
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Zone is full',
        'Close',
        jasmine.any(Object),
      );
    });
  });

  it('resetSaleForm clears all sale form state', () => {
    component.newSale.productname = 'Milk';
    component.newSale.quantity = 10;
    component.selectedZoneId = 'z1';
    component.selectedCategoryId = 'c1';
    component.selectedProductId = 'p1';
    component.categories = [{ id: 'c1' } as any];
    component.products = [{ id: 'p1' } as any];
    component.availableQuantity = 5;

    component.resetSaleForm();

    expect(component.newSale.productname).toBe('');
    expect(component.newSale.quantity).toBe(0);
    expect(component.selectedZoneId).toBe('');
    expect(component.categories).toEqual([]);
    expect(component.products).toEqual([]);
    expect(component.availableQuantity).toBeNull();
  });
});
