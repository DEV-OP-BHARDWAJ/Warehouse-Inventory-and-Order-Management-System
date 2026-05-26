import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';

import { AnalyticsComponent } from './analytics.component';
import { PerformanceService } from '../performance.service';

describe('AnalyticsComponent', () => {
  let component: AnalyticsComponent;
  let fixture: ComponentFixture<AnalyticsComponent>;
  let serviceSpy: jasmine.SpyObj<PerformanceService>;

  const sampleProducts = [
    { _id: 'p1', name: 'Milk',  category: 'Dairy' },
    { _id: 'p2', name: 'Cheese', category: 'Dairy' },
    { _id: 'p3', name: 'Apples', category: 'Produce' },
  ];

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<PerformanceService>('PerformanceService', [
      'getAllProductsNames',
    ]);
    serviceSpy.getAllProductsNames.and.returnValue(of(sampleProducts));

    await TestBed.configureTestingModule({
      imports: [AnalyticsComponent],
      providers: [{ provide: PerformanceService, useValue: serviceSpy }],
    })
      .overrideComponent(AnalyticsComponent, {
        // strip child chart components so this test only covers AnalyticsComponent's own logic
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(AnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads products on init', () => {
    expect(serviceSpy.getAllProductsNames).toHaveBeenCalledTimes(1);
  });

  describe('filteredProducts', () => {
    it('returns an empty array when the search box is empty', () => {
      component.productSearch = '';
      expect(component.filteredProducts).toEqual([]);
    });

    it('returns an empty array when the search box is only whitespace', () => {
      component.productSearch = '   ';
      expect(component.filteredProducts).toEqual([]);
    });

    it('filters case-insensitively by product name', () => {
      component.productSearch = 'mi';
      const names = component.filteredProducts.map((p) => p.name);
      expect(names).toEqual(['Milk']);

      component.productSearch = 'E';
      const names2 = component.filteredProducts.map((p) => p.name).sort();
      expect(names2).toEqual(['Apples', 'Cheese']);
    });

    it('defaults category to "" when the source product has none', () => {
      serviceSpy.getAllProductsNames.and.returnValue(
        of([{ _id: 'x', name: 'Bare', category: undefined as any }]),
      );
      const f = TestBed.createComponent(AnalyticsComponent);
      f.detectChanges();
      f.componentInstance.productSearch = 'bare';
      expect(f.componentInstance.filteredProducts[0].category).toBe('');
    });
  });

  describe('onSearchInput', () => {
    it('opens the dropdown when the search box has content', () => {
      component.productSearch = 'milk';
      component.onSearchInput();
      expect(component.isDropdownOpen).toBeTrue();
    });

    it('closes the dropdown when the search box is empty', () => {
      component.isDropdownOpen = true;
      component.productSearch = '   ';
      component.onSearchInput();
      expect(component.isDropdownOpen).toBeFalse();
    });

    it('clears selectedProduct when search no longer matches its name', () => {
      component.selectedProduct = {
        id: 'p1',
        name: 'Milk',
        category: 'Dairy',
      };
      component.productSearch = 'Milky';
      component.onSearchInput();
      expect(component.selectedProduct).toBeNull();
    });

    it('keeps selectedProduct when search equals its name', () => {
      const product = { id: 'p1', name: 'Milk', category: 'Dairy' };
      component.selectedProduct = product;
      component.productSearch = 'Milk';
      component.onSearchInput();
      expect(component.selectedProduct).toBe(product);
    });
  });

  it('selectProduct sets selection, copies the name into the input and closes', () => {
    component.isDropdownOpen = true;
    component.selectProduct({ id: 'p1', name: 'Milk', category: 'Dairy' });
    expect(component.selectedProduct?.id).toBe('p1');
    expect(component.productSearch).toBe('Milk');
    expect(component.isDropdownOpen).toBeFalse();
  });

  it('clearProduct wipes selection and dropdown state', () => {
    component.selectedProduct = { id: 'p1', name: 'Milk', category: 'Dairy' };
    component.productSearch = 'Milk';
    component.isDropdownOpen = true;

    component.clearProduct();

    expect(component.selectedProduct).toBeNull();
    expect(component.productSearch).toBe('');
    expect(component.isDropdownOpen).toBeFalse();
  });

  it('closeDropdown closes after the 150ms delay', fakeAsync(() => {
    component.isDropdownOpen = true;
    component.closeDropdown();
    expect(component.isDropdownOpen).toBeTrue();
    tick(150);
    expect(component.isDropdownOpen).toBeFalse();
  }));
});
