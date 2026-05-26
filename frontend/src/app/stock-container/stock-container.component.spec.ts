import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { StockContainerComponent } from './stock-container.component';

describe('StockContainerComponent', () => {
  let component: StockContainerComponent;
  let fixture: ComponentFixture<StockContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockContainerComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(StockContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders a router-outlet', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('router-outlet')).not.toBeNull();
  });
});
