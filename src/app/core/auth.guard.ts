import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppDataService } from './app-data.service';
import { UserRole } from './models';

function roleGuard(role: UserRole): CanActivateFn {
  return () => {
    const dataService = inject(AppDataService);
    const router = inject(Router);
    return dataService.getCurrentUser()?.role === role
      ? true
      : router.createUrlTree(['/login']);
  };
}

export const projectOwnerGuard = roleGuard('PROJECT_OWNER');
export const assigneeGuard = roleGuard('ASSIGNEE');