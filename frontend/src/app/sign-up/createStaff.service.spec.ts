import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { CreateStaff } from './createStaff.service';

describe('CreateStaff service', () => {
  let service: CreateStaff;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CreateStaff],
    });
    service = TestBed.inject(CreateStaff);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('POSTs the staff payload to /user/Signup', () => {
    const payload = {
      name: 'A',
      email: 'a@x.com',
      password: 'pw',
      token: 'tkn',
    };

    let received: { msg: string } | undefined;
    service.createStaff(payload).subscribe((r) => (received = r));

    const req = httpMock.expectOne('http://localhost:4040/user/Signup');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ msg: 'created' });

    expect(received).toEqual({ msg: 'created' });
  });
});
