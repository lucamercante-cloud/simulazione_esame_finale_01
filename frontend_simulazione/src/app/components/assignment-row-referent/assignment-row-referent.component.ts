import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Assignment, isLate, STATUS_LABELS, STATUS_TAGS, statusOf } from '../../entities/assignment.entity';

// Riga della tabella delle assegnazioni (area referente). Va usata dentro un <tbody>:
//   <tr app-assignment-row-referent [assignment]="a" (editDueClick)="editDue(a)" (cancelClick)="cancel(a)"
//     (removeClick)="remove(a)"></tr>
@Component({
  selector: 'tr[app-assignment-row-referent]',
  imports: [DatePipe],
  templateUrl: './assignment-row-referent.component.html',
  styleUrl: './assignment-row-referent.component.css'
})
export class AssignmentRowReferentComponent {
  assignment = input.required<Assignment>();
  editDueClick = output<void>();
  cancelClick = output<void>();
  removeClick = output<void>();

  statusLabel = STATUS_LABELS;
  statusTag = STATUS_TAGS;
  isLate = isLate;
  statusOf = statusOf;

  // si può cambiare scadenza / annullare solo se non è già completata o annullata
  isOpen(a: Assignment) {
    return a.status === 'assigned'; // anche se scaduta
  }
}
