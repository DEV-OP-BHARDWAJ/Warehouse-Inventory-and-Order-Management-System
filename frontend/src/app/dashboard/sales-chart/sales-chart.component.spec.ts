import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { SalesChartComponent } from './sales-chart.component';
import { SalesChartService } from './sales-chart.service';
import { DailyRevenue } from './dailyRevenue.model';

describe('SalesChartComponent', () => {
  let component: SalesChartComponent;
  let fixture: ComponentFixture<SalesChartComponent>;
  let serviceSpy: jasmine.SpyObj<SalesChartService>;

  const sample: DailyRevenue = {
    dates: ['2026-05-19', '2026-05-20', '2026-05-21'],
    revenue: [100, 200, 150],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<SalesChartService>('SalesChartService', [
      'getDailyRevenue',
    ]);
    serviceSpy.getDailyRevenue.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [SalesChartComponent],
      providers: [{ provide: SalesChartService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(SalesChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('defaults daysInput to 30', () => {
    expect(component.daysInput).toBe(30);
  });

  it('requests daily revenue on init and populates chart', () => {
    expect(serviceSpy.getDailyRevenue).toHaveBeenCalledWith(30);
    expect(component.isLoaded).toBeTrue();
    expect(component.chartOptions.series[0].data).toEqual(sample.revenue);
    // categories were transformed from ISO strings to "DD MMM" labels
    expect((component.chartOptions.xaxis.categories as string[]).length).toBe(
      sample.dates.length,
    );
  });

  it('re-fetches when daysInput changes', () => {
    const updated: DailyRevenue = { dates: ['2026-05-21'], revenue: [42] };
    serviceSpy.getDailyRevenue.and.returnValue(of(updated));

    component.daysInput = 7;
    component.onDaysChange();

    expect(serviceSpy.getDailyRevenue).toHaveBeenCalledWith(7);
    expect(component.chartOptions.series[0].data).toEqual(updated.revenue);
    expect(component.isLoaded).toBeTrue();
  });

  it('sets isLoaded=false on error', async () => {
    serviceSpy.getDailyRevenue.and.returnValue(
      throwError(() => new Error('fail')),
    );
    const f = TestBed.createComponent(SalesChartComponent);
    f.detectChanges();
    expect(f.componentInstance.isLoaded).toBeFalse();
  });

  it('unsubscribes the previous request when daysInput changes', () => {
    const subject = new Subject<DailyRevenue>();
    serviceSpy.getDailyRevenue.and.returnValue(subject.asObservable());

    component.onDaysChange();
    const firstSub = component['subsctiption'];
    spyOn(firstSub, 'unsubscribe').and.callThrough();

    serviceSpy.getDailyRevenue.and.returnValue(of(sample));
    component.onDaysChange();

    expect(firstSub.unsubscribe).toHaveBeenCalled();
  });

  it('unsubscribes on destroy', () => {
    const sub = component['subsctiption'];
    spyOn(sub, 'unsubscribe').and.callThrough();
    component.ngOnDestroy();
    expect(sub.unsubscribe).toHaveBeenCalled();
  });
});
