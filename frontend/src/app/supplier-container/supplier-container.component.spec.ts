import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SupplierContainerComponent } from './supplier-container.component';

describe('SupplierContainerComponent', () => {
  let component: SupplierContainerComponent;
  let fixture: ComponentFixture<SupplierContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplierContainerComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders a router-outlet for nested routes', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('router-outlet')).not.toBeNull();
  });
});
