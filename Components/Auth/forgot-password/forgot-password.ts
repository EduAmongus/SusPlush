import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../Services/auth.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './forgot-password.html'
})
export class ForgotPasswordComponent implements OnInit {
  form!: FormGroup;

  message = '';
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService) {}

  ngOnInit() {
    this.form = this.fb.group({
      correo: ['', [Validators.required, Validators.email]]
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.message = '';
    this.error = '';

    const correo = this.form.value.correo;
    this.auth.forgotPassword(correo).subscribe({
      next: () => {
        this.message = 'Si el correo existe, se ha enviado un email con instrucciones.';
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error al solicitar reseteo';
      }
    });
  }
}
