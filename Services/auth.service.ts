import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { CarritoService } from './carrito.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:4000/api/auth';

  constructor(
    private http: HttpClient,
    private router: Router,
    private carritoService: CarritoService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  login(credentials: { correo: string; contraseña: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(async res => {
        if (res && res.token && this.isBrowser()) {

          localStorage.setItem('token', res.token);
          localStorage.setItem('user', JSON.stringify(res.user));

          await this.carritoService.cargarCarritoUsuario(res.user.id_usuario);
        }
      })
    );
  }

  register(payload: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, payload);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/forgot-password`, { correo: email });
  }

  resetPassword(token: string, email: string, nuevaContraseña: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reset-password`, {
      token,
      email,
      nuevaContraseña
    });
  }

  logout(): void {
    if (this.isBrowser()) {
      // Limpia sesión
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      this.carritoService.vaciar();
    }

    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.isBrowser() ? localStorage.getItem('token') : null;
  }

  getUser() {
    if (!this.isBrowser()) return null;

    const u = localStorage.getItem('user');
    if (!u) return null;

    try {
      return JSON.parse(u);
    } catch { return null; }
  }

  isLoggedIn(): boolean {
    return this.isBrowser() && !!localStorage.getItem('token');
  }

  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : ''
    });
  }

  getProtected(url: string): Observable<any> {
    return this.http.get(url, { headers: this.getAuthHeaders() });
  }
}
