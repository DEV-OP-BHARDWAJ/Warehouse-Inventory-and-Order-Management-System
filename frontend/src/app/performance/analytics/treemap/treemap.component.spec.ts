import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { TreemapComponent } from './treemap.component';
import { PerformanceService } from '../../performance.service';
import { CategoryAnalytic } from '../../sales.model';

describe('TreemapComponent', () => {
  let component: TreemapComponent;
  let fixture: ComponentFixture<TreemapComponent>;
  let serviceSpy: jasmine.SpyObj<PerformanceService>;

  const categories = [
    { _id: 'c1', name: 'Produce' },
    { _id: 'c2', name: 'Dairy' },
  ];

  const bestData: CategoryAnalytic[] = [
    { productId: 'p1', productName: 'Milk', category: 'Dairy', value: 100 },
    { productId: 'p2', productName: 'Cheese', category: 'Dairy', value: 60 },
  ];

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<PerformanceService>(
      'PerformanceService',
      ['getAllCategories', 'getCategoryAnalytics'],
    );
    serviceSpy.getAllCategories.and.returnValue(of(categories));
    serviceSpy.getCategoryAnalytics.and.returnValue(of(bestData));

    await TestBed.configureTestingModule({
      imports: [TreemapComponent],
      providers: [{ provide: PerformanceService, useValue: serviceSpy }],
    })
      .overrideComponent(TreemapComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TreemapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('selects Dairy by default and asks for BEST analytics', () => {
    expect(component.selectedCategory?.name).toBe('Dairy');
    expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
      'c2',
      14,
      'BEST',
    );
    expect(component.isLoading).toBeFalse();
    expect(component.chartOptions).toBeDefined();
    expect(component.chartOptions!.series[0].data).toEqual([
      { x: 'Milk', y: 100 },
      { x: 'Cheese', y: 60 },
    ]);
  });

  it('falls back to the first category when Dairy is missing', async () => {
    serviceSpy.getAllCategories.and.returnValue(
      of([{ _id: 'c1', name: 'Produce' }]),
    );
    serviceSpy.getCategoryAnalytics.calls.reset();
    serviceSpy.getCategoryAnalytics.and.returnValue(of(bestData));

    const f = TestBed.createComponent(TreemapComponent);
    f.detectChanges();

    expect(f.componentInstance.selectedCategory?._id).toBe('c1');
    expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
      'c1',
      14,
      'BEST',
    );
  });

  describe('changeRange', () => {
    it('is a no-op when range is unchanged', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeRange(14);
      expect(serviceSpy.getCategoryAnalytics).not.toHaveBeenCalled();
    });

    it('is a no-op when no category is selected', () => {
      component.selectedCategory = undefined;
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeRange(7);
      expect(serviceSpy.getCategoryAnalytics).not.toHaveBeenCalled();
    });

    it('reloads with the new range', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeRange(30);
      expect(component.selectedDays).toBe(30);
      expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
        'c2',
        30,
        'BEST',
      );
    });
  });

  describe('changeCategory', () => {
    it('is a no-op for the current category', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeCategory('c2');
      expect(serviceSpy.getCategoryAnalytics).not.toHaveBeenCalled();
    });

    it('switches and reloads', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeCategory('c1');
      expect(component.selectedCategory?._id).toBe('c1');
      expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
        'c1',
        14,
        'BEST',
      );
    });
  });

  it('clears chartOptions when the treemap request errors', () => {
    serviceSpy.getCategoryAnalytics.and.returnValue(
      throwError(() => new Error('fail')),
    );
    component.loadTreemap('c2', 14);
    expect(component.chartOptions).toBeUndefined();
    expect(component.isLoading).toBeFalse();
  });
});
