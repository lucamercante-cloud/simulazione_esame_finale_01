import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../services/toast.service';
import { Assignment, toDateInput } from '../../entities/assignment.entity';
import { AssignmentService } from '../../services/assignment.service';

// Modifica della scadenza di una assegnazione (è l'unico campo modificabile)
//   const ref = this.modal.open(AssignmentDueModalComponent);
//   ref.componentInstance.assignment = a;
//   ref.closed.subscribe(() => this.load());
@Component({
  selector: 'app-assignment-due-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './assignment-due-modal.component.html',
  styleUrl: './assignment-due-modal.component.css'
})
export class AssignmentDueModalComponent implements OnInit {
  protected modal = inject(NgbActiveModal);
  private assignmentSrv = inject(AssignmentService);
  private toast = inject(ToastService);

  assignment!: Assignment;
  saving = signal(false);
  form = inject(FormBuilder).nonNullable.group({ dueDate: ['', Validators.required] });

  ngOnInit() {
    this.form.patchValue({ dueDate: toDateInput(this.assignment.dueDate) });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.assignmentSrv.update(this.assignment.id, this.form.getRawValue().dueDate).subscribe({
      next: () => {
        this.toast.success('Scadenza aggiornata');
        this.modal.close(true);
      },
      error: () => this.saving.set(false)
    });
  }
}
