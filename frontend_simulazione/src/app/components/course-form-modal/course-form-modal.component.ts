import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../services/toast.service';
import { Course, CourseData } from '../../entities/course.entity';
import { CourseService } from '../../services/course.service';

// Uso (dal componente elenco):
//   const ref = this.modal.open(CourseFormModalComponent);
//   ref.componentInstance.course = course;            // solo in modifica
//   ref.componentInstance.categories = [...];         // suggerimenti per la categoria
//   ref.closed.subscribe(() => this.load());          // scatta solo se il salvataggio è andato a buon fine
@Component({
  selector: 'app-course-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './course-form-modal.component.html',
  styleUrl: './course-form-modal.component.css'
})
export class CourseFormModalComponent implements OnInit {
  protected modal = inject(NgbActiveModal);
  private courseSrv = inject(CourseService);
  private toast = inject(ToastService);

  course?: Course;
  categories: string[] = [];
  saving = signal(false);

  form = inject(FormBuilder).nonNullable.group({
    title: ['', Validators.required],
    description: [''],
    category: ['', Validators.required],
    durationHours: [1, [Validators.required, Validators.min(0.01)]],
    mandatory: [false],
    active: [true]
  });

  // il modal viene creato prima che `course` sia assegnato: lo leggo all'apertura
  ngOnInit() {
    if (this.course) {
      this.form.patchValue(this.course);
    }
  }

  invalid(name: keyof typeof this.form.controls) {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const data: CourseData = this.form.getRawValue();
    const request = this.course ? this.courseSrv.update(this.course.id, data) : this.courseSrv.add(data);

    // gli errori li mostra l'errorInterceptor come toast: il modal resta aperto
    request.subscribe({
      next: () => {
        this.toast.success(this.course ? 'Corso aggiornato' : 'Corso creato');
        this.modal.close(true);
      },
      error: () => this.saving.set(false)
    });
  }
}
