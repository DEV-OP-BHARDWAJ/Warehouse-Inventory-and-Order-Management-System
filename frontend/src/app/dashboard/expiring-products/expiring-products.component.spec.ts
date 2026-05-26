import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { ExpiringProductsComponent } from './expiring-products.component';
import {
  ExpiringProductsService,
  ExpiringProductSummary,
} from './expiring-products.service';

describe('ExpiringProductsComponent', () => {
  let component: ExpiringProductsComponent;
  let fixture: ComponentFixture<ExpiringProductsComponent>;
  let serviceSpy: jasmine.SpyObj<ExpiringProductsService>;

  const sample: ExpiringProductSummary = {
    count: 2,
    expiringItems: [
      {
        name: 'Milk',
        id: 'p1',
        expirydate: new Date('2026-06-01'),
        quantity: 5,
      },
      {
        name: 'Bread',
        id: 'p2',
        expirydate: new Date('2026-05-25'),
        quantity: 3,
      },
    ],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ExpiringProductsService>(
      'ExpiringProductsService',
      ['getExpiringProducts'],
    );
    serviceSpy.getExpiringProducts.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [ExpiringProductsComponent],
      providers: [
        { provide: ExpiringProductsService, useValue: serviceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpiringProductsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('defaults selectedRange to 7', () => {
    expect(component.selectedRange).toBe(7);
  });

  it('loads expiring products on init', () => {
    expect(serviceSpy.getExpiringProducts).toHaveBeenCalledWith(7);
    expect(component.expiringData).toEqual(sample);
    expect(component.isLoaded).toBeTrue();
  });

  it('re-fetches with new range on change', () => {
    const updated: ExpiringProductSummary = { count: 0, expiringItems: [] };
    serviceSpy.getExpiringProducts.and.returnValue(of(updated));

    component.selectedRange = 30;
    component.onRangeChange();

    expect(serviceSpy.getExpiringProducts).toHaveBeenCalledWith(30);
    expect(component.expiringData).toEqual(updated);
    expect(component.isLoaded).toBeTrue();
  });

  it('sets isLoaded=false on initial error', async () => {
    serviceSpy.getExpiringProducts.and.returnValue(
      throwError(() => new Error('fail')),
    );
    const f = TestBed.createComponent(ExpiringProductsComponent);
    f.detectChanges();
    expect(f.componentInstance.isLoaded).toBeFalse();
  });

  it('unsubscribes on destroy', () => {
    const subject = new Subject<ExpiringProductSummary>();
    serviceSpy.getExpiringProducts.and.returnValue(subject.asObservable());
    component.onRangeChange();
    const sub = component.subscription;
    spyOn(sub, 'unsubscribe').and.callThrough();

    component.ngOnDestroy();

    expect(sub.unsubscribe).toHaveBeenCalled();
  });
});
