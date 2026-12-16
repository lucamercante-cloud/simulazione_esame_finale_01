import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Assignment, canComplete, dueText, isLate, STATUS_LABELS, STATUS_TAGS, statusOf } from '../../entities/assignment.entity';

// Scheda di un corso assegnato (area dipendente).
//   <app-assignment-card-employee [assignment]="a" (cardClick)="open(a)" (completeClick)="complete(a)" />
@Component({
  selector: 'app-assignment-card-employee',
  imports: [DatePipe],
  templateUrl: './assignment-card-employee.component.html',
  styleUrl: './assignment-card-employee.component.css'
})
export class AssignmentCardEmployeeComponent {
  assignment = input.required<Assignment>();
  cardClick = output<void>();
  completeClick = output<void>();

  statusLabel = STATUS_LABELS;
  statusTag = STATUS_TAGS;
  dueText = dueText;
  isLate = isLate;
  canComplete = canComplete;
  statusOf = statusOf;
}
