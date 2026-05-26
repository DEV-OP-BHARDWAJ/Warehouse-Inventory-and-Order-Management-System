import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';

import { ProductComponent } from './product.component';
import { ProductService } from '../product.service';
import { ActivityDaoService } from '../../../dao/activitydao.service';
import { ProductWithNames, InventoryBatch } from '../product.model';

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
    inventory: [mkBatch({ quantity: 5, price: 10 })],
    ...over,
  };
}

describe('ProductComponent (stock)', () => {
  let component: ProductComponent;
  let fixture: ComponentFixture<ProductComponent>;
  let productSpy: jasmine.SpyObj<ProductService>;

  beforeEach(async () => {
    productSpy = jasmine.createSpyObj<ProductService>('ProductService', [
      'deleteBatch',
    ]);

    await TestBed.configureTestingModule({
      imports: [ProductComponent],
      providers: [
        { provide: ProductService, useValue: productSpy },
        { provide: ActivityDaoService, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductComponent);
    fixture.componentRef.setInput('product', mkProduct());
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onEdit emits the product', () => {
    const spy = jasmine.createSpy('editProduct');
    component.editProduct.subscribe(spy);
    component.onEdit();
    expect(spy).toHaveBeenCalledWith(component.product());
  });

  it('onDelete emits the product', () => {
    const spy = jasmine.createSpy('deleteProduct');
    component.deleteProduct.subscribe(spy);
    component.onDelete();
    expect(spy).toHaveBeenCalledWith(component.product());
  });

  it('getTotalQuantity sums batch quantities', () => {
    const inv = [mkBatch({ quantity: 2 }), mkBatch({ quantity: 4 })];
    expect(component.getTotalQuantity(inv)).toBe(6);
  });

  it('getTotalValue sums quantity * price', () => {
    const inv = [
      mkBatch({ quantity: 2, price: 10 }),
      mkBatch({ quantity: 3, price: 5 }),
    ];
    expect(component.getTotalValue(inv)).toBe(35);
  });

  it('getNearestExpiry returns "" for empty inventory', () => {
    expect(component.getNearestExpiry([])).toBe('');
  });

  it('isExpired flags dates before today', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    expect(component.isExpired(yesterday)).toBeTrue();

    const tomorrow = new Date(Date.now() + 86400000).toISOString();
    expect(component.isExpired(tomorrow)).toBeFalse();
  });

  it('isSoon flags dates within 7 days', () => {
    const soon = new Date(Date.now() + 3 * 86400000).toISOString();
    expect(component.isSoon(soon)).toBeTrue();

    const later = new Date(Date.now() + 30 * 86400000).toISOString();
    expect(component.isSoon(later)).toBeFalse();
  });

  describe('getBatchClass', () => {
    it('returns danger for expired', () => {
      const past = new Date(Date.now() - 2 * 86400000).toISOString();
      expect(component.getBatchClass(past)).toContain('bg-danger');
    });

    it('returns warning for <=30 days', () => {
      const later = new Date(Date.now() + 20 * 86400000).toISOString();
      expect(component.getBatchClass(later)).toContain('bg-warning-subtle');
    });

    it('returns light otherwise', () => {
      const far = new Date(Date.now() + 90 * 86400000).toISOString();
      expect(component.getBatchClass(far)).toContain('bg-light');
    });
  });

  describe('onDeleteBatch', () => {
    it('does nothing if the batch id is unknown', () => {
      spyOn(Swal, 'fire').and.callFake(
        () => Promise.resolve({ isConfirmed: false }) as any,
      );
      component.onDeleteBatch('no-such-id');
      expect(Swal.fire).not.toHaveBeenCalled();
    });

    it('opens a confirm dialog and skips the API when cancelled', () => {
      spyOn(Swal, 'fire').and.callFake(
        () => Promise.resolve({ isConfirmed: false }) as any,
      );
      const batchId = component.product().inventory[0]._id;
      component.onDeleteBatch(batchId);
      expect(Swal.fire).toHaveBeenCalled();
      expect(productSpy.deleteBatch).not.toHaveBeenCalled();
    });
  });
});
