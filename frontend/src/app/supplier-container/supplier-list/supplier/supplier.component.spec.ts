import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { NgForm } from '@angular/forms';

import { SupplierComponent } from './supplier.component';
import { SupplierService } from './supplier.service';
import { ActivityDaoService } from '../../../dao/activitydao.service';
import { SupplierWithProducts } from './supplier.model';

function mkSupplier(): SupplierWithProducts {
  return {
    id: 's1',
    name: 'Acme',
    contact: '9876543210',
    address: '1 Main St',
    performance: 'Good',
    email: 'acme@x.com',
    zoneid: 'z1',
    categoryid: 'c1',
    active: true,
    rating: 3.6,
    productids: ['p1'],
    products: [],
  } as unknown as SupplierWithProducts;
}

describe('SupplierComponent', () => {
  let component: SupplierComponent;
  let fixture: ComponentFixture<SupplierComponent>;
  let supplierSpy: jasmine.SpyObj<SupplierService>;
  let activitySpy: jasmine.SpyObj<ActivityDaoService>;

  beforeEach(async () => {
    supplierSpy = jasmine.createSpyObj<SupplierService>('SupplierService', [
      'updateSupplierDetails',
      'DeleteSupplierById',
      'removeSupplierFromProducts',
    ]);
    supplierSpy.updateSupplierDetails.and.returnValue(of({}));
    supplierSpy.DeleteSupplierById.and.returnValue(of({}));
    supplierSpy.removeSupplierFromProducts.and.returnValue(of({}));

    activitySpy = jasmine.createSpyObj<ActivityDaoService>(
      'ActivityDaoService',
      ['updateActivity'],
    );
    activitySpy.updateActivity.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [SupplierComponent],
      providers: [
        { provide: SupplierService, useValue: supplierSpy },
        { provide: ActivityDaoService, useValue: activitySpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierComponent);
    fixture.componentRef.setInput('supplierdata', mkSupplier());
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('mirrors the supplier signal input into editable fields on first detect', () => {
    expect(component.suppliername).toBe('Acme');
    expect(component.supplieremail).toBe('acme@x.com');
    expect(component.suppliercontact).toBe('9876543210');
    expect(component.supplieraddress).toBe('1 Main St');
    expect(component.supplierstatus).toBeTrue();
    expect(component.supplierperformance).toBe('Good');
    expect(component.supplierrating).toBe(3.6);
    expect(component.editRating).toBe(4); // Math.round(3.6)
  });

  it('getPerformance maps ratings to descriptive labels', () => {
    expect(component.getPerformance(1)).toBe('Poor');
    expect(component.getPerformance(2)).toBe('Average');
    expect(component.getPerformance(3)).toBe('Good');
    expect(component.getPerformance(4)).toBe('Very Good');
    expect(component.getPerformance(5)).toBe('Excellent');
    expect(component.getPerformance(0)).toBe('N/A');
    expect(component.getPerformance(2.7)).toBe('Good'); // rounds to 3
  });

  it('round wraps Math.round', () => {
    expect(component.round(3.4)).toBe(3);
    expect(component.round(3.5)).toBe(4);
  });

  it('btnTrigger flips edit and snaps editRating to the current rating', () => {
    component.supplierrating = 4.7;
    component.btnTrigger();
    expect(component.edit).toBeTrue();
    expect(component.editRating).toBe(5);

    component.btnTrigger();
    expect(component.edit).toBeFalse();
  });

  it('updateSupplierDetails calls the service when the form is dirty', () => {
    const form = {
      dirty: true,
      value: {
        suppliercontact: '8888888888',
        supplieraddress: 'New Addr',
        active: false,
      },
    } as unknown as NgForm;

    component.editRating = 5;
    component.updateSupplierDetails(form);

    expect(supplierSpy.updateSupplierDetails).toHaveBeenCalledTimes(1);
    const [id, payload] = supplierSpy.updateSupplierDetails.calls.mostRecent()
      .args;
    expect(id).toBe('s1');
    expect(payload.contact).toBe('8888888888');
    expect(payload.address).toBe('New Addr');
    expect(payload.active).toBeFalse();
    expect(payload.rating).toBe(5);
    expect(payload.performance).toBe('Excellent');

    expect(activitySpy.updateActivity).toHaveBeenCalledWith(
      'Supplier Details Updated',
      jasmine.stringMatching(/Acme/),
    );
  });

  it('updateSupplierDetails does not call the API when the form is pristine but still exits edit mode', () => {
    const form = { dirty: false, value: {} } as unknown as NgForm;

    // Simulate the realistic state: user clicked edit, so edit=true,
    // then hit save without making any changes.
    component.edit = true;
    component.updateSupplierDetails(form);

    expect(supplierSpy.updateSupplierDetails).not.toHaveBeenCalled();
    // btnTrigger() at the end of updateSupplierDetails toggles edit off
    expect(component.edit).toBeFalse();
  });
});
