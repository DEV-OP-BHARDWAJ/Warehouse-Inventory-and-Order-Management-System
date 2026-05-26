import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';

import { TotalStockComponent } from './total-stock.component';
import { ProductsService } from './products.service';
import { productSummary } from './productSummary.model';

describe('TotalStockComponent', () => {
  let component: TotalStockComponent;
  let fixture: ComponentFixture<TotalStockComponent>;
  let serviceSpy: jasmine.SpyObj<ProductsService>;

  const sample: productSummary = { products: 42, quantity: 1024 };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ProductsService>('ProductsService', [
      'getProducts',
    ]);
    serviceSpy.getProducts.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [TotalStockComponent],
      providers: [{ provide: ProductsService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(TotalStockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('populates quantity/products and sets isLoaded', () => {
    expect(serviceSpy.getProducts).toHaveBeenCalledTimes(1);
    expect(component.quantity).toBe(sample.quantity);
    expect(component.products).toBe(sample.products);
    expect(component.isLoaded).toBeTrue();
  });

  it('unsubscribes on destroy', () => {
    const subject = new Subject<productSummary>();
    serviceSpy.getProducts.and.returnValue(subject.asObservable());
    const f = TestBed.createComponent(TotalStockComponent);
    f.detectChanges();
    const sub = f.componentInstance.subscription;
    spyOn(sub, 'unsubscribe').and.callThrough();

    f.componentInstance.ngOnDestroy();

    expect(sub.unsubscribe).toHaveBeenCalled();
  });
});
