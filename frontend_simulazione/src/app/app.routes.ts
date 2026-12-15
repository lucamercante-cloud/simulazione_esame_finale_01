import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { RegistrationComponent } from './pages/registration/registration.component';
import { roleGuard } from './guards/role.guard';
import { StatisticsPageComponent } from './pages/statistics-page/statistics-page.component';
import { MyCourseDetailPageComponent } from './pages/my-course-detail-page/my-course-detail-page.component';
import { MyCoursesPageComponent } from './pages/my-courses-page/my-courses-page.component';
import { AssignmentsPageComponent } from './pages/assignments-page/assignments-page.component';
import { CoursesPageComponent } from './pages/courses-page/courses-page.component';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegistrationComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'corsi', component: CoursesPageComponent, canActivate: [authGuard, roleGuard('referente')] },
  { path: 'assegnazioni', component: AssignmentsPageComponent, canActivate: [authGuard, roleGuard('referente')] },
  { path: 'miei-corsi', component: MyCoursesPageComponent, canActivate: [authGuard, roleGuard('dipendente')] },
  { path: 'miei-corsi/:id', component: MyCourseDetailPageComponent, canActivate: [authGuard, roleGuard('dipendente')] },
  { path: 'statistiche', component: StatisticsPageComponent, canActivate: [authGuard, roleGuard('referente')] },
  // pagina riservata a un ruolo:  canActivate: [authGuard, roleGuard('referente')]
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];
