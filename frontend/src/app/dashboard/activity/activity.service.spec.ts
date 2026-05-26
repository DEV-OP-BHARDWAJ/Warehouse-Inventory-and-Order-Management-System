import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { ActivityService } from './activity.service';
import { Activity } from './activity.model';

describe('ActivityService', () => {
  let service: ActivityService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ActivityService],
    });
    service = TestBed.inject(ActivityService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('GETs recentActivity with the days query param', () => {
    const expected = {
      data: [
        {
          eventid: 'e1',
          eventname: 'STOCK_IN',
          eventdesc: 'restock',
          timestamp: '2026-05-21T09:00:00Z',
          id: '1',
        },
      ] as Activity[],
    };

    let received: { data: Activity[] } | undefined;
    service.getRecentActivity(3).subscribe((d) => (received = d));

    const req = httpMock.expectOne(
      'http://localhost:4040/dashboard/recentActivity?days=3',
    );
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(received).toEqual(expected);
  });
});
