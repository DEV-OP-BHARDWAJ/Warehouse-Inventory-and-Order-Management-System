import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { BadPerformanceComponent } from './bad-performance.component';
import { PerformanceService } from '../../performance.service';
import { CategoryAnalytic } from '../../sales.model';

describe('BadPerformanceComponent', () => {
  let component: BadPerformanceComponent;
  let fixture: ComponentFixture<BadPerformanceComponent>;
  let serviceSpy: jasmine.SpyObj<PerformanceService>;

  const categories = [
    { _id: 'c1', name: 'Produce' },
    { _id: 'c2', name: 'Dairy' },
    { _id: 'c3', name: 'Bakery' },
  ];

  const worstData: CategoryAnalytic[] = [
    { productId: 'p1', productName: 'X', category: 'Dairy', value: 1 },
  ];

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<PerformanceService>('PerformanceService', [
      'getAllCategories',
      'getCategoryAnalytics',
    ]);
    serviceSpy.getAllCategories.and.returnValue(of(categories));
    serviceSpy.getCategoryAnalytics.and.returnValue(of(worstData));

    await TestBed.configureTestingModule({
      imports: [BadPerformanceComponent],
      providers: [{ provide: PerformanceService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(BadPerformanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('picks Dairy by default and loads its worst performers', () => {
    expect(component.categories).toEqual(categories);
    expect(component.selectedCategory?.name).toBe('Dairy');
    expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
      'c2',
      30,
      'WORST',
    );
    expect(component.badPerformingData).toEqual(worstData);
    expect(component.isLoading).toBeFalse();
  });

  it('falls back to the first category when Dairy is missing', async () => {
    serviceSpy.getAllCategories.and.returnValue(
      of([{ _id: 'c1', name: 'Produce' }]),
    );
    serviceSpy.getCategoryAnalytics.calls.reset();
    serviceSpy.getCategoryAnalytics.and.returnValue(of(worstData));

    const f = TestBed.createComponent(BadPerformanceComponent);
    f.detectChanges();

    expect(f.componentInstance.selectedCategory?._id).toBe('c1');
    expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
      'c1',
      30,
      'WORST',
    );
  });

  it('stops loading when the categories list is empty', async () => {
    serviceSpy.getAllCategories.and.returnValue(of([]));
    serviceSpy.getCategoryAnalytics.calls.reset();

    const f = TestBed.createComponent(BadPerformanceComponent);
    f.detectChanges();

    expect(f.componentInstance.selectedCategory).toBeUndefined();
    expect(f.componentInstance.isLoading).toBeFalse();
    expect(serviceSpy.getCategoryAnalytics).not.toHaveBeenCalled();
  });

  it('handles getAllCategories error by clearing the loading flag', async () => {
    serviceSpy.getAllCategories.and.returnValue(
      throwError(() => new Error('fail')),
    );

    const f = TestBed.createComponent(BadPerformanceComponent);
    f.detectChanges();

    expect(f.componentInstance.isLoading).toBeFalse();
  });

  describe('changeRange', () => {
    it('is a no-op when the requested range equals the current one', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeRange(30);
      expect(serviceSpy.getCategoryAnalytics).not.toHaveBeenCalled();
    });

    it('reloads the table for the new range', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeRange(7);
      expect(component.selectedDays).toBe(7);
      expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
        'c2',
        7,
        'WORST',
      );
    });
  });

  describe('changeCategory', () => {
    it('is a no-op for the currently selected category', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeCategory('c2');
      expect(serviceSpy.getCategoryAnalytics).not.toHaveBeenCalled();
    });

    it('is a no-op for an unknown id', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeCategory('does-not-exist');
      expect(component.selectedCategory?._id).toBe('c2');
      expect(serviceSpy.getCategoryAnalytics).not.toHaveBeenCalled();
    });

    it('switches category and reloads the table', () => {
      serviceSpy.getCategoryAnalytics.calls.reset();
      component.changeCategory('c3');
      expect(component.selectedCategory?._id).toBe('c3');
      expect(serviceSpy.getCategoryAnalytics).toHaveBeenCalledWith(
        'c3',
        30,
        'WORST',
      );
    });
  });

  it('loadTable clears data and resets isLoading on error', () => {
    serviceSpy.getCategoryAnalytics.and.returnValue(
      throwError(() => new Error('boom')),
    );
    component.loadTable();
    expect(component.badPerformingData).toEqual([]);
    expect(component.isLoading).toBeFalse();
  });
});
