import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { ServiceZoneListComponent } from './zone-list.component';
import { ZoneService } from './zone/zone.service';
import { CategoryService } from '../category-list/category/category.service';
import { SupplierService } from '../supplier-list/supplier/supplier.service';
import { ZoneWithSupplierAndCategories } from './zone/zone.model';

describe('ServiceZoneListComponent', () => {
  let component: ServiceZoneListComponent;
  let fixture: ComponentFixture<ServiceZoneListComponent>;
  let zoneServiceSpy: jasmine.SpyObj<ZoneService> & {
    getZonesBhSubject$: BehaviorSubject<ZoneWithSupplierAndCategories[]>;
  };

  const sample: ZoneWithSupplierAndCategories[] = [
    {
      id: 'z1',
      name: 'Zone 1',
      maxcapacity: 100,
      currentcapacity: 40,
      availablecapacity: 60,
      categories: [],
      suppliers: [],
    },
  ];

  beforeEach(async () => {
    const subj = new BehaviorSubject<ZoneWithSupplierAndCategories[]>([]);
    zoneServiceSpy = jasmine.createSpyObj<ZoneService>(
      'ZoneService',
      ['getZones'],
      { getZonesBhSubject$: subj },
    ) as any;

    await TestBed.configureTestingModule({
      imports: [ServiceZoneListComponent],
      providers: [
        { provide: ZoneService, useValue: zoneServiceSpy },
        { provide: CategoryService, useValue: {} },
        { provide: SupplierService, useValue: {} },
      ],
    })
      .overrideComponent(ServiceZoneListComponent, {
        set: { imports: [], template: '<div class="zones"></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ServiceZoneListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('triggers getZones() and binds emissions from the subject', () => {
    fixture.detectChanges();

    expect(zoneServiceSpy.getZones).toHaveBeenCalledTimes(1);
    expect(component.zoneArray()).toEqual([]);

    zoneServiceSpy.getZonesBhSubject$.next(sample);
    expect(component.zoneArray()).toEqual(sample);
  });
});
