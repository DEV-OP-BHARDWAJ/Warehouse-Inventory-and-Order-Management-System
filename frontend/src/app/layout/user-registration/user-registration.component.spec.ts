import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

import { RegisterUserComponent } from './user-registration.component';
import { UserRegistrationService } from './user-registration.service';

describe('RegisterUserComponent', () => {
  let component: RegisterUserComponent;
  let fixture: ComponentFixture<RegisterUserComponent>;
  let serviceSpy: jasmine.SpyObj<UserRegistrationService>;
  let snackBarOpen: jasmine.Spy;

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<UserRegistrationService>(
      'UserRegistrationService',
      ['createUser', 'resendToken'],
    );

    await TestBed.configureTestingModule({
      imports: [RegisterUserComponent],
      providers: [
        provideNoopAnimations(),
        { provide: UserRegistrationService, useValue: serviceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterUserComponent);
    component = fixture.componentInstance;

    // Replace the private snackBar with a spy — the component imports
    // MatSnackBarModule so the regular TestBed override doesn't catch it.
    const fakeSnackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', [
      'open',
    ]);
    (component as any).snackBar = fakeSnackBar;
    snackBarOpen = fakeSnackBar.open as jasmine.Spy;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('email getter exposes the form control', () => {
    expect(component.email).toBe(component.registerForm.controls.email);
  });

  describe('sendToken', () => {
    it('does nothing and marks form touched when email is invalid', () => {
      component.registerForm.controls.email.setValue('not-an-email');
      component.sendToken();
      expect(serviceSpy.createUser).not.toHaveBeenCalled();
      expect(component.registerForm.controls.email.touched).toBeTrue();
    });

    it('is blocked while isSending=true', () => {
      component.isSending.set(true);
      component.registerForm.controls.email.setValue('a@x.com');
      component.sendToken();
      expect(serviceSpy.createUser).not.toHaveBeenCalled();
    });

    it('is blocked while isResending=true', () => {
      component.isResending.set(true);
      component.registerForm.controls.email.setValue('a@x.com');
      component.sendToken();
      expect(serviceSpy.createUser).not.toHaveBeenCalled();
    });

    it('on success sets a success status', () => {
      serviceSpy.createUser.and.returnValue(of({ message: 'Token sent' }));
      component.registerForm.controls.email.setValue('a@x.com');
      component.sendToken();

      expect(serviceSpy.createUser).toHaveBeenCalledWith('a@x.com');
      expect(component.isSending()).toBeFalse();
      expect(component.status()).toEqual({
        type: 'success',
        message: 'Token sent',
      });
    });

    it('shows the dev-mode snackbar when devFallback=true', () => {
      serviceSpy.createUser.and.returnValue(
        of({ message: 'Token sent', devFallback: true, token: 'TKN' }),
      );
      component.registerForm.controls.email.setValue('a@x.com');
      component.sendToken();

      expect(snackBarOpen).toHaveBeenCalledWith(
        'Token (dev mode): TKN',
        'Close',
        jasmine.any(Object),
      );
    });

    it('does not show the dev-mode snackbar in normal mode', () => {
      serviceSpy.createUser.and.returnValue(of({ message: 'Token sent' }));
      component.registerForm.controls.email.setValue('a@x.com');
      component.sendToken();

      expect(snackBarOpen).not.toHaveBeenCalled();
    });

    it('on error sets an error status', () => {
      serviceSpy.createUser.and.returnValue(
        throwError(() => ({ error: { message: 'Bad email' } })),
      );
      component.registerForm.controls.email.setValue('a@x.com');
      component.sendToken();
      expect(component.status()).toEqual({
        type: 'error',
        message: 'Bad email',
      });
    });

    it('falls back to a generic error message', () => {
      serviceSpy.createUser.and.returnValue(throwError(() => ({})));
      component.registerForm.controls.email.setValue('a@x.com');
      component.sendToken();
      expect(component.status().type).toBe('error');
      expect(component.status().message).toContain('Something went wrong');
    });
  });

  describe('resendToken', () => {
    it('does nothing when the email is invalid', () => {
      component.registerForm.controls.email.setValue('not-an-email');
      component.resendToken();
      expect(serviceSpy.resendToken).not.toHaveBeenCalled();
    });

    it('on success sets a success status', () => {
      serviceSpy.resendToken.and.returnValue(of({ message: 'Resent' }));
      component.registerForm.controls.email.setValue('a@x.com');
      component.resendToken();
      expect(component.isResending()).toBeFalse();
      expect(component.status()).toEqual({
        type: 'success',
        message: 'Resent',
      });
    });

    it('shows the dev-mode snackbar when devFallback=true', () => {
      serviceSpy.resendToken.and.returnValue(
        of({ message: 'Resent', devFallback: true, token: 'RESENT-TKN' }),
      );
      component.registerForm.controls.email.setValue('a@x.com');
      component.resendToken();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Token (dev mode): RESENT-TKN',
        'Close',
        jasmine.any(Object),
      );
    });

    it('on error sets an error status', () => {
      serviceSpy.resendToken.and.returnValue(
        throwError(() => ({ error: { message: 'No prior token' } })),
      );
      component.registerForm.controls.email.setValue('a@x.com');
      component.resendToken();
      expect(component.status()).toEqual({
        type: 'error',
        message: 'No prior token',
      });
    });

    it('falls back to a generic error message', () => {
      serviceSpy.resendToken.and.returnValue(throwError(() => ({})));
      component.registerForm.controls.email.setValue('a@x.com');
      component.resendToken();
      expect(component.status().type).toBe('error');
      expect(component.status().message).toContain('Something went wrong');
    });
  });
});
