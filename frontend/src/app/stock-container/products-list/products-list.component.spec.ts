import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, BehaviorSubject, throwError } from 'rxjs';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import Swal from 'sweetalert2';

import { ProductsListComponent } from './products-list.component';
import { ProductService } from './product.service';
import { ZoneService } from '../zone-list/zone.service';
import { CategoryService } from '../category-list/category.service';
import { SupplierService } from '../../supplier-container/supplier-list/supplier/supplier.service';
import { ActivityDaoService } from '../../dao/activitydao.service';
import { ProductWithNames, InventoryBatch } from './product.model';

function mkBatch(over: Partial<InventoryBatch> = {}): InventoryBatch {
  return {
    _id: 'b' + Math.random().toString().slice(2, 5),
    quantity: 1,
    expirydate: new Date(Date.now() + 30 * 86400000).toISOString(),
    price: 10,
    ...over,
  };
}

function mkProduct(over: Partial<ProductWithNames> = {}): ProductWithNames {
  return {
    id: 'p1',
    name: 'Milk',
    zoneid: 'z1',
    categoryid: 'c1',
    supplierids: [],
    inventory: [mkBatch({ quantity: 5 })],
    ...over,
  };
}

describe('ProductsListComponent', () => {
  let component: ProductsListComponent;
  let fixture: ComponentFixture<ProductsListComponent>;
  let productSpy: jasmine.SpyObj<ProductService>;
  let zoneSpy: jasmine.SpyObj<ZoneService>;
  let catSpy: jasmine.SpyObj<CategoryService>;
  let supplierSpy: jasmine.SpyObj<SupplierService>;

  beforeEach(async () => {
    // prevent any actual Swal modal from rendering in jsdom
    spyOn(Swal, 'fire').and.callFake(
      () => Promise.resolve({ isConfirmed: false }) as any,
    );

    productSpy = jasmine.createSpyObj<ProductService>('ProductService', [
      'getProductsWithNames',
      'addProduct',
      'updateProduct',
      'deleteProduct',
      'deleteBatch',
    ]);
    productSpy.getProductsWithNames.and.returnValue(of([mkProduct()]));

    zoneSpy = jasmine.createSpyObj<ZoneService>('ZoneService', ['getZones']);
    zoneSpy.getZones.and.returnValue(of([]));

    catSpy = jasmine.createSpyObj<CategoryService>('CategoryService', [
      'getCategories',
    ]);
    catSpy.getCategories.and.returnValue(of([]));

    supplierSpy = jasmine.createSpyObj<SupplierService>('SupplierService', [
      'getSuppliersByCategoryId',
      'matchSupplierWithProduct',
      'removeProductFromSuppliers',
    ]);
    supplierSpy.getSuppliersByCategoryId.and.returnValue(of([] as any));

    const paramMap = new BehaviorSubject(
      convertToParamMap({ categoryid: 'c1', zoneid: 'z1' }),
    );

    await TestBed.configureTestingModule({
      imports: [ProductsListComponent],
      providers: [
        { provide: ProductService, useValue: productSpy },
        { provide: ZoneService, useValue: zoneSpy },
        { provide: CategoryService, useValue: catSpy },
        { provide: SupplierService, useValue: supplierSpy },
        { provide: ActivityDaoService, useValue: {} },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMap.asObservable() },
        },
      ],
    })
      .overrideComponent(ProductsListComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ProductsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('on init reads route params and loads products + dropdown data', () => {
    expect(component.categoryId()).toBe('c1');
    expect(component.zoneId()).toBe('z1');
    expect(productSpy.getProductsWithNames).toHaveBeenCalledWith('c1');
    expect(zoneSpy.getZones).toHaveBeenCalled();
    expect(catSpy.getCategories).toHaveBeenCalled();
    expect(supplierSpy.getSuppliersByCategoryId).toHaveBeenCalledWith(
      'c1',
      'z1',
    );
    expect(component.products().length).toBe(1);
  });

  describe('dateValidator', () => {
    it('flags past dates', () => {
      const yesterday = new Date(Date.now() - 86400000).toISOString();
      const ctrl: any = { value: yesterday };
      expect(component.dateValidator(ctrl)).toEqual({ pastDate: true });
    });

    it('accepts future dates', () => {
      const tomorrow = new Date(Date.now() + 86400000).toISOString();
      const ctrl: any = { value: tomorrow };
      expect(component.dateValidator(ctrl)).toBeNull();
    });
  });

  describe('getTotalQuantity / getTotalValue / getNearestExpiry', () => {
    const inventory: InventoryBatch[] = [
      mkBatch({ quantity: 3, price: 10, expirydate: '2026-09-01' }),
      mkBatch({ quantity: 7, price: 5, expirydate: '2026-06-01' }),
    ];

    it('sums quantities', () => {
      expect(component.getTotalQuantity(inventory)).toBe(10);
    });

    it('handles undefined inventory', () => {
      expect(component.getTotalQuantity(undefined as any)).toBe(0);
    });

    it('sums batch values (quantity * price)', () => {
      expect(component.getTotalValue(inventory)).toBe(3 * 10 + 7 * 5);
    });

    it('picks the earliest expiry date', () => {
      const iso = component.getNearestExpiry(inventory);
      expect(new Date(iso).toISOString()).toBe(
        new Date('2026-06-01').toISOString(),
      );
    });

    it('returns "" for empty inventory', () => {
      expect(component.getNearestExpiry([])).toBe('');
    });
  });

  describe('getBatchClass', () => {
    it('marks already-expired as bg-danger', () => {
      const yesterday = new Date(Date.now() - 2 * 86400000).toISOString();
      expect(component.getBatchClass(yesterday)).toBe(
        'bg-danger text-white border-danger',
      );
    });

    it('marks <= 7 days as expiring-soon', () => {
      const soon = new Date(Date.now() + 5 * 86400000).toISOString();
      expect(component.getBatchClass(soon)).toContain('bg-danger-subtle');
    });

    it('marks <= 30 days as warning', () => {
      const later = new Date(Date.now() + 20 * 86400000).toISOString();
      expect(component.getBatchClass(later)).toContain('bg-warning-subtle');
    });

    it('marks far-future as light', () => {
      const farAway = new Date(Date.now() + 90 * 86400000).toISOString();
      expect(component.getBatchClass(farAway)).toContain('bg-light');
    });
  });

  describe('sortedProducts', () => {
    beforeEach(() => {
      component.products.set([
        mkProduct({
          id: 'a',
          name: 'Apple',
          inventory: [
            mkBatch({ quantity: 2, price: 50, expirydate: '2026-06-01' }),
          ],
        }),
        mkProduct({
          id: 'b',
          name: 'Banana',
          inventory: [
            mkBatch({ quantity: 10, price: 5, expirydate: '2026-12-31' }),
          ],
        }),
      ]);
    });

    it('filters by search query', () => {
      component.searchQuery.set('app');
      expect(component.sortedProducts().map((p) => p.id)).toEqual(['a']);
    });

    it('sorts by quantity ascending', () => {
      component.setSort('quantity');
      expect(component.sortedProducts().map((p) => p.id)).toEqual(['a', 'b']);
    });

    it('sorts by price (total batch value) descending', () => {
      component.setSort('price');
      expect(component.sortedProducts().map((p) => p.id)).toEqual(['a', 'b']);
    });

    it('sorts by nearest expiry ascending', () => {
      component.setSort('expiry');
      expect(component.sortedProducts().map((p) => p.id)).toEqual(['a', 'b']);
    });
  });

  describe('supplier toggle', () => {
    it('adds supplier on check, removes on uncheck', () => {
      const checkedEvt = {
        target: { checked: true } as HTMLInputElement,
      } as unknown as Event;
      const uncheckedEvt = {
        target: { checked: false } as HTMLInputElement,
      } as unknown as Event;

      component.onSupplierToggle('s1', checkedEvt);
      expect(component.isSupplierSelected('s1')).toBeTrue();

      component.onSupplierToggle('s1', uncheckedEvt);
      expect(component.isSupplierSelected('s1')).toBeFalse();
    });
  });

  describe('onNameChange', () => {
    it('predicts current stock when name matches an existing product', () => {
      component.products.set([
        mkProduct({
          name: 'Milk',
          inventory: [mkBatch({ quantity: 7 })],
        }),
      ]);
      component.productForm.patchValue({ name: 'milk' });
      component.onNameChange();
      expect(component.currentStockForPrediction()).toBe(7);
    });

    it('resets prediction when nothing matches', () => {
      component.productForm.patchValue({ name: 'Cheese' });
      component.onNameChange();
      expect(component.currentStockForPrediction()).toBe(0);
    });
  });

  describe('handleApiError', () => {
    it('sets zone capacity error on 409', () => {
      component.handleApiError({
        status: 409,
        error: { message: 'Zone is full' },
      });
      expect(component.zoneCapacityError()).toBe('Zone is full');
    });

    it('shows generic Swal for non-409', () => {
      (Swal.fire as jasmine.Spy).calls.reset();
      component.handleApiError({ status: 500, error: { message: 'broken' } });
      expect(component.zoneCapacityError()).toBeNull();
      expect(Swal.fire).toHaveBeenCalled();
    });
  });

  it('closeModal resets the form and clears editingProductId', () => {
    component.showModal.set(true);
    component.editingProductId.set('p1');
    component.zoneCapacityError.set('error');
    component.currentStockForPrediction.set(5);

    component.closeModal();

    expect(component.showModal()).toBeFalse();
    expect(component.editingProductId()).toBe('');
    expect(component.zoneCapacityError()).toBeNull();
    expect(component.currentStockForPrediction()).toBe(0);
  });

  it('openModal patches the form and shows the modal', () => {
    component.openModal();
    expect(component.showModal()).toBeTrue();
    expect(component.productForm.getRawValue().categoryid).toBe('c1');
    expect(component.productForm.getRawValue().zoneid).toBe('z1');
  });

  describe('openEdit', () => {
    it('sets editingProductId, shows modal and patches the form', () => {
      const prod = mkProduct({ id: 'p99', name: 'TestProd' });
      component.openEdit(prod);
      expect(component.editingProductId()).toBe('p99');
      expect(component.showModal()).toBeTrue();
      expect(component.productForm.getRawValue().name).toBe('TestProd');
    });

    it('disables quantity, expirydate and price when editing', () => {
      component.openEdit(mkProduct({ id: 'p99', name: 'X' }));
      expect(component.productForm.get('quantity')?.disabled).toBeTrue();
      expect(component.productForm.get('expirydate')?.disabled).toBeTrue();
      expect(component.productForm.get('price')?.disabled).toBeTrue();
    });
  });

  describe('onSearch', () => {
    it('updates searchQuery from input event', () => {
      const evt = {
        target: { value: 'apple' } as HTMLInputElement,
      } as unknown as Event;
      component.onSearch(evt);
      expect(component.searchQuery()).toBe('apple');
    });
  });

  describe('refreshData', () => {
    it('reloads products and fires a Swal toast', () => {
      (Swal.fire as jasmine.Spy).calls.reset();
      productSpy.getProductsWithNames.and.returnValue(of([]));
      component.refreshData();
      expect(productSpy.getProductsWithNames).toHaveBeenCalledWith('c1');
      expect(Swal.fire).toHaveBeenCalled();
    });
  });

  describe('onSubmit – add new product', () => {
    beforeEach(() => {
      (component as any).activityService = { updateActivity: () => of({}) };
      productSpy.addProduct.and.returnValue(
        of({ id: 'newId', supplierids: ['s1'] } as any),
      );
      productSpy.getProductsWithNames.and.returnValue(of([]));
      component.productForm.patchValue({
        name: 'BrandNew',
        quantity: 5,
        expirydate: new Date(Date.now() + 60 * 86400000).toISOString(),
        price: 9.99,
        supplierids: ['s1'],
      });
    });

    it('calls addProduct when form is valid and no matching product exists', () => {
      component.products.set([]);
      component.onSubmit();
      expect(productSpy.addProduct).toHaveBeenCalled();
    });

    it('calls handleApiError on add failure', () => {
      component.products.set([]);
      productSpy.addProduct.and.returnValue(
        throwError(() => ({ status: 500, error: { message: 'fail' } })),
      );
      component.onSubmit();
      expect(Swal.fire).toHaveBeenCalled();
    });

    it('appends a new batch when product name already exists', () => {
      component.products.set([mkProduct({ name: 'BrandNew' })]);
      productSpy.updateProduct.and.returnValue(of({} as any));
      component.onSubmit();
      expect(productSpy.updateProduct).toHaveBeenCalled();
    });
  });

  describe('onSubmit – update existing product (edit mode)', () => {
    beforeEach(() => {
      (component as any).activityService = { updateActivity: () => of({}) };
      const prod = mkProduct({ id: 'p1', name: 'Milk' });
      component.products.set([prod]);
      productSpy.updateProduct.and.returnValue(of({} as any));
      supplierSpy.matchSupplierWithProduct.and.returnValue(of(null) as any);
      productSpy.getProductsWithNames.and.returnValue(of([]));
      component.openEdit(prod);
      component.productForm.patchValue({
        name: 'Milk Updated',
        supplierids: ['s2'],
      });
    });

    it('calls updateProduct with the edited product', () => {
      component.onSubmit();
      expect(productSpy.updateProduct).toHaveBeenCalledWith(
        'p1',
        jasmine.any(Object),
      );
    });

    it('calls handleApiError on update failure', () => {
      productSpy.updateProduct.and.returnValue(
        throwError(() => ({ status: 500, error: { message: 'err' } })),
      );
      component.onSubmit();
      expect(Swal.fire).toHaveBeenCalled();
    });
  });

  describe('onDeleteProdcut', () => {
    beforeEach(() => {
      (component as any).activityService = { updateActivity: () => of({}) };
    });

    it('deletes product on confirm', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: true }) as any,
      );
      productSpy.deleteProduct.and.returnValue(of(null as any));
      supplierSpy.removeProductFromSuppliers.and.returnValue(of(null) as any);
      const prod = mkProduct({ id: 'p1', supplierids: [] });
      component.products.set([prod]);
      component.onDeleteProdcut(prod);
      await fixture.whenStable();
      expect(productSpy.deleteProduct).toHaveBeenCalledWith('p1');
    });

    it('restores products list on delete failure', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: true }) as any,
      );
      productSpy.deleteProduct.and.returnValue(
        throwError(() => new Error('fail')),
      );
      const prod = mkProduct({ id: 'p1' });
      component.products.set([prod]);
      component.onDeleteProdcut(prod);
      await fixture.whenStable();
      expect(component.products()).toContain(prod);
    });

    it('does nothing when user cancels', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: false }) as any,
      );
      const prod = mkProduct({ id: 'p1' });
      component.products.set([prod]);
      component.onDeleteProdcut(prod);
      await fixture.whenStable();
      expect(productSpy.deleteProduct).not.toHaveBeenCalled();
    });
  });
});
