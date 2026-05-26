import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { ZoneComponent } from './zone.component';
import { CategoryService } from '../../category-list/category/category.service';
import { SupplierService } from '../../supplier-list/supplier/supplier.service';
import { Supplier } from '../../supplier-list/supplier/supplier.model';
import { Zone } from './zone.model';

function mkSupplier(id: string, active: boolean): Supplier {
  return {
    id,
    name: 'S-' + id,
    contact: '9000000000',
    address: 'addr',
    performance: 'Good',
    email: id + '@x.com',
    zoneid: 'z1',
    categoryid: 'c1',
    active,
    rating: 3,
    productids: [],
  } as unknown as Supplier;
}

describe('ZoneComponent', () => {
  let component: ZoneComponent;
  let fixture: ComponentFixture<ZoneComponent>;
  let routerSpy: jasmine.SpyObj<Router>;

  const sampleZone: Zone = {
    id: 'z1',
    name: 'Cold',
    maxcapacity: 100,
    currentcapacity: 30,
    availablecapacity: 70,
  };

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ZoneComponent],
      providers: [
        { provide: CategoryService, useValue: {} },
        { provide: SupplierService, useValue: {} },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ZoneComponent);
    fixture.componentRef.setInput('name', 'Cold');
    fixture.componentRef.setInput('zoneid', 'z1');
    fixture.componentRef.setInput('categories', []);
    fixture.componentRef.setInput('suppliers', [
      mkSupplier('1', true),
      mkSupplier('2', false),
      mkSupplier('3', true),
    ]);
    fixture.componentRef.setInput('zoneObject', sampleZone);

    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates active/inactive counts from suppliers input', () => {
    expect(component.activecount).toBe(2);
    expect(component.inactivecount).toBe(1);
  });

  it('recomputes counts when ngOnChanges fires with new suppliers', () => {
    fixture.componentRef.setInput('suppliers', [mkSupplier('a', true)]);
    component.ngOnChanges({} as any);
    expect(component.activecount).toBe(1);
    expect(component.inactivecount).toBe(0);
  });

  it('navigates to category-list with the zone id', () => {
    component.navigateUser();
    expect(routerSpy.navigate).toHaveBeenCalledWith(
      ['z1', 'category-list'],
      jasmine.objectContaining({ relativeTo: jasmine.any(Object) }),
    );
  });
});
