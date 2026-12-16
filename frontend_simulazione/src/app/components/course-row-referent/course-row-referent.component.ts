import { Component, input, output } from '@angular/core';
import { Course } from '../../entities/course.entity';

// Riga della tabella dei corsi (area referente). Va usata dentro un <tbody>:
//   <tr app-course-row-referent [course]="c" (rowClick)="showAssignments(c)" (editClick)="openForm(c)"
//     (deactivateClick)="deactivate(c)" (removeClick)="remove(c)"></tr>
@Component({
  selector: 'tr[app-course-row-referent]',
  templateUrl: './course-row-referent.component.html',
  styleUrl: './course-row-referent.component.css',
  host: {
    class: 'row-link',
    tabindex: '0',
    title: 'Vedi le assegnazioni di questo corso',
    '(click)': 'rowClick.emit()',
    '(keydown.enter)': 'rowClick.emit()'
  }
})
export class CourseRowReferentComponent {
  course = input.required<Course>();
  rowClick = output<void>();
  editClick = output<void>();
  deactivateClick = output<void>();
  removeClick = output<void>();
}
