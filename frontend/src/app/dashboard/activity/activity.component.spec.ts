import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { ActivityComponent } from './activity.component';
import { ActivityService } from './activity.service';
import { Activity } from './activity.model';

describe('ActivityComponent', () => {
  let component: ActivityComponent;
  let fixture: ComponentFixture<ActivityComponent>;
  let serviceSpy: jasmine.SpyObj<ActivityService>;

  const sampleActivities: { data: Activity[] } = {
    data: [
      {
        eventid: 'e1',
        eventname: 'PRODUCT_ADDED',
        eventdesc: 'A new product was added',
        timestamp: '2026-05-20T10:00:00Z',
        id: '1',
      },
    ],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ActivityService>('ActivityService', [
      'getRecentActivity',
    ]);
    serviceSpy.getRecentActivity.and.returnValue(of(sampleActivities));

    await TestBed.configureTestingModule({
      imports: [ActivityComponent],
      providers: [{ provide: ActivityService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(ActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('defaults selectedDays to 1', () => {
    expect(component.selectedDays).toBe(1);
  });

  it('loads recent activity on init and sets isLoaded', () => {
    expect(serviceSpy.getRecentActivity).toHaveBeenCalledWith(1);
    expect(component.activityData).toEqual(sampleActivities);
    expect(component.isLoaded).toBeTrue();
  });

  it('re-fetches with new selectedDays on filter change', () => {
    const newPayload = { data: [] as Activity[] };
    serviceSpy.getRecentActivity.and.returnValue(of(newPayload));

    component.selectedDays = 7;
    component.onFilterChange();

    expect(serviceSpy.getRecentActivity).toHaveBeenCalledWith(7);
    expect(component.activityData).toEqual(newPayload);
    expect(component.isLoaded).toBeTrue();
  });

  it('sets isLoaded=false when filter change errors', () => {
    serviceSpy.getRecentActivity.and.returnValue(
      throwError(() => new Error('boom')),
    );

    component.onFilterChange();

    expect(component.isLoaded).toBeFalse();
  });

  it('unsubscribes on destroy', () => {
    const subject = new Subject<{ data: Activity[] }>();
    serviceSpy.getRecentActivity.and.returnValue(subject.asObservable());
    component.onFilterChange();

    const sub = component.subscription;
    spyOn(sub, 'unsubscribe').and.callThrough();

    component.ngOnDestroy();

    expect(sub.unsubscribe).toHaveBeenCalled();
  });
});
