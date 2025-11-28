import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../Services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
  imports: [CommonModule, ReactiveFormsModule, RouterModule]
})
export class RegisterComponent {
  form: FormGroup;
  error = '';
  success = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required]],
      correo: ['', [Validators.required, Validators.email]],
      contraseña: ['', [Validators.required, Validators.minLength(8)]],
      tipo_usuario: ['Comprador', [Validators.required]]
    });
  }

  submit() {
  if (this.form.invalid) return;

  this.error = '';
  this.success = '';

  this.auth.register(this.form.value).subscribe({
    next: () => {
      this.success = 'Cuenta creada correctamente. Ahora inicia sesión.';
      setTimeout(() => this.router.navigate(['/login']), 1200);
    },
    error: (err: any) => {
      this.error = err?.error?.message || 'Error al crear cuenta';
    }
  });
}

}
