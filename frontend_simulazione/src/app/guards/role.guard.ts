import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../entities/user.entity';
import { AuthService } from '../services/auth.service';

export const roleGuard = (role: UserRole): CanActivateFn => () =>
  inject(AuthService).hasRole(role) || inject(Router).createUrlTree(['/']);
