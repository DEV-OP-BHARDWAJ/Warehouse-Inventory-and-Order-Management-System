import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Router } from '@angular/router';

import { ZoneListComponent } from './zone-list.component';
import { ZoneService } from './zone.service';
import { ZoneWithCounts } from './zone.model';

describe('ZoneListComponent (stock)', () => {
  let component: ZoneListComponent;
  let fixture: ComponentFixture<ZoneListComponent>;
  let zoneSpy: jasmine.SpyObj<ZoneService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const sample: ZoneWithCounts[] = [
    {
      id: 'z1',
      name: 'Cold',
      maxcapacity: 100,
      currentcapacity: 0,
      availablecapacity: 100,
      categoryCount: 2,
      productCount: 5,
      status: 'Active',
    },
  ];

  beforeEach(async () => {
    zoneSpy = jasmine.createSpyObj<ZoneService>('ZoneService', [
      'getZoneWithCounts',
    ]);
    zoneSpy.getZoneWithCounts.and.returnValue(of(sample));
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ZoneListComponent],
      providers: [
        { provide: ZoneService, useValue: zoneSpy },
        { provide: Router, useValue: routerSpy },
      ],
    })
      .overrideComponent(ZoneListComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ZoneListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads zones on init', () => {
    expect(zoneSpy.getZoneWithCounts).toHaveBeenCalled();
    expect(component.zones()).toEqual(sample);
  });

  it('zoneNavigation routes to /stock-management/:id', () => {
    component.zoneNavigation('z1');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/stock-management', 'z1']);
  });
});
