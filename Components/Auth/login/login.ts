import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../Services/auth.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  imports: [CommonModule, ReactiveFormsModule, RouterModule]
})
export class LoginComponent {
  form: FormGroup;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      contraseña: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  submit() {
  if (this.form.invalid) return;

  this.error = '';

  this.auth.login(this.form.value).subscribe({
    next: (res: any) => {
      const tipo = res.user?.tipo_usuario;

      if (tipo === 'Administrador') {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/buyer']);
      }
    },
    error: (err: any) => {
      this.error = err?.error?.message || 'Error en inicio de sesión';
    }
  });
}

}
