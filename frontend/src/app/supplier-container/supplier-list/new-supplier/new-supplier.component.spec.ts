import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { NgForm } from '@angular/forms';

import { NewsupplierComponent } from './new-supplier.component';
import { SupplierService } from '../supplier/supplier.service';
import { ActivityDaoService } from '../../../dao/activitydao.service';
import {
  Supplier,
  SupplierWithProducts,
} from '../supplier/supplier.model';

function mkSupplier(id: string, contact: string, email: string): Supplier {
  return {
    id,
    name: 'S-' + id,
    contact,
    address: 'a',
    performance: 'Good',
    email,
    zoneid: 'z1',
    categoryid: 'c1',
    active: true,
    rating: 3,
    productids: [],
  } as unknown as Supplier;
}

describe('NewsupplierComponent', () => {
  let component: NewsupplierComponent;
  let fixture: ComponentFixture<NewsupplierComponent>;
  let supplierSpy: jasmine.SpyObj<SupplierService>;
  let activitySpy: jasmine.SpyObj<ActivityDaoService>;

  beforeEach(async () => {
    supplierSpy = jasmine.createSpyObj<SupplierService>('SupplierService', [
      'getSuppliers',
      'addSupplier',
    ]);
    supplierSpy.addSupplier.and.returnValue(of(mkSupplier('s9', '9', 'n@x')));

    activitySpy = jasmine.createSpyObj<ActivityDaoService>(
      'ActivityDaoService',
      ['updateActivity'],
    );
    activitySpy.updateActivity.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [NewsupplierComponent],
      providers: [
        { provide: SupplierService, useValue: supplierSpy },
        { provide: ActivityDaoService, useValue: activitySpy },
        { provide: Router, useValue: { navigate: jasmine.createSpy() } },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ zoneid: 'z1', categoryid: 'c1' }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsupplierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reads zoneid/categoryid from the route on init', () => {
    expect(component.zoneId).toBe('z1');
    expect(component.categoryId).toBe('c1');
    expect(supplierSpy.getSuppliers).toHaveBeenCalled();
  });

  it('navigateToBack emits close', () => {
    const spy = jasmine.createSpy('close');
    component.close.subscribe(spy);
    component.navigateToBack();
    expect(spy).toHaveBeenCalled();
  });

  describe('validation helpers', () => {
    it('isDigitsOnly accepts digits, rejects letters/symbols', () => {
      expect(component.isDigitsOnly('9876543210')).toBeTrue();
      expect(component.isDigitsOnly('98765a3210')).toBeFalse();
      expect(component.isDigitsOnly('')).toBeFalse();
    });

    it('startsWithValid passes for 6-9, fails otherwise', () => {
      ['6', '7', '8', '9'].forEach((c) =>
        expect(component.startsWithValid(c + '00000')).toBeTrue(),
      );
      ['0', '1', '5'].forEach((c) =>
        expect(component.startsWithValid(c + '00000')).toBeFalse(),
      );
    });
  });

  describe('uniqueness checks', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('supplierlist', [
        mkSupplier('s1', '9876543210', 'a@x.com'),
        mkSupplier('s2', '7777777777', 'b@x.com'),
      ] as SupplierWithProducts[]);
    });

    it('checkContact flags duplicate, clears on unique', () => {
      component.checkContact('9876543210');
      expect(component.contactexists).toBeTrue();

      component.checkContact('6000000000');
      expect(component.contactexists).toBeFalse();
    });

    it('checkEmail flags duplicate, clears on unique', () => {
      component.checkEmail('b@x.com');
      expect(component.emailexists).toBeTrue();

      component.checkEmail('fresh@x.com');
      expect(component.emailexists).toBeFalse();
    });
  });

  describe('addSupplier', () => {
    function buildForm(active: string): NgForm {
      return {
        valid: true,
        invalid: false,
        controls: {
          name: { value: 'New' },
          email: { value: 'n@x' },
          contact: { value: '9000000000' },
          address: { value: '1 Main' },
          active: { value: active },
        } as any,
      } as unknown as NgForm;
    }

    it('skips submit if contact already exists', () => {
      component.contactexists = true;
      component.addSupplier(buildForm('active'));
      expect(supplierSpy.addSupplier).not.toHaveBeenCalled();
    });

    it('POSTs the supplier with active=true and emits add+close', () => {
      const addSpy = jasmine.createSpy('add');
      const closeSpy = jasmine.createSpy('close');
      component.add.subscribe(addSpy);
      component.close.subscribe(closeSpy);

      component.addSupplier(buildForm('active'));

      expect(supplierSpy.addSupplier).toHaveBeenCalledTimes(1);
      const sent = supplierSpy.addSupplier.calls.mostRecent().args[0];
      expect(sent.name).toBe('New');
      expect(sent.email).toBe('n@x');
      expect(sent.contact).toBe('9000000000');
      expect(sent.address).toBe('1 Main');
      expect(sent.active).toBeTrue();
      expect(sent.zoneid).toBe('z1');
      expect(sent.categoryid).toBe('c1');
      expect(sent.rating).toBe(3);
      expect(sent.performance).toBe('Good');

      expect(addSpy).toHaveBeenCalled();
      expect(closeSpy).toHaveBeenCalled();
      expect(activitySpy.updateActivity).toHaveBeenCalledWith(
        'Supplier Added',
        jasmine.stringMatching(/New/),
      );
    });

    it('treats non-"active" string as inactive', () => {
      component.addSupplier(buildForm('inactive'));
      const sent = supplierSpy.addSupplier.calls.mostRecent().args[0];
      expect(sent.active).toBeFalse();
    });
  });
});
