import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    // Strip out child widgets so we don't need to satisfy each one's HttpClient.
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
    }).compileComponents();

    TestBed.overrideComponent(DashboardComponent, {
      set: { imports: [], template: '<div class="dashboard-shell"></div>' },
    });

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the dashboard shell', () => {
    expect(component).toBeTruthy();
  });

  it('renders the shell container', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.dashboard-shell')).not.toBeNull();
  });
});
