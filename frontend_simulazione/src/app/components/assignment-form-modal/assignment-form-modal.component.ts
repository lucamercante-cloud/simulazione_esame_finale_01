import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { catchError, forkJoin, of } from 'rxjs';
import { ToastService } from '../../services/toast.service';
import { User } from '../../entities/user.entity';
import { Course } from '../../entities/course.entity';
import { CourseService } from '../../services/course.service';
import { AssignmentService } from '../../services/assignment.service';

// Nuova assegnazione: un corso (attivo) a uno o più dipendenti, con una scadenza.
//   const ref = this.modal.open(AssignmentFormModalComponent);
//   ref.componentInstance.courses = corsiAttivi;
//   ref.closed.subscribe(() => this.load());
@Component({
  selector: 'app-assignment-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './assignment-form-modal.component.html',
  styleUrl: './assignment-form-modal.component.css'
})
export class AssignmentFormModalComponent {
  protected modal = inject(NgbActiveModal);
  private courseSrv = inject(CourseService);
  private assignmentSrv = inject(AssignmentService);
  private toast = inject(ToastService);

  courses: Course[] = [];
  today = new Date().toISOString().slice(0, 10);

  employees = signal<User[]>([]);   // dipendenti assegnabili al corso scelto
  selected = signal<Set<string>>(new Set());
  loadingEmployees = signal(false);
  saving = signal(false);

  form = inject(FormBuilder).nonNullable.group({
    course: ['', Validators.required],
    dueDate: ['', Validators.required]
  });

  onCourseChange() {
    const courseId = this.form.controls.course.value;
    this.employees.set([]);
    this.selected.set(new Set());
    if (!courseId) return;

    this.loadingEmployees.set(true);
    this.courseSrv.assignableEmployees(courseId).subscribe({
      next: employees => { this.employees.set(employees); this.loadingEmployees.set(false); },
      error: () => this.loadingEmployees.set(false)
    });
  }

  toggle(id: string) {
    this.selected.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  allSelected() {
    return this.employees().length > 0 && this.selected().size === this.employees().length;
  }

  toggleAll() {
    this.selected.set(this.allSelected() ? new Set() : new Set(this.employees().map(e => e.id)));
  }

  canSave() {
    return this.form.valid && this.selected().size > 0 && !this.saving();
  }

  save() {
    if (!this.canSave()) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const { course, dueDate } = this.form.getRawValue();

    // una richiesta per dipendente; se una fallisce l'errorInterceptor mostra il toast e le altre proseguono
    const requests = [...this.selected()].map(employee =>
      this.assignmentSrv.add({ course, employee, dueDate }).pipe(catchError(() => of(null)))
    );
    forkJoin(requests).subscribe(results => {
      const created = results.filter(r => r !== null).length;
      if (created === 0) {
        this.saving.set(false);
        return;
      }
      this.toast.success(created === 1 ? 'Assegnazione creata' : `${created} assegnazioni create`);
      this.modal.close(true);
    });
  }
}
