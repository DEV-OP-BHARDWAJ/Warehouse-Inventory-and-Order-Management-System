import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Router, provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { LoginComponent } from './login.component';
import { LoginService } from './login.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let loginSpy: jasmine.SpyObj<LoginService>;
  let routerNavigate: jasmine.Spy;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  beforeEach(async () => {
    loginSpy = jasmine.createSpyObj<LoginService>('LoginService', ['login']);
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        { provide: LoginService, useValue: loginSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    routerNavigate = spyOn(router, 'navigate');

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('form is invalid when empty', () => {
    expect(component.loginForm.invalid).toBeTrue();
  });

  it('rejects an invalid email', () => {
    component.loginForm.patchValue({ email: 'not-an-email', password: 'pw' });
    expect(component.loginForm.controls.email.invalid).toBeTrue();
  });

  it('becomes valid with a proper email and any password', () => {
    component.loginForm.patchValue({ email: 'a@b.com', password: 'pw' });
    expect(component.loginForm.valid).toBeTrue();
  });

  it('does nothing when onSubmit is called with an invalid form', () => {
    component.loginForm.patchValue({ email: '', password: '' });
    component.onSubmit();
    expect(loginSpy.login).not.toHaveBeenCalled();
  });

  it('navigates staff to /sales on success', () => {
    loginSpy.login.and.returnValue(
      of({ name: 'A', email: 'a@b.com', role: 'staff' }),
    );
    component.loginForm.patchValue({ email: 'a@b.com', password: 'pw' });
    component.onSubmit();
    expect(routerNavigate).toHaveBeenCalledWith(['/sales'], {
      replaceUrl: true,
    });
  });

  it('navigates admin to /dashboard on success', () => {
    loginSpy.login.and.returnValue(
      of({ name: 'A', email: 'a@b.com', role: 'Admin' }),
    );
    component.loginForm.patchValue({ email: 'a@b.com', password: 'pw' });
    component.onSubmit();
    expect(routerNavigate).toHaveBeenCalledWith(['/dashboard'], {
      replaceUrl: true,
    });
  });

  it('on login error resets the form and snackbars', () => {
    loginSpy.login.and.returnValue(
      throwError(() => ({ error: { msg: 'Wrong creds' } })),
    );
    component.loginForm.patchValue({ email: 'a@b.com', password: 'pw' });
    component.onSubmit();

    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Wrong creds',
      'ok',
      jasmine.any(Object),
    );
    expect(component.loginForm.value.email).toBeNull();
  });

  it('forgotPassword navigates to /forgot-password', () => {
    component.forgotPassword();
    expect(routerNavigate).toHaveBeenCalledWith(['/forgot-password']);
  });
});
