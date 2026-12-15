import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ROLE_LABELS, UserRole } from '../../entities/user.entity';
import { IfAuthenticatedDirective } from '../../utils/if-authenticated.directive';
import { IfNotAuthenticatedDirective } from '../../utils/if-not-authenticated.directive';

interface NavLink { label: string; path: string; }

// Voci di menu per ruolo: si aggiunge una riga quando nasce la pagina
const NAV: Record<UserRole, NavLink[]> = {
  referente: [{ label: 'Home', path: '/home' }, { label: 'Corsi', path: '/corsi' }, { label: 'Assegnazioni', path: '/assegnazioni' }, { label: 'Statistiche', path: '/statistiche' }],
  dipendente: [{ label: 'Home', path: '/home' }, { label: 'I miei corsi', path: '/miei-corsi' }]
};

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, IfAuthenticatedDirective, IfNotAuthenticatedDirective],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  protected authSrv = inject(AuthService);
  protected user = this.authSrv.currentUser;
  protected links = computed(() => (this.user() ? NAV[this.user()!.role] : []));
  protected open = signal(false);
  protected roleLabel = computed(() => (this.user() ? ROLE_LABELS[this.user()!.role] : ''));

  toggle() { this.open.update(v => !v); }
  close() { this.open.set(false); }
}
