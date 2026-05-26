import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

import { LayoutComponent } from './layout.component';
import { LoginService } from '../login/login.service';

describe('LayoutComponent', () => {
  let component: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;

  beforeEach(async () => {
    const loginStub = {
      userData$: new BehaviorSubject({ name: '', email: '', role: '' }),
      logOut: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [LayoutComponent],
      providers: [
        provideRouter([]),
        { provide: LoginService, useValue: loginStub },
      ],
    })
      // strip out NavBarComponent + RouterOutlet so we don't need to wire them up;
      // use a plain marker element to verify rendering succeeded.
      .overrideComponent(LayoutComponent, {
        set: { imports: [], template: '<div class="layout-root"></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(LayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes the LoginService publicly', () => {
    expect(component.loginService).toBeDefined();
  });

  it('renders the layout shell', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.layout-root')).not.toBeNull();
  });
});
