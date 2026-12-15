import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ROLE_LABELS, UserRole } from '../../entities/user.entity';

@Component({
  selector: 'app-registration',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.css'
})
export class RegistrationComponent {
  private authSrv = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  loading = signal(false);
  roles = Object.entries(ROLE_LABELS) as [UserRole, string][];

  form = inject(FormBuilder).nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required], // il progetto richiede solo che non sia vuota
    role: ['dipendente' as UserRole, Validators.required]
  });

  invalid(name: keyof typeof this.form.controls) {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);

    this.authSrv.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Registrazione completata: ora puoi accedere');
        this.router.navigate(['/login']);
      },
      error: () => this.loading.set(false)
    });
  }
}
