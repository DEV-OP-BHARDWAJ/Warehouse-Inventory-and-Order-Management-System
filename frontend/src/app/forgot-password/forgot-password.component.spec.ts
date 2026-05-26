import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Router, provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { FormBuilder, FormGroup } from '@angular/forms';

import { ForgotPasswordComponent } from './forgot-password.component';
import { ForgotPasswordService } from './forgot-password.service';

const RESEND_COOLDOWN_SECONDS = 30;
const OTP_EXPIRY_MS = 5 * 60 * 1000;

describe('ForgotPasswordComponent', () => {
  let component: ForgotPasswordComponent;
  let fixture: ComponentFixture<ForgotPasswordComponent>;
  let serviceSpy: jasmine.SpyObj<ForgotPasswordService>;
  let snackBarOpen: jasmine.Spy;
  let routerNavigate: jasmine.Spy;

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ForgotPasswordService>(
      'ForgotPasswordService',
      ['checkEmailExists', 'sendOtp', 'verifyOtp', 'changePassword', 'reset'],
    );

    await TestBed.configureTestingModule({
      imports: [ForgotPasswordComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ForgotPasswordService, useValue: serviceSpy },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    routerNavigate = spyOn(router, 'navigate');

    fixture = TestBed.createComponent(ForgotPasswordComponent);
    component = fixture.componentInstance;

    // Replace the private snackBar field with a spy — sidesteps the
    // injector-hierarchy weirdness from MatSnackBarModule being imported.
    const fakeSnackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', [
      'open',
    ]);
    (component as any).snackBar = fakeSnackBar;
    snackBarOpen = fakeSnackBar.open as jasmine.Spy;

    fixture.detectChanges();
  });

  it('should create with step 1', () => {
    expect(component).toBeTruthy();
    expect(component.currentStep).toBe(1);
  });

  describe('passwordMatchValidator', () => {
    it('returns mismatch when passwords differ', () => {
      const fb = new FormBuilder();
      const form: FormGroup = fb.group({
        newPassword: ['a'],
        confirmPassword: ['b'],
      });
      expect(component.passwordMatchValidator(form)).toEqual({
        passwordMismatch: true,
      });
    });

    it('returns null when passwords match', () => {
      const fb = new FormBuilder();
      const form: FormGroup = fb.group({
        newPassword: ['a'],
        confirmPassword: ['a'],
      });
      expect(component.passwordMatchValidator(form)).toBeNull();
    });

    it('returns null when one of the controls is missing', () => {
      const fb = new FormBuilder();
      const form: FormGroup = fb.group({ newPassword: ['a'] });
      expect(component.passwordMatchValidator(form)).toBeNull();
    });
  });

  describe('emailForm validation', () => {
    it('rejects malformed emails', () => {
      component.emailForm.setValue({ email: 'not-an-email' });
      expect(component.emailForm.invalid).toBeTrue();
    });

    it('accepts a valid email', () => {
      component.emailForm.setValue({ email: 'a@b.com' });
      expect(component.emailForm.valid).toBeTrue();
    });
  });

  describe('otpForm validation', () => {
    it('rejects non-digit OTPs', () => {
      component.otpForm.setValue({ otp: 'abcdef' });
      expect(component.otpForm.invalid).toBeTrue();
    });

    it('rejects OTPs shorter than 6 digits', () => {
      component.otpForm.setValue({ otp: '123' });
      expect(component.otpForm.invalid).toBeTrue();
    });

    it('accepts exactly 6 digits', () => {
      component.otpForm.setValue({ otp: '123456' });
      expect(component.otpForm.valid).toBeTrue();
    });
  });

  describe('passwordForm validation', () => {
    it('rejects weak passwords', () => {
      component.passwordForm.setValue({
        newPassword: 'weak',
        confirmPassword: 'weak',
      });
      expect(component.passwordForm.invalid).toBeTrue();
    });

    it('rejects strong but mismatched passwords', () => {
      component.passwordForm.setValue({
        newPassword: 'Aa1@aaaa',
        confirmPassword: 'Aa1@bbbb',
      });
      expect(component.passwordForm.errors).toEqual({
        passwordMismatch: true,
      });
    });

    it('accepts strong and matched passwords', () => {
      component.passwordForm.setValue({
        newPassword: 'Aa1@aaaa',
        confirmPassword: 'Aa1@aaaa',
      });
      expect(component.passwordForm.valid).toBeTrue();
    });
  });

  describe('verifyEmail', () => {
    it('does nothing when the email form is invalid', () => {
      component.emailForm.setValue({ email: '' });
      component.verifyEmail();
      expect(serviceSpy.checkEmailExists).not.toHaveBeenCalled();
    });

    it('sets emailVerified=true when account exists', () => {
      serviceSpy.checkEmailExists.and.returnValue(of({ exists: true }));
      component.emailForm.setValue({ email: 'A@X.COM' });
      component.verifyEmail();
      expect(serviceSpy.checkEmailExists).toHaveBeenCalledWith('a@x.com');
      expect(component.emailVerified).toBeTrue();
      expect(component.isCheckingEmail).toBeFalse();
    });

    it('sets emailError when no account exists', () => {
      serviceSpy.checkEmailExists.and.returnValue(of({ exists: false }));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.verifyEmail();
      expect(component.emailVerified).toBeFalse();
      expect(component.emailError).toContain('No account');
    });

    it('handles request error', () => {
      serviceSpy.checkEmailExists.and.returnValue(
        throwError(() => new Error('fail')),
      );
      component.emailForm.setValue({ email: 'a@x.com' });
      component.verifyEmail();
      expect(component.isCheckingEmail).toBeFalse();
      expect(component.emailError).toContain('went wrong');
    });

    it('clears previous emailError on retry', () => {
      component.emailError = 'old error';
      serviceSpy.checkEmailExists.and.returnValue(of({ exists: true }));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.verifyEmail();
      expect(component.emailError).toBe('');
    });
  });

  describe('sendOtp', () => {
    it('advances to step 2 and arms both the resend cooldown and expiry timer', () => {
      jasmine.clock().install();
      serviceSpy.sendOtp.and.returnValue(of({ sent: 'ok' }));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();

      expect(serviceSpy.sendOtp).toHaveBeenCalledWith('a@x.com');
      expect(component.currentStep).toBe(2);
      expect(component.otpSent).toBeTrue();
      expect(component.resendCooldown).toBe(RESEND_COOLDOWN_SECONDS);
      expect(component.canResendOtp).toBeFalse();
      expect(component.otpExpired).toBeFalse();

      jasmine.clock().tick(1000);
      expect(component.resendCooldown).toBe(RESEND_COOLDOWN_SECONDS - 1);

      // Drain the cooldown — canResendOtp flips, expiry still pending
      jasmine.clock().tick((RESEND_COOLDOWN_SECONDS - 1) * 1000);
      expect(component.resendCooldown).toBe(0);
      expect(component.canResendOtp).toBeTrue();
      expect(component.otpExpired).toBeFalse();

      // Fast-forward to the 5-minute mark — OTP expires
      jasmine.clock().tick(OTP_EXPIRY_MS - RESEND_COOLDOWN_SECONDS * 1000);
      expect(component.otpExpired).toBeTrue();

      jasmine.clock().uninstall();
    });

    it('shows the normal snackbar when devFallback is absent', () => {
      serviceSpy.sendOtp.and.returnValue(of({ sent: 'ok' }));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'OTP sent to your email.',
        'Close',
        jasmine.any(Object),
      );
    });

    it('shows a sticky "OTP (dev mode):" snackbar when devFallback=true', () => {
      serviceSpy.sendOtp.and.returnValue(
        of({ sent: 'ok', devFallback: true, otp: '123456' }),
      );
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'OTP (dev mode): 123456',
        'Close',
        jasmine.any(Object),
      );
    });

    it('falls back to generic error message when err has no msg', () => {
      serviceSpy.sendOtp.and.returnValue(throwError(() => ({})));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Failed to send OTP. Try again.',
        'Close',
        jasmine.any(Object),
      );
    });

    it('on error snackbars the error message and does not advance', () => {
      serviceSpy.sendOtp.and.returnValue(
        throwError(() => ({ error: { msg: 'rate-limited' } })),
      );
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();
      expect(component.currentStep).toBe(1);
      expect(component.isSendingOtp).toBeFalse();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'rate-limited',
        'Close',
        jasmine.any(Object),
      );
    });
  });

  describe('resendOtp', () => {
    it('does nothing when canResendOtp is false', () => {
      component.canResendOtp = false;
      serviceSpy.sendOtp.calls.reset();
      component.resendOtp();
      expect(serviceSpy.sendOtp).not.toHaveBeenCalled();
    });

    it('does nothing when already resending', () => {
      component.canResendOtp = true;
      component.isResending = true;
      serviceSpy.sendOtp.calls.reset();
      component.resendOtp();
      expect(serviceSpy.sendOtp).not.toHaveBeenCalled();
    });

    it('clears the OTP form, re-arms cooldown and snackbars on success', () => {
      jasmine.clock().install();
      component.canResendOtp = true;
      component.isResending = false;
      component.otpForm.setValue({ otp: '123456' });
      component.emailForm.setValue({ email: 'a@x.com' });

      serviceSpy.sendOtp.and.returnValue(of({ sent: 'ok' }));
      component.resendOtp();

      expect(component.otpForm.value.otp).toBeNull();
      expect(serviceSpy.sendOtp).toHaveBeenCalledWith('a@x.com');
      expect(component.resendCooldown).toBe(RESEND_COOLDOWN_SECONDS);
      expect(component.isResending).toBeFalse();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'A new OTP has been sent to your email.',
        'Close',
        jasmine.any(Object),
      );
      jasmine.clock().uninstall();
    });

    it('on error snackbars the message and clears isResending', () => {
      component.canResendOtp = true;
      component.emailForm.setValue({ email: 'a@x.com' });

      serviceSpy.sendOtp.and.returnValue(
        throwError(() => ({ error: { msg: 'too many requests' } })),
      );
      component.resendOtp();

      expect(component.isResending).toBeFalse();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'too many requests',
        'Close',
        jasmine.any(Object),
      );
    });

    it('falls back to generic error message when err has no msg', () => {
      component.canResendOtp = true;
      component.emailForm.setValue({ email: 'a@x.com' });
      serviceSpy.sendOtp.and.returnValue(throwError(() => ({})));
      component.resendOtp();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Failed to resend OTP. Try again.',
        'Close',
        jasmine.any(Object),
      );
    });

    it('shows the dev-mode snackbar when the resent OTP comes with devFallback', () => {
      component.canResendOtp = true;
      component.emailForm.setValue({ email: 'a@x.com' });
      serviceSpy.sendOtp.and.returnValue(
        of({ sent: 'ok', devFallback: true, otp: '999999' }),
      );
      component.resendOtp();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'OTP (dev mode): 999999',
        'Close',
        jasmine.any(Object),
      );
    });
  });

  describe('verifyOtp', () => {
    beforeEach(() => {
      component.currentStep = 2;
      component.otpForm.setValue({ otp: '123456' });
    });

    it('does nothing when the OTP form is invalid', () => {
      component.otpForm.setValue({ otp: 'abc' });
      component.verifyOtp();
      expect(serviceSpy.verifyOtp).not.toHaveBeenCalled();
    });

    it('moves to step 3, snackbars success, and clears timers when validated=true', () => {
      jasmine.clock().install();

      // First arm timers via sendOtp
      serviceSpy.sendOtp.and.returnValue(of({ sent: 'ok' }));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();
      jasmine.clock().tick(1000);
      expect(component.resendCooldown).toBeLessThan(RESEND_COOLDOWN_SECONDS);

      serviceSpy.verifyOtp.and.returnValue(of({ validated: true }));
      component.verifyOtp();

      expect(component.currentStep).toBe(3);
      expect(component.isVerifyingOtp).toBeFalse();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'OTP verified successfully!',
        'Close',
        jasmine.any(Object),
      );

      // After clearTimers the cooldown stops ticking
      const snap = component.resendCooldown;
      jasmine.clock().tick(2000);
      expect(component.resendCooldown).toBe(snap);

      jasmine.clock().uninstall();
    });

    it('stays on step 2 and snackbars when validated=false', () => {
      serviceSpy.verifyOtp.and.returnValue(of({ validated: false }));
      component.verifyOtp();
      expect(component.currentStep).toBe(2);
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Invalid OTP. Try again.',
        'Close',
        jasmine.any(Object),
      );
    });

    it('on "expired" error flags otpExpired/canResendOtp and zeroes the cooldown', () => {
      jasmine.clock().install();
      serviceSpy.sendOtp.and.returnValue(of({ sent: 'ok' }));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();
      jasmine.clock().tick(1000);

      serviceSpy.verifyOtp.and.returnValue(
        throwError(() => ({ error: { msg: 'OTP expired' } })),
      );
      component.verifyOtp();

      expect(component.otpExpired).toBeTrue();
      expect(component.canResendOtp).toBeTrue();
      expect(component.resendCooldown).toBe(0);
      jasmine.clock().uninstall();
    });

    it('on a non-expired error keeps otpExpired false', () => {
      component.otpExpired = false;
      serviceSpy.verifyOtp.and.returnValue(
        throwError(() => ({ error: { msg: 'Server unreachable' } })),
      );
      component.verifyOtp();
      expect(component.otpExpired).toBeFalse();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Server unreachable',
        'Close',
        jasmine.any(Object),
      );
    });

    it('falls back to "Invalid OTP. Try again." when the error has no msg', () => {
      serviceSpy.verifyOtp.and.returnValue(throwError(() => ({})));
      component.verifyOtp();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Invalid OTP. Try again.',
        'Close',
        jasmine.any(Object),
      );
    });
  });

  describe('resetPassword', () => {
    beforeEach(() => {
      component.currentStep = 3;
      component.passwordForm.setValue({
        newPassword: 'Aa1@aaaa',
        confirmPassword: 'Aa1@aaaa',
      });
    });

    it('does nothing when the form is invalid', () => {
      component.passwordForm.setValue({
        newPassword: 'weak',
        confirmPassword: 'weak',
      });
      component.resetPassword();
      expect(serviceSpy.changePassword).not.toHaveBeenCalled();
    });

    it('on success snackbars, resets and navigates to /login after 2s', fakeAsync(() => {
      serviceSpy.changePassword.and.returnValue(of({ msg: 'ok' }));
      component.resetPassword();

      expect(serviceSpy.changePassword).toHaveBeenCalledWith('Aa1@aaaa');
      expect(serviceSpy.reset).toHaveBeenCalled();
      expect(component.isSubmitting).toBeFalse();
      tick(2000);
      expect(routerNavigate).toHaveBeenCalledWith(['/login']);
    }));

    it('on error snackbars the message', () => {
      serviceSpy.changePassword.and.returnValue(
        throwError(() => ({ error: { msg: 'bad' } })),
      );
      component.resetPassword();
      expect(component.isSubmitting).toBeFalse();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'bad',
        'Close',
        jasmine.any(Object),
      );
    });

    it('falls back to generic error message when err has no msg', () => {
      serviceSpy.changePassword.and.returnValue(throwError(() => ({})));
      component.resetPassword();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Failed to reset password. Try again.',
        'Close',
        jasmine.any(Object),
      );
    });
  });

  describe('goBack', () => {
    it('from any step > 1 resets all state back to step 1', () => {
      component.currentStep = 3;
      component.emailVerified = true;
      component.otpSent = true;
      component.otpExpired = true;
      component.canResendOtp = true;
      component.resendCooldown = 10;
      component.emailForm.setValue({ email: 'a@x.com' });

      component.goBack();

      expect(component.currentStep).toBe(1);
      expect(component.emailVerified).toBeFalse();
      expect(component.otpSent).toBeFalse();
      expect(component.otpExpired).toBeFalse();
      expect(component.canResendOtp).toBeFalse();
      expect(component.resendCooldown).toBe(0);
      expect(component.emailForm.value.email).toBeNull();
      expect(serviceSpy.reset).toHaveBeenCalled();
    });

    it('does nothing at step 1', () => {
      component.currentStep = 1;
      const resetCalls = serviceSpy.reset.calls.count();
      component.goBack();
      expect(component.currentStep).toBe(1);
      expect(serviceSpy.reset.calls.count()).toBe(resetCalls);
    });
  });

  describe('ngOnDestroy', () => {
    it('clears timers and resets the service', () => {
      jasmine.clock().install();
      serviceSpy.sendOtp.and.returnValue(of({ sent: 'ok' }));
      component.emailForm.setValue({ email: 'a@x.com' });
      component.sendOtp();

      component.ngOnDestroy();

      const snap = component.resendCooldown;
      jasmine.clock().tick(2000);
      expect(component.resendCooldown).toBe(snap);
      expect(serviceSpy.reset).toHaveBeenCalled();
      jasmine.clock().uninstall();
    });
  });
});
