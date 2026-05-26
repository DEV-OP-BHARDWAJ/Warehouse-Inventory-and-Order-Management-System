import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Router } from '@angular/router';

import { authInterceptor } from './auth.interceptors';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    localStorage.clear();
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: routerSpy },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('attaches Bearer token when present on non-auth endpoints', () => {
    localStorage.setItem('token', 'abc');

    http.get('http://localhost:4040/dashboard/data').subscribe();

    const req = httpMock.expectOne('http://localhost:4040/dashboard/data');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush({});
  });

  it('does NOT attach token for /login', () => {
    localStorage.setItem('token', 'abc');

    http.post('http://localhost:4040/auth/login', {}).subscribe();

    const req = httpMock.expectOne('http://localhost:4040/auth/login');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('does NOT attach token for /Signup', () => {
    localStorage.setItem('token', 'abc');

    http.post('http://localhost:4040/user/Signup', {}).subscribe();

    const req = httpMock.expectOne('http://localhost:4040/user/Signup');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('does not add any auth header when no token is stored', () => {
    http.get('http://localhost:4040/dashboard/data').subscribe();
    const req = httpMock.expectOne('http://localhost:4040/dashboard/data');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('on 401 from a protected endpoint clears storage and redirects to /login', () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('userData', '{}');

    http.get('http://localhost:4040/protected').subscribe({
      next: () => fail('should error'),
      error: () => {},
    });

    const req = httpMock.expectOne('http://localhost:4040/protected');
    req.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('userData')).toBeNull();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login'], {
      replaceUrl: true,
    });
  });

  it('on 401 from the login endpoint does NOT logout/redirect', () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('userData', '{}');

    http.post('http://localhost:4040/auth/login', {}).subscribe({
      next: () => fail('should error'),
      error: () => {},
    });

    const req = httpMock.expectOne('http://localhost:4040/auth/login');
    req.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBe('abc');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('lets non-401 errors propagate without side-effects', () => {
    localStorage.setItem('token', 'abc');
    let caught: any;
    http.get('http://localhost:4040/protected').subscribe({
      next: () => fail('should error'),
      error: (e) => (caught = e),
    });

    const req = httpMock.expectOne('http://localhost:4040/protected');
    req.flush({}, { status: 500, statusText: 'Server Error' });

    expect(caught.status).toBe(500);
    expect(localStorage.getItem('token')).toBe('abc');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });
});
