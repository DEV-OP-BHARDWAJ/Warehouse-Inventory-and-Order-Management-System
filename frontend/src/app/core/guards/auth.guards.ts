import { inject, Injectable } from '@angular/core';
import { CanActivate, Router, CanActivateFn } from '@angular/router';
import { LoginService } from '../../login/login.service';









export const canActivate: CanActivateFn = (route, state) => {
  const loginService = inject(LoginService);
  const router = inject(Router);

  if (loginService.getAccess) {
    return true;
  }
  router.navigate(['/login']);
  return false;
};
