import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { of } from 'rxjs';

import { ProductPerformanceComponent } from './product-performance.component';
import { PerformanceService } from '../../performance.service';
import { ProductPerformanceData } from '../../sales.model';

describe('ProductPerformanceComponent', () => {
  let component: ProductPerformanceComponent;
  let fixture: ComponentFixture<ProductPerformanceComponent>;
  let serviceSpy: jasmine.SpyObj<PerformanceService>;

  // peakMonth = month with the largest revenue (Mar here, index 2)
  const sample: ProductPerformanceData = {
    productName: 'Widget',
    revenue: [100, 200, 500, 50, 80, 90, 70, 60, 30, 20, 10, 5],
    units: [10, 20, 50, 5, 8, 9, 7, 6, 3, 2, 1, 0],
    heatmap: Array.from({ length: 12 }, (_, m) =>
      Array.from({ length: 7 }, (_, d) => m * 7 + d),
    ),
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<PerformanceService>(
      'PerformanceService',
      ['getProductPerformance'],
    );
    serviceSpy.getProductPerformance.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [ProductPerformanceComponent],
      providers: [{ provide: PerformanceService, useValue: serviceSpy }],
    })
      .overrideComponent(ProductPerformanceComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ProductPerformanceComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not fetch when productId is not set', () => {
    component.ngOnChanges({});
    expect(serviceSpy.getProductPerformance).not.toHaveBeenCalled();
  });

  describe('when productId is provided via ngOnChanges', () => {
    beforeEach(() => {
      component.productId = 'p1';
      component.ngOnChanges({
        productId: new SimpleChange(undefined, 'p1', true),
      });
    });

    it('fetches performance data for the product', () => {
      expect(serviceSpy.getProductPerformance).toHaveBeenCalledWith('p1');
    });

    it('aggregates totals from the response', () => {
      const expectedRevenue = sample.revenue.reduce((a, b) => a + b, 0);
      const expectedUnits = sample.units.reduce((a, b) => a + b, 0);
      expect(component.totalRevenue).toBe(expectedRevenue);
      expect(component.totalUnits).toBe(expectedUnits);
    });

    it('computes avg price rounded to one decimal', () => {
      const expected =
        Math.round(
          (component.totalRevenue / component.totalUnits) * 10,
        ) / 10;
      expect(component.avgPrice).toBe(expected);
    });

    it('picks the peak month from the revenue series', () => {
      expect(component.peakMonth).toBe('Mar');
    });

    it('builds both chart option objects', () => {
      expect(component.mixedChartOptions).not.toBeNull();
      expect(component.mixedChartOptions!.series.length).toBe(2);
      expect(component.mixedChartOptions!.series[0].name).toBe('Revenue');
      expect(component.mixedChartOptions!.series[1].name).toBe('Units Sold');
      expect(component.mixedChartOptions!.xaxis.categories).toEqual(
        component.months,
      );

      expect(component.heatmapChartOptions).not.toBeNull();
      // 7 series (one per day), order is reversed (Sun first)
      expect(component.heatmapChartOptions!.series.length).toBe(7);
      expect(component.heatmapChartOptions!.series[0].name).toBe('Sun');
      expect(component.heatmapChartOptions!.series[6].name).toBe('Mon');
    });
  });

  it('avgPrice is 0 when no units were sold', () => {
    serviceSpy.getProductPerformance.and.returnValue(
      of({
        productName: 'X',
        revenue: new Array(12).fill(0),
        units: new Array(12).fill(0),
        heatmap: Array.from({ length: 12 }, () => new Array(7).fill(0)),
      }),
    );
    component.productId = 'p1';
    component.ngOnChanges({
      productId: new SimpleChange(undefined, 'p1', true),
    });
    expect(component.totalUnits).toBe(0);
    expect(component.avgPrice).toBe(0);
  });
});
