import { Directive, effect, inject, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../services/auth.service';

// <a *ifNotAuthenticated> ... </a>
@Directive({ selector: '[ifNotAuthenticated]' })
export class IfNotAuthenticatedDirective {
  private authSrv = inject(AuthService);
  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      this.viewContainer.clear();
      if (!this.authSrv.isAuthenticated()) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
