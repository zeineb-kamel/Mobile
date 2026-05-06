import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private api: ApiService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const isLoggedIn = this.authService.isLoggedIn();

    if (!isLoggedIn) {
      if (state.url === '/login' || state.url === '/register') {
        return true;
      }
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    const userRole = this.authService.getUserRole();
    
    // BLOCK pending/rejected freelancers from accessing most pages
    if (userRole === 'freelancer') {
      const status = this.authService.getUserStatus();
      const allowedPendingRoutes = ['/profile-status', '/onboarding', '/login', '/register'];
      const currentPath = state.url.split('?')[0];
      
      if (status === 'pending' || status === 'rejected' || status === 'draft') {
        if (!allowedPendingRoutes.includes(currentPath)) {
          this.router.navigate(['/profile-status']);
          return false;
        }
        return true;
      }
    }

    // Check role-based access  
    const allowedRoles = route.data?.['roles'] || (route.data?.['role'] ? [route.data['role']] : null);
    if (allowedRoles) {
      if (!allowedRoles.includes(userRole)) {
        const roleDefaults: Record<string, string> = {
          freelancer: '/gigs',
          client: '/offers',
          admin: '/admin/dashboard'
        };
        this.router.navigate([(userRole && roleDefaults[userRole]) || '/login']);
        return false;
      }
    }

    return true;
  }
}
