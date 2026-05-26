import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZoneComponent } from './zone.component';
import { ZoneWithCounts } from '../zone.model';

describe('ZoneComponent (stock)', () => {
  let component: ZoneComponent;
  let fixture: ComponentFixture<ZoneComponent>;

  const zone: ZoneWithCounts = {
    id: 'z1',
    name: 'Cold',
    maxcapacity: 100,
    currentcapacity: 30,
    availablecapacity: 70,
    categoryCount: 3,
    productCount: 10,
    status: 'Active',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ZoneComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZoneComponent);
    fixture.componentRef.setInput('zoneData', zone);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits the zone id on click', () => {
    const spy = jasmine.createSpy('zoneId');
    component.zoneId.subscribe(spy);
    component.onZoneClick();
    expect(spy).toHaveBeenCalledWith('z1');
  });
});
