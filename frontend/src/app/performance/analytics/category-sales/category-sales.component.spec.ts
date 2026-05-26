import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { CategorySalesComponent } from './category-sales.component';
import { PerformanceService } from '../../performance.service';
import { WeeklyCategorySales } from '../../sales.model';

describe('CategorySalesComponent', () => {
  let component: CategorySalesComponent;
  let fixture: ComponentFixture<CategorySalesComponent>;
  let serviceSpy: jasmine.SpyObj<PerformanceService>;

  const sample: WeeklyCategorySales = {
    dates: ['Mon', 'Tue', 'Wed'],
    series: [
      { name: 'Dairy', data: [10, 20, 30] },
      { name: 'Produce', data: [5, 6, 7] },
      { name: 'Bakery', data: [1, 2, 3] },
      { name: 'Meat', data: [9, 9, 9] }, // 4th series should be hidden on mount
    ],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<PerformanceService>(
      'PerformanceService',
      ['getWeeklyCategorySales'],
    );
    serviceSpy.getWeeklyCategorySales.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [CategorySalesComponent],
      providers: [{ provide: PerformanceService, useValue: serviceSpy }],
    })
      .overrideComponent(CategorySalesComponent, {
        // skip rendering the apex chart
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(CategorySalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads data with the default 14-day range on init', () => {
    expect(serviceSpy.getWeeklyCategorySales).toHaveBeenCalledWith(14);
    expect(component.series).toEqual(sample.series);
    expect((component.xaxis.categories as string[])).toEqual(sample.dates);
    expect(component.isLoading).toBeFalse();
  });

  it('clears state when the response has no series', () => {
    serviceSpy.getWeeklyCategorySales.and.returnValue(
      of({ dates: [], series: [] } as WeeklyCategorySales),
    );
    component.loadChartData(7);
    expect(component.series).toEqual([]);
    expect(component.isLoading).toBeFalse();
  });

  it('clears state on error', () => {
    serviceSpy.getWeeklyCategorySales.and.returnValue(
      throwError(() => new Error('fail')),
    );
    component.loadChartData(7);
    expect(component.series).toEqual([]);
    expect(component.isLoading).toBeFalse();
  });

  describe('changeRange', () => {
    it('is a no-op when the new range equals the current one', () => {
      serviceSpy.getWeeklyCategorySales.calls.reset();
      component.changeRange(14);
      expect(serviceSpy.getWeeklyCategorySales).not.toHaveBeenCalled();
    });

    it('reloads when the range changes', () => {
      serviceSpy.getWeeklyCategorySales.calls.reset();
      component.changeRange(7);
      expect(component.selectedDays).toBe(7);
      expect(serviceSpy.getWeeklyCategorySales).toHaveBeenCalledWith(7);
    });
  });

  describe('onChartRendered', () => {
    it('hides series past index 2 and only runs once', () => {
      const chartRefSpy = jasmine.createSpyObj('ChartComponent', [
        'hideSeries',
      ]);
      component.chartRef = chartRefSpy;

      component.onChartRendered();
      expect(chartRefSpy.hideSeries).toHaveBeenCalledTimes(1);
      expect(chartRefSpy.hideSeries).toHaveBeenCalledWith('Meat');

      // second call is suppressed by the hasHiddenSeries guard
      component.onChartRendered();
      expect(chartRefSpy.hideSeries).toHaveBeenCalledTimes(1);
    });
  });
});
