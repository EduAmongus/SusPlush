import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../Services/auth.service';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!isPlatformBrowser(this.platformId)) {
      return true;
    }
    if (!this.auth.isLoggedIn()) {
      return this.router.parseUrl('/login');
    }

    const requiredRole = route.data['role'];
    const user = this.auth.getUser();

    if (requiredRole && user?.tipo_usuario !== requiredRole) {
      if (user?.tipo_usuario === 'Administrador')
        return this.router.parseUrl('/admin');

      return this.router.parseUrl('/buyer');
    }

    return true;
  }
}
