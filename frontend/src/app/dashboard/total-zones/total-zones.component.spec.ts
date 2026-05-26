import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';

import { TotalZonesComponent } from './total-zones.component';
import { ZonesService, zonesSummary } from './zones.service';

describe('TotalZonesComponent', () => {
  let component: TotalZonesComponent;
  let fixture: ComponentFixture<TotalZonesComponent>;
  let serviceSpy: jasmine.SpyObj<ZonesService>;

  const sample: zonesSummary = {
    totalZones: 5,
    totalMaximumCapacity: 1000,
    totalCurrentCapacity: 400,
    totalAvailableCapacity: 600,
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ZonesService>('ZonesService', [
      'getZoneStats',
    ]);
    serviceSpy.getZoneStats.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [TotalZonesComponent],
      providers: [{ provide: ZonesService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(TotalZonesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('binds the zone summary and sets isLoaded', () => {
    expect(serviceSpy.getZoneStats).toHaveBeenCalledTimes(1);
    expect(component.zoneData).toEqual(sample);
    expect(component.isLoaded).toBeTrue();
  });

  it('unsubscribes on destroy', () => {
    const subject = new Subject<zonesSummary>();
    serviceSpy.getZoneStats.and.returnValue(subject.asObservable());
    const f = TestBed.createComponent(TotalZonesComponent);
    f.detectChanges();
    const sub = f.componentInstance.subscription;
    spyOn(sub, 'unsubscribe').and.callThrough();

    f.componentInstance.ngOnDestroy();

    expect(sub.unsubscribe).toHaveBeenCalled();
  });
});
