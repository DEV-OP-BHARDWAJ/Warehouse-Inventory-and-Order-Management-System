import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';

import { SuppliersListComponent } from './supplier-list.component';
import { SupplierService } from './supplier/supplier.service';
import { ZoneService } from '../zone-list/zone/zone.service';
import { ProductSupplierService } from './supplier/product-supplier.service';
import {
  Supplier,
  SupplierWithProducts,
} from './supplier/supplier.model';
import { Zone } from '../zone-list/zone/zone.model';

function mkSupWithProducts(
  id: string,
  productNames: string[] = [],
): SupplierWithProducts {
  return {
    id,
    name: 'Sup ' + id,
    contact: '9',
    address: 'a',
    performance: 'Good',
    email: id + '@x',
    zoneid: 'z1',
    categoryid: 'c1',
    active: true,
    rating: 3,
    productids: [],
    products: productNames.map((n, i) => ({
      id: 'p' + i,
      name: n,
      zoneid: 'z1',
      categoryid: 'c1',
      supplierids: [id],
      price: 1,
      description: '',
      updatedat: '',
      inventory: [],
    })),
  } as unknown as SupplierWithProducts;
}

describe('SuppliersListComponent', () => {
  let component: SuppliersListComponent;
  let fixture: ComponentFixture<SuppliersListComponent>;
  let supplierSpy: jasmine.SpyObj<SupplierService>;
  let zoneSpy: jasmine.SpyObj<ZoneService>;

  const zone: Zone = {
    id: 'z1',
    name: 'Cold',
    maxcapacity: 100,
    currentcapacity: 30,
    availablecapacity: 70,
  };

  const initialSuppliers: SupplierWithProducts[] = [
    mkSupWithProducts('s1', ['Milk', 'Bread']),
    mkSupWithProducts('s2', ['Tea']),
  ];

  beforeEach(async () => {
    supplierSpy = jasmine.createSpyObj<SupplierService>('SupplierService', [
      'getSuppliersByCategoryId',
      'searchName',
    ]);
    supplierSpy.getSuppliersByCategoryId.and.returnValue(of(initialSuppliers));
    supplierSpy.searchName.and.callFake((list, search) =>
      list.filter((s) =>
        s.products.some((p) =>
          p.name.toLowerCase().includes(search.toLowerCase()),
        ),
      ),
    );

    zoneSpy = jasmine.createSpyObj<ZoneService>('ZoneService', ['getZone']);
    zoneSpy.getZone.and.returnValue(of(zone));

    await TestBed.configureTestingModule({
      imports: [SuppliersListComponent],
      providers: [
        { provide: SupplierService, useValue: supplierSpy },
        { provide: ZoneService, useValue: zoneSpy },
        { provide: ProductSupplierService, useValue: {} },
        { provide: Router, useValue: { navigate: jasmine.createSpy() } },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ zoneid: 'z1', categoryid: 'c1' }),
          },
        },
      ],
    })
      .overrideComponent(SuppliersListComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(SuppliersListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads suppliers and zone for the route params', () => {
    expect(component.zoneid()).toBe('z1');
    expect(component.categoryid()).toBe('c1');
    expect(supplierSpy.getSuppliersByCategoryId).toHaveBeenCalledWith(
      'c1',
      'z1',
    );
    expect(zoneSpy.getZone).toHaveBeenCalledWith('z1');
    expect(component.supplierArray()).toEqual(initialSuppliers);
    expect(component.backupArray()).toEqual(initialSuppliers);
    expect(component.zonedata).toEqual(zone);
  });

  it('toggleAddForm flips the isAdding flag', () => {
    expect(component.isAdding).toBeFalse();
    component.toggleAddForm();
    expect(component.isAdding).toBeTrue();
    component.toggleAddForm();
    expect(component.isAdding).toBeFalse();
  });

  it('DeleteSupplier removes by id and syncs the backup array', () => {
    component.DeleteSupplier('s1');
    expect(component.supplierArray().map((s) => s.id)).toEqual(['s2']);
    expect(component.backupArray().map((s) => s.id)).toEqual(['s2']);
  });

  it('searchFunction filters the visible list via SupplierService.searchName', () => {
    component.searchvalue = 'milk';
    component.searchFunction();

    expect(supplierSpy.searchName).toHaveBeenCalled();
    expect(component.supplierArray().map((s) => s.id)).toEqual(['s1']);
    // backup is untouched
    expect(component.backupArray().map((s) => s.id)).toEqual(['s1', 's2']);
  });

  it('searchFunction with empty input restores the full list', () => {
    component.searchvalue = '   ';
    component.searchFunction();
    expect(component.supplierArray()).toEqual(initialSuppliers);
  });

  it('onSupplierAdded appends a new supplier with an empty products array', () => {
    const newSup = {
      id: 's3',
      name: 'New',
      contact: '9',
      address: 'a',
      performance: 'Good',
      email: 'n@x',
      zoneid: 'z1',
      categoryid: 'c1',
      active: true,
      rating: 3,
      productids: [],
    } as unknown as Supplier;

    component.onSupplierAdded(newSup);

    expect(component.supplierArray().length).toBe(3);
    const added = component.supplierArray()[2] as any;
    expect(added.id).toBe('s3');
    expect(added.products).toEqual([]);
    expect(component.backupArray()).toEqual(component.supplierArray());
  });
});
