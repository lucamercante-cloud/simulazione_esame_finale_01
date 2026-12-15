import { Directive, effect, inject, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../services/auth.service';

// <div *ifAuthenticated> ... </div>
@Directive({ selector: '[ifAuthenticated]' })
export class IfAuthenticatedDirective {
  private authSrv = inject(AuthService);
  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      this.viewContainer.clear();
      if (this.authSrv.isAuthenticated()) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
