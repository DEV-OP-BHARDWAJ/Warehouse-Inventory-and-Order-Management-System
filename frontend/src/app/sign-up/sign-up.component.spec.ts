import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { FormControl, FormGroup } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

import { SignUpComponent } from './sign-up.component';
import { CreateStaff } from './createStaff.service';
import { ValidateEmail } from './validateMail.service';

describe('SignUpComponent', () => {
  let component: SignUpComponent;
  let fixture: ComponentFixture<SignUpComponent>;
  let createSpy: jasmine.SpyObj<CreateStaff>;
  let validateSpy: jasmine.SpyObj<ValidateEmail>;
  let snackBarOpen: jasmine.Spy;
  let routerNavigate: jasmine.Spy;

  beforeEach(async () => {
    createSpy = jasmine.createSpyObj<CreateStaff>('CreateStaff', [
      'createStaff',
    ]);
    validateSpy = jasmine.createSpyObj<ValidateEmail>('ValidateEmail', [
      'validateEmail',
    ]);
    validateSpy.validateEmail.and.returnValue(of(null));

    await TestBed.configureTestingModule({
      imports: [SignUpComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: CreateStaff, useValue: createSpy },
        { provide: ValidateEmail, useValue: validateSpy },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    routerNavigate = spyOn(router, 'navigate');

    fixture = TestBed.createComponent(SignUpComponent);
    component = fixture.componentInstance;

    // Replace the private snack field with a spy directly. The component
    // imports MatSnackBarModule, which causes Angular to resolve MatSnackBar
    // through a different injector path than TestBed.inject — so spying
    // via TestBed misses the instance the component actually uses.
    const fakeSnackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    (component as any).snack = fakeSnackBar;
    snackBarOpen = fakeSnackBar.open as jasmine.Spy;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('passwordValidator', () => {
    it('rejects weak passwords', () => {
      expect(
        component.passwordValidator(new FormControl('simple')),
      ).toEqual({ invalidPassword: true });
    });

    it('accepts a strong password', () => {
      expect(
        component.passwordValidator(new FormControl('Aa1@aaaa')),
      ).toBeNull();
    });
  });

  describe('passwordMatchValidator', () => {
    it('flags mismatched passwords', () => {
      const form = new FormGroup({
        password: new FormControl('aaa'),
        confirmPassword: new FormControl('bbb'),
      });
      expect(component.passwordMatchValidator(form)).toEqual({
        mismatch: true,
      });
    });

    it('returns null when passwords match', () => {
      const form = new FormGroup({
        password: new FormControl('aaa'),
        confirmPassword: new FormControl('aaa'),
      });
      expect(component.passwordMatchValidator(form)).toBeNull();
    });
  });

  it('emailValidator lower-cases before calling ValidateEmail', () => {
    component.emailValidator(new FormControl('UPPER@CASE.com'));
    expect(validateSpy.validateEmail).toHaveBeenCalledWith('upper@case.com');
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component.signupForm.patchValue({
        name: 'Alice',
        email: 'A@X.COM',
        password: 'Aa1@aaaa',
        confirmPassword: 'Aa1@aaaa',
        token: '  TOKEN  ',
      });
    });

    it('lower-cases email and trims token before sending', () => {
      createSpy.createStaff.and.returnValue(of({ msg: 'ok' }));
      component.onSubmit();

      const sent = createSpy.createStaff.calls.mostRecent().args[0];
      expect(sent.email).toBe('a@x.com');
      expect(sent.token).toBe('TOKEN');
      expect(sent.password).toBe('Aa1@aaaa');
      expect(sent.name).toBe('Alice');
    });

    it('on success snackbars and navigates to /login after 2s', fakeAsync(() => {
      createSpy.createStaff.and.returnValue(of({ msg: 'ok' }));
      component.onSubmit();

      expect(snackBarOpen).toHaveBeenCalledWith(
        'Signup successful! Redirecting to login...',
        'ok',
        jasmine.any(Object),
      );
      tick(2000);
      expect(routerNavigate).toHaveBeenCalledWith(['/login'], {
        replaceUrl: true,
      });
    }));

    it('on error shows the error message', () => {
      createSpy.createStaff.and.returnValue(
        throwError(() => ({ error: { msg: 'Token expired' } })),
      );
      component.onSubmit();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Token expired',
        'ok',
        jasmine.any(Object),
      );
    });

    it('falls back to generic error message when err has no msg', () => {
      createSpy.createStaff.and.returnValue(throwError(() => ({})));
      component.onSubmit();
      expect(snackBarOpen).toHaveBeenCalledWith(
        'Signup failed. Please try again.',
        'ok',
        jasmine.any(Object),
      );
    });
  });
});
