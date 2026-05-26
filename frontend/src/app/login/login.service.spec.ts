import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { LoginService } from './login.service';
import { UserData } from './user.model';

describe('LoginService', () => {
  let service: LoginService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LoginService],
    });
    service = TestBed.inject(LoginService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('is created and starts with an empty user', () => {
    expect(service).toBeTruthy();
    expect(service.userData.value).toEqual({ name: '', email: '', role: '' });
  });

  describe('login', () => {
    it('POSTs lowercased email + password, stores token+userData, emits user', () => {
      const user: UserData = {
        name: 'Alice',
        email: 'alice@x.com',
        role: 'staff',
      };
      let received: UserData | undefined;

      service
        .login({ email: 'ALICE@X.COM', password: 'pw' })
        .subscribe((u) => (received = u));

      const req = httpMock.expectOne('http://localhost:4040/auth/login');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        email: 'alice@x.com',
        password: 'pw',
      });
      req.flush({ token: 'tkn', user });

      expect(received).toEqual(user);
      expect(localStorage.getItem('token')).toBe('tkn');
      expect(JSON.parse(localStorage.getItem('userData')!)).toEqual(user);
      expect(service.userData.value).toEqual(user);
    });
  });

  it('getToken returns the localStorage token', () => {
    localStorage.setItem('token', 'abc');
    expect(service.getToken()).toBe('abc');
  });

  it('isLoggedIn / getAccess reflect token presence', () => {
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.getAccess).toBeFalse();
    localStorage.setItem('token', 'abc');
    expect(service.isLoggedIn()).toBeTrue();
    expect(service.getAccess).toBeTrue();
  });

  it('getRole returns the current user role', () => {
    expect(service.getRole()).toBe('');
    service.userData.next({ name: 'A', email: 'a@x', role: 'admin' });
    expect(service.getRole()).toBe('admin');
  });

  it('logOut clears storage and resets the subject', () => {
    localStorage.setItem('token', 'tkn');
    localStorage.setItem(
      'userData',
      JSON.stringify({ name: 'A', email: 'a@x', role: 'admin' }),
    );
    service.userData.next({ name: 'A', email: 'a@x', role: 'admin' });

    service.logOut();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('userData')).toBeNull();
    expect(service.userData.value).toEqual({ name: '', email: '', role: '' });
  });

  describe('session restore on construction', () => {
    it('restores user from localStorage when both token and userData exist', () => {
      localStorage.setItem('token', 'tkn');
      localStorage.setItem(
        'userData',
        JSON.stringify({ name: 'A', email: 'a@x', role: 'admin' }),
      );
      const restored = TestBed.runInInjectionContext(() => new LoginService());
      expect(restored.userData.value.role).toBe('admin');
    });

    it('clears storage when userData is corrupted', () => {
      localStorage.setItem('token', 'tkn');
      localStorage.setItem('userData', 'not-json');
      const fresh = TestBed.runInInjectionContext(() => new LoginService());
      expect(fresh.userData.value).toEqual({ name: '', email: '', role: '' });
      expect(localStorage.getItem('token')).toBeNull();
    });
  });
});
