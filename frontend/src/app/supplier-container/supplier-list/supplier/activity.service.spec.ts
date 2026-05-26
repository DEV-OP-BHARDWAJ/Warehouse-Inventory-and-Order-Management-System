import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { ActivityService } from './activity.service';
import { ActivityDaoService } from '../../../dao/activitydao.service';

describe('Supplier ActivityService', () => {
  let service: ActivityService;
  let daoSpy: jasmine.SpyObj<ActivityDaoService>;

  beforeEach(() => {
    daoSpy = jasmine.createSpyObj<ActivityDaoService>('ActivityDaoService', [
      'updateActivity',
    ]);
    daoSpy.updateActivity.and.returnValue(of({}));

    TestBed.configureTestingModule({
      // ActivityService uses inject(HttpClient) itself, so we need a
      // backing HttpClient even though we override the DAO it normally calls
      // through.
      imports: [HttpClientTestingModule],
      providers: [
        ActivityService,
        { provide: ActivityDaoService, useValue: daoSpy },
      ],
    });
    service = TestBed.inject(ActivityService);
  });

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('delegates updateActivity to the DAO with the same args', () => {
    service.updateActivity('LOGIN', 'user logged in').subscribe();
    expect(daoSpy.updateActivity).toHaveBeenCalledWith(
      'LOGIN',
      'user logged in',
    );
  });
});
