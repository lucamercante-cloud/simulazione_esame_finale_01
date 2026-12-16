import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal.component';
import { Assignment, canComplete, dueText, isLate, STATUS_LABELS, STATUS_TAGS, statusOf } from '../../entities/assignment.entity';
import { AssignmentService } from '../../services/assignment.service';

// /miei-corsi/:id  ->  l'id arriva come input() grazie a withComponentInputBinding
@Component({
  selector: 'app-course-detail-page-employee',
  imports: [RouterLink, DatePipe],
  templateUrl: './course-detail-page-employee.component.html',
  styleUrl: './course-detail-page-employee.component.css'
})
export class CourseDetailPageEmployeeComponent implements OnInit {
  id = input.required<string>();

  private assignmentSrv = inject(AssignmentService);
  private modal = inject(NgbModal);
  private toast = inject(ToastService);

  assignment = signal<Assignment | null>(null);
  loading = signal(true);

  statusLabel = STATUS_LABELS;
  statusTag = STATUS_TAGS;
  statusOf = statusOf;
  dueText = dueText;
  isLate = isLate;
  canComplete = canComplete;

  ngOnInit() {
    this.load();
  }

  load() {
    this.assignmentSrv.detail(this.id()).subscribe({
      next: a => { this.assignment.set(a); this.loading.set(false); },
      error: () => this.loading.set(false) // il toast lo mostra l'errorInterceptor (404 se non è tua)
    });
  }

  complete() {
    const a = this.assignment()!;
    const ref = this.modal.open(ConfirmModalComponent, { centered: true });
    ref.componentInstance.title = 'Completa corso';
    ref.componentInstance.message = `Segnare "${a.course.title}" come completato? Verrà registrata la data di oggi.`;
    ref.componentInstance.confirmLabel = 'Segna come completato';
    ref.closed.subscribe(() =>
      this.assignmentSrv.complete(a.id).subscribe(updated => {
        this.toast.success('Corso completato');
        this.assignment.set(updated);
      })
    );
  }
}
