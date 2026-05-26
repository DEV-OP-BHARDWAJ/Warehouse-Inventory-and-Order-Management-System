import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { PendingTicketsComponent } from './pending-tickets.component';
import { TicketsService, ticketSummary } from './tickets.service';

describe('PendingTicketsComponent', () => {
  let component: PendingTicketsComponent;
  let fixture: ComponentFixture<PendingTicketsComponent>;
  let serviceSpy: jasmine.SpyObj<TicketsService>;

  const sample: ticketSummary = {
    count: 1,
    tickets: [
      {
        id: 't1',
        name: 'Alice',
        productid: 'p1',
        productName: 'Widget',
        requestedQuantity: 10,
        createdAt: '2026-05-21T08:00:00Z',
        status: 'PENDING',
      },
    ],
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<TicketsService>('TicketsService', [
      'getPendingTickets',
    ]);
    serviceSpy.getPendingTickets.and.returnValue(of(sample));

    await TestBed.configureTestingModule({
      imports: [PendingTicketsComponent],
      providers: [{ provide: TicketsService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(PendingTicketsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads pending tickets on init', () => {
    expect(serviceSpy.getPendingTickets).toHaveBeenCalledTimes(1);
    expect(component.ticketsData).toEqual(sample);
    expect(component.isLoaded).toBeTrue();
  });

  it('sets isLoaded=false on error', async () => {
    serviceSpy.getPendingTickets.and.returnValue(
      throwError(() => new Error('fail')),
    );
    const f = TestBed.createComponent(PendingTicketsComponent);
    f.detectChanges();
    expect(f.componentInstance.isLoaded).toBeFalse();
  });

  it('unsubscribes on destroy', () => {
    const subject = new Subject<ticketSummary>();
    serviceSpy.getPendingTickets.and.returnValue(subject.asObservable());
    const f = TestBed.createComponent(PendingTicketsComponent);
    f.detectChanges();
    const sub = f.componentInstance.subscription;
    spyOn(sub, 'unsubscribe').and.callThrough();

    f.componentInstance.ngOnDestroy();

    expect(sub.unsubscribe).toHaveBeenCalled();
  });
});
