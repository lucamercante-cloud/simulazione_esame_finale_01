import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../entities/user.entity';

// <button *ifRole="'admin'"> ... </button>
@Directive({ selector: '[ifRole]' })
export class IfRoleDirective {
  ifRole = input.required<UserRole>();

  private authSrv = inject(AuthService);
  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      this.viewContainer.clear();
      if (this.authSrv.hasRole(this.ifRole())) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
