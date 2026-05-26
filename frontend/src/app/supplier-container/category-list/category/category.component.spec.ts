import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { CategoryComponent } from './category.component';
import { CategoryService } from './category.service';
import { SupplierService } from '../../supplier-list/supplier/supplier.service';
import { Supplier } from '../../supplier-list/supplier/supplier.model';

function mkSup(id: string, active: boolean): Supplier {
  return {
    id,
    name: 'S' + id,
    contact: '9',
    address: 'a',
    performance: 'Good',
    email: id + '@x',
    zoneid: 'z1',
    categoryid: 'c1',
    active,
    rating: 3,
    productids: [],
  } as unknown as Supplier;
}

describe('CategoryComponent', () => {
  let component: CategoryComponent;
  let fixture: ComponentFixture<CategoryComponent>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [CategoryComponent],
      providers: [
        { provide: CategoryService, useValue: {} },
        { provide: SupplierService, useValue: {} },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryComponent);
    fixture.componentRef.setInput('name', 'Dairy');
    fixture.componentRef.setInput('categoryId', 'c1');
    fixture.componentRef.setInput('supplierArray', [
      mkSup('1', true),
      mkSup('2', false),
      mkSup('3', true),
      mkSup('4', false),
    ]);

    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('computes active/inactive counts from supplierArray', () => {
    expect(component.active()).toBe(2);
    expect(component.inactive()).toBe(2);
  });

  it('reacts when supplierArray input changes', () => {
    fixture.componentRef.setInput('supplierArray', [mkSup('5', true)]);
    fixture.detectChanges();
    expect(component.active()).toBe(1);
    expect(component.inactive()).toBe(0);
  });

  it('navigates to suppliers-list with categoryId', () => {
    component.navigateToSuppliers();
    expect(routerSpy.navigate).toHaveBeenCalledWith(
      ['c1', 'suppliers-list'],
      jasmine.objectContaining({ relativeTo: jasmine.any(Object) }),
    );
  });
});
