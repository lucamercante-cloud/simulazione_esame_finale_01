import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Assignment, AssignmentStatus, canComplete, dueText, statusOf } from '../../entities/assignment.entity';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';

interface Shortcut { label: string; path: string; icon: 'book' | 'clipboard' | 'chart'; }

// Voci del riquadro "Vai a" in fondo alla pagina, per ruolo
const SHORTCUTS = {
  referente: [
    { label: 'Catalogo corsi', path: '/corsi', icon: 'book' },
    { label: 'Assegnazioni', path: '/assegnazioni', icon: 'clipboard' },
    { label: 'Statistiche', path: '/statistiche', icon: 'chart' }
  ],
  dipendente: [{ label: 'I miei corsi', path: '/miei-corsi', icon: 'book' }]
} satisfies Record<string, Shortcut[]>;

// La home cambia in base al ruolo: il referente vede la situazione generale, il dipendente i suoi corsi
@Component({
  selector: 'app-home',
  imports: [RouterLink, DatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private assignmentSrv = inject(AssignmentService);
  private courseSrv = inject(CourseService);
  private authSrv = inject(AuthService);

  user = this.authSrv.currentUser;
  isReferent = computed(() => this.authSrv.hasRole('referente'));
  shortcuts = computed<Shortcut[]>(() => SHORTCUTS[this.isReferent() ? 'referente' : 'dipendente']);

  // il backend restituisce tutte le assegnazioni al referente e solo le proprie al dipendente
  assignments = signal<Assignment[]>([]);
  activeCourses = signal(0);
  loading = signal(true);
  dueText = dueText;

  private count = (status: AssignmentStatus) => computed(() => this.assignments().filter(a => statusOf(a) === status).length);
  assigned = this.count('assigned');
  expired = this.count('expired');
  completed = this.count('completed');

  // l'elenco arriva già ordinato per scadenza: gli scaduti vengono per primi
  // referente: le prossime assegnazioni in scadenza; dipendente: i corsi ancora da completare
  upcoming = computed(() =>
    this.assignments().filter(a => (this.isReferent() ? statusOf(a) === 'assigned' : canComplete(a))).slice(0, 5)
  );
  upcomingTotal = computed(() => this.assignments().filter(a => canComplete(a)).length);

  ngOnInit() {
    if (this.isReferent()) {
      this.courseSrv.list({ attivo: true }).subscribe(courses => this.activeCourses.set(courses.length));
    }
    this.assignmentSrv.list().subscribe({
      next: list => { this.assignments.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
