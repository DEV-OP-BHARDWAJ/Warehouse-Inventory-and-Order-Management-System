import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ForgotPasswordService } from './forgot-password.service';

describe('ForgotPasswordService', () => {
  let service: ForgotPasswordService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ForgotPasswordService],
    });
    service = TestBed.inject(ForgotPasswordService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('checkEmailExists GETs the validate-email endpoint', () => {
    service.checkEmailExists('a@x.com').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/user/validate-email?email=a@x.com',
    );
    expect(req.request.method).toBe('GET');
    req.flush({ exists: true });
  });

  it('sendOtp POSTs the email and remembers it for verifyOtp', () => {
    service.sendOtp('a@x.com').subscribe();
    const req = httpMock.expectOne(
      'http://localhost:4040/forgotPassword/sendOtp',
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'a@x.com' });
    req.flush({ sent: 'ok' });

    // verifyOtp reuses the stored email
    service.verifyOtp('123456').subscribe();
    const v = httpMock.expectOne(
      'http://localhost:4040/forgotPassword/verifyOtp',
    );
    expect(v.request.method).toBe('POST');
    expect(v.request.body).toEqual({ email: 'a@x.com', otp: '123456' });
    v.flush({ validated: true });
  });

  it('sendOtp returns devFallback fields when backend includes them', () => {
    let received: any;
    service.sendOtp('a@x.com').subscribe((r) => (received = r));
    const req = httpMock.expectOne(
      'http://localhost:4040/forgotPassword/sendOtp',
    );
    req.flush({ sent: 'ok', devFallback: true, otp: '123456' });
    expect(received).toEqual({
      sent: 'ok',
      devFallback: true,
      otp: '123456',
    });
  });

  it('verifyOtp stores resetToken when validated=true; changePassword PATCHes with it', () => {
    service.sendOtp('a@x.com').subscribe();
    httpMock
      .expectOne('http://localhost:4040/forgotPassword/sendOtp')
      .flush({ sent: 'ok' });

    service.verifyOtp('000000').subscribe();
    httpMock
      .expectOne('http://localhost:4040/forgotPassword/verifyOtp')
      .flush({ validated: true, resetToken: 'reset-tkn' });

    service.changePassword('NewPw!1').subscribe();
    const change = httpMock.expectOne(
      'http://localhost:4040/forgotPassword/changePassword',
    );
    expect(change.request.method).toBe('PATCH');
    expect(change.request.body).toEqual({
      resetToken: 'reset-tkn',
      password: 'NewPw!1',
    });
    change.flush({ msg: 'ok' });
  });

  it('verifyOtp does not stash resetToken when validated=false', () => {
    service.sendOtp('a@x.com').subscribe();
    httpMock
      .expectOne('http://localhost:4040/forgotPassword/sendOtp')
      .flush({ sent: 'ok' });

    service.verifyOtp('999999').subscribe();
    httpMock
      .expectOne('http://localhost:4040/forgotPassword/verifyOtp')
      .flush({ validated: false });

    service.changePassword('NewPw!1').subscribe();
    const change = httpMock.expectOne(
      'http://localhost:4040/forgotPassword/changePassword',
    );
    expect(change.request.body).toEqual({
      resetToken: null,
      password: 'NewPw!1',
    });
    change.flush({ msg: 'ok' });
  });

  it('reset clears stored state', () => {
    service.sendOtp('a@x.com').subscribe();
    httpMock
      .expectOne('http://localhost:4040/forgotPassword/sendOtp')
      .flush({ sent: 'ok' });

    service.reset();

    service.verifyOtp('000000').subscribe();
    const v = httpMock.expectOne(
      'http://localhost:4040/forgotPassword/verifyOtp',
    );
    expect(v.request.body).toEqual({ email: null, otp: '000000' });
    v.flush({ validated: false });
  });
});
