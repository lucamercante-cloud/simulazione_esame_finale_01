import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

// Uso:
//   const ref = this.modal.open(ConfirmModalComponent);
//   ref.componentInstance.message = 'Sicuro?';
//   ref.closed.subscribe(() => ...);   // scatta solo se confermi
@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.css'
})
export class ConfirmModalComponent {
  protected modal = inject(NgbActiveModal);
  title = 'Conferma';
  message = 'Confermi?';
  confirmLabel = 'Conferma';
}
