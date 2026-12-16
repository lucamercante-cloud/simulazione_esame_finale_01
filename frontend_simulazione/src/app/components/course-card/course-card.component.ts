import { Component, input, output } from '@angular/core';
import { Course } from '../../entities/course.entity';

// Scheda di un corso (area referente).
//   <app-course-card [course]="c" (cardClick)="showAssignments(c)" (editClick)="openForm(c)"
//     (deactivateClick)="deactivate(c)" (removeClick)="remove(c)" />
@Component({
  selector: 'app-course-card',
  templateUrl: './course-card.component.html',
  styleUrl: './course-card.component.css'
})
export class CourseCardComponent {
  course = input.required<Course>();
  cardClick = output<void>();
  editClick = output<void>();
  deactivateClick = output<void>();
  removeClick = output<void>();
}
