import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

import { NavBarComponent } from './nav-bar.component';
import { LoginService } from '../../login/login.service';

describe('NavBarComponent', () => {
  let component: NavBarComponent;
  let fixture: ComponentFixture<NavBarComponent>;
  let userSubject: BehaviorSubject<{ name: string; email: string; role: string }>;
  let routerSpy: jasmine.SpyObj<Router>;
  let loginSpy: jasmine.SpyObj<LoginService>;

  beforeEach(async () => {
    userSubject = new BehaviorSubject({
      name: 'Alice',
      email: 'a@x.com',
      role: 'staff',
    });

    loginSpy = jasmine.createSpyObj<LoginService>('LoginService', ['logOut'], {
      userData$: userSubject.asObservable() as any,
    });
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [NavBarComponent],
      providers: [
        provideRouter([]),
        { provide: LoginService, useValue: loginSpy },
        { provide: Router, useValue: routerSpy },
      ],
    })
      .overrideComponent(NavBarComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(NavBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('subscribes to userData$ and binds email/name', () => {
    expect(component.email).toBe('a@x.com');
    expect(component.name).toBe('Alice');

    userSubject.next({ name: 'Bob', email: 'b@x.com', role: 'admin' });
    expect(component.email).toBe('b@x.com');
    expect(component.name).toBe('Bob');
  });

  it('defines the expected sidebar items', () => {
    const labels = component.items.map((i) => i.feild);
    expect(labels).toContain('Dashboard');
    expect(labels).toContain('Sales');
    expect(labels).toContain('Tickets');
    expect(labels).toContain('Performance Analytics');
  });

  it('toggleSidebar flips the open flag', () => {
    expect(component.isSidebarOpen).toBeFalse();
    component.toggleSidebar();
    expect(component.isSidebarOpen).toBeTrue();
    component.toggleSidebar();
    expect(component.isSidebarOpen).toBeFalse();
  });

  describe('closeSidebarOnMobile', () => {
    it('closes when window is narrow (<768)', () => {
      const orig = window.innerWidth;
      (window as any).innerWidth = 500;
      component.isSidebarOpen = true;
      component.closeSidebarOnMobile();
      expect(component.isSidebarOpen).toBeFalse();
      (window as any).innerWidth = orig;
    });

    it('keeps open on desktop widths', () => {
      const orig = window.innerWidth;
      (window as any).innerWidth = 1200;
      component.isSidebarOpen = true;
      component.closeSidebarOnMobile();
      expect(component.isSidebarOpen).toBeTrue();
      (window as any).innerWidth = orig;
    });
  });
});
