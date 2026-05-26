import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ValidateEmail } from './validateMail.service';

describe('ValidateEmail', () => {
  let service: ValidateEmail;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ValidateEmail],
    });
    service = TestBed.inject(ValidateEmail);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('returns { emailInvalid: true } when the email already exists', () => {
    let result: null | { emailInvalid: true } | undefined;
    service.validateEmail('a@x.com').subscribe((r) => (result = r));

    const req = httpMock.expectOne(
      'http://localhost:4040/user/validate-email?email=a@x.com',
    );
    expect(req.request.method).toBe('GET');
    req.flush({ exists: true });

    expect(result).toEqual({ emailInvalid: true });
  });

  it('returns null when the email is free', () => {
    let result: null | { emailInvalid: true } | undefined;
    service.validateEmail('fresh@x.com').subscribe((r) => (result = r));

    const req = httpMock.expectOne(
      'http://localhost:4040/user/validate-email?email=fresh@x.com',
    );
    req.flush({ exists: false });

    expect(result).toBeNull();
  });
});
