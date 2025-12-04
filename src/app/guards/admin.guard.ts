import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const userType = sessionStorage.getItem('userType');
  if (userType === 'admin') {
    return true;
  }
  // Si no es admin redirigir a home
  router.navigateByUrl('/home');
  return false;
};
