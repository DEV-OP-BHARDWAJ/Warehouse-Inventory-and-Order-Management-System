import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { StockConfirmDialogComponent } from './stockconfirmdialog.component';

describe('StockConfirmDialogComponent', () => {
  let component: StockConfirmDialogComponent;
  let fixture: ComponentFixture<StockConfirmDialogComponent>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<StockConfirmDialogComponent>>;

  const data = {
    productName: 'Milk',
    availableQuantity: 3,
    requestedQuantity: 10,
  };

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj<MatDialogRef<StockConfirmDialogComponent>>(
      'MatDialogRef',
      ['close'],
    );

    await TestBed.configureTestingModule({
      imports: [StockConfirmDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StockConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes the injected data', () => {
    expect(component.data).toEqual(data);
  });

  it('close(true) closes the dialog with true', () => {
    component.close(true);
    expect(dialogRefSpy.close).toHaveBeenCalledWith(true);
  });

  it('close(false) closes the dialog with false', () => {
    component.close(false);
    expect(dialogRefSpy.close).toHaveBeenCalledWith(false);
  });
});
