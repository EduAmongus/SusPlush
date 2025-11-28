import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../Services/auth.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reset-password.html'
})
export class ResetPasswordComponent implements OnInit {
  form!: FormGroup;

  token: string | null = null;
  email: string | null = null;
  message = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      nuevaContraseña: ['', [Validators.required, Validators.minLength(8)]],
      confirmar: ['', [Validators.required]]
    });

    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || null;
      this.email = params['email'] || null;
    });
  }

  submit() {
    if (this.form.invalid) return;
    if (this.form.value.nuevaContraseña !== this.form.value.confirmar) {
      this.error = 'Las contraseñas no coinciden';
      return;
    }
    this.error = '';
    if (!this.token || !this.email) {
      this.error = 'Token o email faltante';
      return;
    }

    this.auth.resetPassword(this.token, this.email, this.form.value.nuevaContraseña).subscribe({
      next: () => {
        this.message = 'Contraseña restablecida correctamente. Serás redirigido al login.';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error al restablecer contraseña';
      }
    });
  }
}
