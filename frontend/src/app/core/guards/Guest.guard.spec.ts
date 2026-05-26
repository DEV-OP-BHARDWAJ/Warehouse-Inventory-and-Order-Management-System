import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { guestGuard } from './Guest.guard';
import { LoginService } from '../../login/login.service';

describe('guestGuard', () => {
  let routerSpy: jasmine.SpyObj<Router>;
  let loginStub: { getAccess: boolean; getRole: jasmine.Spy };

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    loginStub = {
      getAccess: false,
      getRole: jasmine.createSpy('getRole').and.returnValue(''),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: LoginService, useValue: loginStub },
      ],
    });
  });

  function run() {
    return TestBed.runInInjectionContext(() =>
      guestGuard({} as any, {} as any),
    );
  }

  it('allows guest access when not logged in', () => {
    expect(run()).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('redirects admins to /dashboard', () => {
    loginStub.getAccess = true;
    loginStub.getRole.and.returnValue('admin');
    expect(run()).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('redirects non-admins (staff) to /sales', () => {
    loginStub.getAccess = true;
    loginStub.getRole.and.returnValue('staff');
    expect(run()).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/sales']);
  });
});
