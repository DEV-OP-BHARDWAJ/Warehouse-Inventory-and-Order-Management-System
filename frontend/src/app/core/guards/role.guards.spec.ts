import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { RoleGuard } from './role.guards';
import { LoginService } from '../../login/login.service';

describe('RoleGuard', () => {
  let routerSpy: jasmine.SpyObj<Router>;
  let loginSpy: jasmine.SpyObj<LoginService>;

  function buildRoute(roles: string[]): ActivatedRouteSnapshot {
    return { data: { roles } } as unknown as ActivatedRouteSnapshot;
  }

  function run(route: ActivatedRouteSnapshot) {
    return TestBed.runInInjectionContext(() => RoleGuard(route, {} as any));
  }

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    loginSpy = jasmine.createSpyObj<LoginService>(
      'LoginService',
      ['getRole', 'logOut'],
      { getAccess: false } as any,
    );

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: LoginService, useValue: loginSpy },
      ],
    });
  });

  it('allows access when authed and role matches', () => {
    Object.defineProperty(loginSpy, 'getAccess', { value: true });
    loginSpy.getRole.and.returnValue('admin');

    expect(run(buildRoute(['admin']))).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('redirects staff trying to access an admin-only route to /sales', () => {
    Object.defineProperty(loginSpy, 'getAccess', { value: true });
    loginSpy.getRole.and.returnValue('staff');

    expect(run(buildRoute(['admin']))).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/sales']);
    expect(loginSpy.logOut).not.toHaveBeenCalled();
  });

  it('logs out and redirects to /login for unknown role / unauthed', () => {
    Object.defineProperty(loginSpy, 'getAccess', { value: false });
    loginSpy.getRole.and.returnValue('mystery');

    expect(run(buildRoute(['admin']))).toBeFalse();
    expect(loginSpy.logOut).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});
