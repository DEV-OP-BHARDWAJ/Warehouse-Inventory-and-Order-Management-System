import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { ServiceCategoryListComponent } from './category-list.component';
import { ZoneService } from '../zone-list/zone/zone.service';
import { CategoryService } from './category/category.service';
import { SupplierService } from '../supplier-list/supplier/supplier.service';
import { CategoryWithSuppliers } from './category/category.model';
import { Supplier } from '../supplier-list/supplier/supplier.model';
import { Zone } from '../zone-list/zone/zone.model';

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

describe('ServiceCategoryListComponent', () => {
  let component: ServiceCategoryListComponent;
  let fixture: ComponentFixture<ServiceCategoryListComponent>;
  let zoneSpy: jasmine.SpyObj<ZoneService>;
  let catSpy: jasmine.SpyObj<CategoryService>;

  const zone: Zone = {
    id: 'z1',
    name: 'Cold',
    maxcapacity: 100,
    currentcapacity: 30,
    availablecapacity: 70,
  };

  const categories: CategoryWithSuppliers[] = [
    {
      id: 'c1',
      name: 'Dairy',
      zoneid: 'z1',
      description: 'd',
      suppliers: [mkSup('s1', true), mkSup('s2', false)],
    },
    {
      id: 'c2',
      name: 'Produce',
      zoneid: 'z1',
      description: 'p',
      suppliers: [mkSup('s3', true)],
    },
  ];

  beforeEach(async () => {
    zoneSpy = jasmine.createSpyObj<ZoneService>('ZoneService', ['getZone']);
    zoneSpy.getZone.and.returnValue(of(zone));

    catSpy = jasmine.createSpyObj<CategoryService>('CategoryService', [
      'getCategoriesByZoneId',
    ]);
    catSpy.getCategoriesByZoneId.and.returnValue(of(categories));

    await TestBed.configureTestingModule({
      imports: [ServiceCategoryListComponent],
      providers: [
        { provide: ZoneService, useValue: zoneSpy },
        { provide: CategoryService, useValue: catSpy },
        { provide: SupplierService, useValue: {} },
        {
          provide: ActivatedRoute,
          useValue: { params: of({ zoneid: 'z1' }) },
        },
      ],
    })
      .overrideComponent(ServiceCategoryListComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ServiceCategoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the zone and categories for the route zoneid', () => {
    expect(component.zoneid()).toBe('z1');
    expect(zoneSpy.getZone).toHaveBeenCalledWith('z1');
    expect(catSpy.getCategoriesByZoneId).toHaveBeenCalledWith('z1');
    expect(component.zoneObject()).toEqual(zone);
    expect(component.categoryArray()).toEqual(categories);
  });

  it('counts active and inactive suppliers across categories', () => {
    expect(component.active).toBe(2);
    expect(component.inactive).toBe(1);
  });

  it('updateCount resets and recalculates from current categoryArray', () => {
    component.categoryArray.set([
      {
        id: 'c3',
        name: 'New',
        zoneid: 'z1',
        description: '',
        suppliers: [mkSup('x', true), mkSup('y', true), mkSup('z', false)],
      },
    ]);
    component.updateCount();
    expect(component.active).toBe(2);
    expect(component.inactive).toBe(1);
  });
});
