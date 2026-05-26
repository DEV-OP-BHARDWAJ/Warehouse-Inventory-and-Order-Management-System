import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { canActivate } from './auth.guards';
import { LoginService } from '../../login/login.service';

describe('canActivate (auth guard)', () => {
  let routerSpy: jasmine.SpyObj<Router>;
  let loginStub: { getAccess: boolean };

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    loginStub = { getAccess: false };

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: LoginService, useValue: loginStub },
      ],
    });
  });

  function run() {
    return TestBed.runInInjectionContext(() =>
      canActivate({} as any, {} as any),
    );
  }

  it('allows access when token present', () => {
    loginStub.getAccess = true;
    expect(run()).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('redirects to /login and blocks when no token', () => {
    loginStub.getAccess = false;
    expect(run()).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});
