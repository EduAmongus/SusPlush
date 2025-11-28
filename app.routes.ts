import { Routes } from '@angular/router';

import { LoginComponent } from '../app/Components/Auth/login/login';
import { RegisterComponent } from '../app/Components/Auth/register/register';
import { AdminDashboardComponent } from '../app/Components/Dashboard/admin-dashboard.component/admin-dashboard.component';
import { BuyerDashboardComponent } from '../app/Components/Dashboard/buyer-dashboard.component/buyer-dashboard.component';
import { AuthGuard } from './Guards/auth.guard';
import { ForgotPasswordComponent } from '../app/Components/Auth/forgot-password/forgot-password';
import { ResetPasswordComponent } from '../app/Components/Auth/reset-password/reset-password';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },

  { path: 'admin', component: AdminDashboardComponent, canActivate: [AuthGuard], data: { role: 'Administrador' } },
  { path: 'buyer', component: BuyerDashboardComponent, canActivate: [AuthGuard], data: { role: 'Comprador' } },

  { path: '**', redirectTo: 'login' }
];
