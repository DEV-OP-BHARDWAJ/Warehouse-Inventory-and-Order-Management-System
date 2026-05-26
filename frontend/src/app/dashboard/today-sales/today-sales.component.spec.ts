import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { TodaySalesComponent } from './today-sales.component';
import {
  TodaySalesService,
  todaySalesSummary,
} from './today-sales.service';

describe('TodaySalesComponent', () => {
  let component: TodaySalesComponent;
  let fixture: ComponentFixture<TodaySalesComponent>;
  let serviceSpy: jasmine.SpyObj<TodaySalesService>;

  const sample: todaySalesSummary = {
    date: new Date('2026-05-21T00:00:00Z'),
    totalQuantity: 42,
    totalRevenue: 1234.56,
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<TodaySalesService>('TodaySalesService', [
      'getTodaySalesSummary',
    ]);
    serviceSpy.getTodaySalesSummary.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [TodaySalesComponent],
      providers: [{ provide: TodaySalesService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(TodaySalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('maps summary fields into component state', () => {
    expect(serviceSpy.getTodaySalesSummary).toHaveBeenCalledTimes(1);
    expect(component.isloaded).toBeTrue();
    expect(component.sales.totalSalesRevenue).toBe(sample.totalRevenue);
    expect(component.sales.totalQuantity).toBe(sample.totalQuantity);
    expect(component.sales.date instanceof Date).toBeTrue();
    expect(component.sales.date.toISOString()).toBe(
      new Date(sample.date).toISOString(),
    );
  });

  it('sets isloaded=false on error', async () => {
    serviceSpy.getTodaySalesSummary.and.returnValue(
      throwError(() => new Error('fail')),
    );
    const f = TestBed.createComponent(TodaySalesComponent);
    f.detectChanges();
    expect(f.componentInstance.isloaded).toBeFalse();
  });

  it('unsubscribes on destroy', () => {
    const subject = new Subject<todaySalesSummary>();
    serviceSpy.getTodaySalesSummary.and.returnValue(subject.asObservable());
    const f = TestBed.createComponent(TodaySalesComponent);
    f.detectChanges();
    const sub = f.componentInstance.subscription;
    spyOn(sub, 'unsubscribe').and.callThrough();

    f.componentInstance.ngOnDestroy();

    expect(sub.unsubscribe).toHaveBeenCalled();
  });
});
