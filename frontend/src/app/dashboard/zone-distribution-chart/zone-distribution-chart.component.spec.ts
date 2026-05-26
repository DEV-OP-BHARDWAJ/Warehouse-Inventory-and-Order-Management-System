import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { ZoneDistributionChartComponent } from './zone-distribution-chart.component';
import { ZoneDistributionChartService } from './zone-distribution-chart.service';

describe('ZoneDistributionChartComponent', () => {
  let component: ZoneDistributionChartComponent;
  let fixture: ComponentFixture<ZoneDistributionChartComponent>;
  let serviceSpy: jasmine.SpyObj<ZoneDistributionChartService>;

  const zones = [
    { id: 'z1', name: 'Cold storage' },
    { id: 'z2', name: 'Dry storage' },
  ];
  const distribution = {
    categoryName: ['Dairy', 'Produce'],
    distribution: [60, 40],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ZoneDistributionChartService>(
      'ZoneDistributionChartService',
      ['getZones', 'getZoneDistribution'],
    );
    serviceSpy.getZones.and.returnValue(of(zones));
    serviceSpy.getZoneDistribution.and.returnValue(of(distribution));

    await TestBed.configureTestingModule({
      imports: [ZoneDistributionChartComponent],
      providers: [
        { provide: ZoneDistributionChartService, useValue: serviceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ZoneDistributionChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads zones, selects the first and loads its distribution', () => {
    expect(serviceSpy.getZones).toHaveBeenCalledTimes(1);
    expect(component.zones).toEqual(zones);
    expect(component.zoneIdInput).toBe(zones[0].id);
    expect(serviceSpy.getZoneDistribution).toHaveBeenCalledWith(zones[0].id);
    expect(component.chartOptions.series).toEqual(distribution.distribution);
    expect(component.chartOptions.labels).toEqual(distribution.categoryName);
    expect(component.isLoaded).toBeTrue();
  });

  it('does not load a distribution when the zones list is empty', async () => {
    serviceSpy.getZones.and.returnValue(of([]));
    serviceSpy.getZoneDistribution.calls.reset();

    const f = TestBed.createComponent(ZoneDistributionChartComponent);
    f.detectChanges();

    expect(f.componentInstance.zones).toEqual([]);
    expect(f.componentInstance.zoneIdInput).toBe('');
    expect(serviceSpy.getZoneDistribution).not.toHaveBeenCalled();
  });

  it('reloads distribution when the selected zone changes', () => {
    const updated = {
      categoryName: ['Beverages'],
      distribution: [100],
    };
    serviceSpy.getZoneDistribution.and.returnValue(of(updated));

    component.zoneIdInput = 'z2';
    component.onZoneChange();

    expect(serviceSpy.getZoneDistribution).toHaveBeenCalledWith('z2');
    expect(component.chartOptions.series).toEqual(updated.distribution);
    expect(component.chartOptions.labels).toEqual(updated.categoryName);
  });

  it('sets isLoaded=false when distribution lookup errors', () => {
    serviceSpy.getZoneDistribution.and.returnValue(
      throwError(() => new Error('fail')),
    );

    component.onZoneChange();

    expect(component.isLoaded).toBeFalse();
  });

  it('unsubscribes the previous distribution call before issuing a new one', () => {
    const pending = new Subject<typeof distribution>();
    serviceSpy.getZoneDistribution.and.returnValue(pending.asObservable());

    component.onZoneChange();
    const firstSub = component['distributionSubscription']!;
    spyOn(firstSub, 'unsubscribe').and.callThrough();

    serviceSpy.getZoneDistribution.and.returnValue(of(distribution));
    component.onZoneChange();

    expect(firstSub.unsubscribe).toHaveBeenCalled();
  });

  it('unsubscribes both subscriptions on destroy', () => {
    const zonesSub = component['zonesSubscription']!;
    const distSub = component['distributionSubscription']!;
    spyOn(zonesSub, 'unsubscribe').and.callThrough();
    spyOn(distSub, 'unsubscribe').and.callThrough();

    component.ngOnDestroy();

    expect(zonesSub.unsubscribe).toHaveBeenCalled();
    expect(distSub.unsubscribe).toHaveBeenCalled();
  });
});
