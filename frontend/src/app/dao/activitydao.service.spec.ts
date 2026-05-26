import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ActivityDaoService } from './activitydao.service';
import { Activity } from '../models/activity.model';

describe('ActivityDaoService', () => {
  let service: ActivityDaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ActivityDaoService],
    });
    service = TestBed.inject(ActivityDaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('create POSTs to /activity', () => {
    const activity = { eventid: 'e1' } as unknown as Activity;
    service.create(activity).subscribe();
    const req = httpMock.expectOne('http://localhost:4040/activity');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(activity);
    req.flush(activity);
  });

  it('getAll GETs /activity', () => {
    service.getAll().subscribe();
    const req = httpMock.expectOne('http://localhost:4040/activity');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('updateActivity POSTs eventname/eventdesc/timestamp to /activity/log', () => {
    service.updateActivity('LOGIN', 'user logged in').subscribe();
    const req = httpMock.expectOne('http://localhost:4040/activity/log');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.eventname).toBe('LOGIN');
    expect(req.request.body.eventdesc).toBe('user logged in');
    expect(typeof req.request.body.timestamp).toBe('string');
    req.flush({});
  });
});
