import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { UserRegistrationService } from './user-registration.service';

describe('UserRegistrationService', () => {
  let service: UserRegistrationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserRegistrationService],
    });
    service = TestBed.inject(UserRegistrationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('createUser POSTs to /generate-staff-token, trimming the email', () => {
    service.createUser('  a@x.com  ').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/user/generate-staff-token',
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'a@x.com' });
    req.flush({ message: 'sent' });
  });

  it('createUser surfaces the devFallback/token fields when present', () => {
    let received: any;
    service.createUser('a@x.com').subscribe((r) => (received = r));
    httpMock
      .expectOne('http://localhost:4040/user/generate-staff-token')
      .flush({ message: 'sent', devFallback: true, token: 'TKN' });
    expect(received).toEqual({
      message: 'sent',
      devFallback: true,
      token: 'TKN',
    });
  });

  it('resendToken POSTs to /resend-staff-token, trimming the email', () => {
    service.resendToken('  b@x.com ').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/user/resend-staff-token',
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'b@x.com' });
    req.flush({ message: 'resent' });
  });
});
