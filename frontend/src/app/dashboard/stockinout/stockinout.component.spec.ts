import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { StockinoutComponent } from './stockinout.component';
import { StockinoutService } from './stockinout.service';

type StockInOut = { dates: string[]; stockIn: number[]; stockOut: number[] };

describe('StockinoutComponent', () => {
  let component: StockinoutComponent;
  let fixture: ComponentFixture<StockinoutComponent>;
  let serviceSpy: jasmine.SpyObj<StockinoutService>;

  // NOTE: the service already negates stockIn before emitting.
  const sample: StockInOut = {
    dates: ['19 May', '20 May', '21 May'],
    stockIn: [-10, -20, -5],
    stockOut: [3, 7, 4],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<StockinoutService>('StockinoutService', [
      'getStockInOut',
    ]);
    serviceSpy.getStockInOut.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [StockinoutComponent],
      providers: [{ provide: StockinoutService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(StockinoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads stock-in-out and populates the chart on init', () => {
    expect(serviceSpy.getStockInOut).toHaveBeenCalledTimes(1);
    expect(component.isLoaded).toBeTrue();
    expect(component.chartOptions.series.length).toBe(2);
    expect(component.chartOptions.series[0]).toEqual({
      name: 'Stock In',
      data: sample.stockIn,
    });
    expect(component.chartOptions.series[1]).toEqual({
      name: 'Stock Out',
      data: sample.stockOut,
    });
    expect(component.chartOptions.xaxis.categories).toEqual(sample.dates);
  });

  it('computes symmetric y-axis around the largest absolute value', () => {
    // max(|stockIn|, stockOut) = 20; axisLimit = ceil(20 / 0.7) = 29
    expect(component.chartOptions.yaxis.min).toBe(-29);
    expect(component.chartOptions.yaxis.max).toBe(29);
  });

  it('sets isLoaded=false on error', async () => {
    serviceSpy.getStockInOut.and.returnValue(
      throwError(() => new Error('fail')),
    );
    const f = TestBed.createComponent(StockinoutComponent);
    f.detectChanges();
    expect(f.componentInstance.isLoaded).toBeFalse();
  });
});
