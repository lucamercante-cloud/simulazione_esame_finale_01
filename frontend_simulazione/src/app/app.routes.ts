import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { RegistrationComponent } from './pages/registration/registration.component';
import { roleGuard } from './guards/role.guard';
import { StatisticsPageReferentComponent } from './pages/statistics-page-referent/statistics-page-referent.component';
import { CourseDetailPageEmployeeComponent } from './pages/course-detail-page-employee/course-detail-page-employee.component';
import { CoursesPageEmployeeComponent } from './pages/courses-page-employee/courses-page-employee.component';
import { AssignmentsPageReferentComponent } from './pages/assignments-page-referent/assignments-page-referent.component';
import { CoursesPageReferentComponent } from './pages/courses-page-referent/courses-page-referent.component';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegistrationComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'corsi', component: CoursesPageReferentComponent, canActivate: [authGuard, roleGuard('referente')] },
  { path: 'assegnazioni', component: AssignmentsPageReferentComponent, canActivate: [authGuard, roleGuard('referente')] },
  { path: 'miei-corsi', component: CoursesPageEmployeeComponent, canActivate: [authGuard, roleGuard('dipendente')] },
  { path: 'miei-corsi/:id', component: CourseDetailPageEmployeeComponent, canActivate: [authGuard, roleGuard('dipendente')] },
  { path: 'statistiche', component: StatisticsPageReferentComponent, canActivate: [authGuard, roleGuard('referente')] },
  // pagina riservata a un ruolo:  canActivate: [authGuard, roleGuard('referente')]
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];
