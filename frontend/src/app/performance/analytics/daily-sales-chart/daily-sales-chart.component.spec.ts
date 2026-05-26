import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { DailySalesChartComponent } from './daily-sales-chart.component';
import { PerformanceService } from '../../performance.service';
import { DailySale } from '../../sales.model';

describe('DailySalesChartComponent', () => {
  let component: DailySalesChartComponent;
  let fixture: ComponentFixture<DailySalesChartComponent>;
  let serviceSpy: jasmine.SpyObj<PerformanceService>;

  const categories = [
    { _id: 'c1', name: 'Produce' },
    { _id: 'c2', name: 'Dairy' },
  ];

  const sale: DailySale = {
    dates: ['2026-05-19', '2026-05-20'],
    revenue: [100, 200],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<PerformanceService>(
      'PerformanceService',
      ['getAllCategories', 'getDailySalesByCategory'],
    );
    serviceSpy.getAllCategories.and.returnValue(of(categories));
    serviceSpy.getDailySalesByCategory.and.returnValue(of(sale));

    await TestBed.configureTestingModule({
      imports: [DailySalesChartComponent],
      providers: [{ provide: PerformanceService, useValue: serviceSpy }],
    })
      .overrideComponent(DailySalesChartComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(DailySalesChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('selects Dairy by default and builds the chart', () => {
    expect(component.selectedCategory?.name).toBe('Dairy');
    expect(serviceSpy.getDailySalesByCategory).toHaveBeenCalledWith('c2', 7);
    expect(component.chartOptions.series).toEqual([
      { name: 'Revenue', data: sale.revenue },
    ]);
    expect(component.chartOptions.xaxis.categories).toEqual(sale.dates);
    expect(component.isLoading).toBeFalse();
  });

  it('enables data labels only when selectedDays <= 7', () => {
    expect(component.chartOptions.dataLabels.enabled).toBeTrue();

    component.changeRange(30);
    expect(component.chartOptions.dataLabels.enabled).toBeFalse();
  });

  describe('changeRange', () => {
    it('is a no-op when the range is unchanged', () => {
      serviceSpy.getDailySalesByCategory.calls.reset();
      component.changeRange(7);
      expect(serviceSpy.getDailySalesByCategory).not.toHaveBeenCalled();
    });

    it('reloads the chart on range change', () => {
      serviceSpy.getDailySalesByCategory.calls.reset();
      component.changeRange(14);
      expect(component.selectedDays).toBe(14);
      expect(serviceSpy.getDailySalesByCategory).toHaveBeenCalledWith('c2', 14);
    });
  });

  describe('changeCategory', () => {
    it('is a no-op for the current category', () => {
      serviceSpy.getDailySalesByCategory.calls.reset();
      component.changeCategory('c2');
      expect(serviceSpy.getDailySalesByCategory).not.toHaveBeenCalled();
    });

    it('switches and reloads', () => {
      serviceSpy.getDailySalesByCategory.calls.reset();
      component.changeCategory('c1');
      expect(component.selectedCategory?._id).toBe('c1');
      expect(serviceSpy.getDailySalesByCategory).toHaveBeenCalledWith('c1', 7);
    });

    it('ignores unknown ids', () => {
      serviceSpy.getDailySalesByCategory.calls.reset();
      component.changeCategory('nope');
      expect(component.selectedCategory?._id).toBe('c2');
      expect(serviceSpy.getDailySalesByCategory).not.toHaveBeenCalled();
    });
  });

  it('clears isLoading when getAllCategories errors', async () => {
    serviceSpy.getAllCategories.and.returnValue(
      throwError(() => new Error('fail')),
    );
    const f = TestBed.createComponent(DailySalesChartComponent);
    f.detectChanges();
    expect(f.componentInstance.isLoading).toBeFalse();
  });

  it('clears isLoading when getDailySalesByCategory errors', () => {
    serviceSpy.getDailySalesByCategory.and.returnValue(
      throwError(() => new Error('fail')),
    );
    component.loadChart();
    expect(component.isLoading).toBeFalse();
  });
});
