import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  public freelancerPages = [
    { title: 'Home', url: '/home', icon: 'home' },
    { title: 'Gigs', url: '/gigs', icon: 'briefcase' },
    { title: 'Offers', url: '/offers', icon: 'pricetag' },
    { title: 'Store', url: '/store', icon: 'storefront' },
    { title: 'Messages', url: '/messages', icon: 'chatbubbles' },
    { title: 'Proposals', url: '/proposals', icon: 'document-text' },
    { title: 'Freelancers', url: '/freelancers', icon: 'people' },
    { title: 'Profile', url: '/profile', icon: 'person' },
  ];

  public clientPages = [
    { title: 'Home', url: '/home', icon: 'home' },
    { title: 'Gigs', url: '/gigs', icon: 'briefcase' },
    { title: 'Offers', url: '/offers', icon: 'pricetag' },
    { title: 'Store', url: '/store', icon: 'storefront' },
    { title: 'Messages', url: '/messages', icon: 'chatbubbles' },
    { title: 'Proposals', url: '/proposals', icon: 'document-text' },
    { title: 'Freelancers', url: '/freelancers', icon: 'people' },
    { title: 'Profile', url: '/profile', icon: 'person' },
  ];

  public adminPages = [
    { title: 'Dashboard', url: '/admin/dashboard', icon: 'stats-chart' },
    { title: 'Approvals', url: '/admin/approvals', icon: 'checkmark-circle' },
    { title: 'Categories', url: '/admin/categories', icon: 'folder' },
    { title: 'Gigs', url: '/gigs', icon: 'briefcase' },
    { title: 'Offers', url: '/offers', icon: 'pricetag' },
    { title: 'Store', url: '/store', icon: 'storefront' },
    { title: 'Messages', url: '/messages', icon: 'chatbubbles' },
    { title: 'Proposals', url: '/proposals', icon: 'document-text' },
    { title: 'Freelancers', url: '/freelancers', icon: 'people' },
    { title: 'Profile', url: '/profile', icon: 'person' },
  ];

  /** Returns ALL pages for sidebar menu */
  get currentPages(): { title: string; url: string; icon: string }[] {
    const role = this.userRole;
    if (role === 'admin') return this.adminPages;
    if (role === 'client') return this.clientPages;
    return this.freelancerPages;
  }

  /** Returns LIMITED pages for bottom nav (max 5 items) */
  get navItems(): { title: string; url: string; icon: string }[] {
    const role = this.userRole;
    if (role === 'admin') {
      return [
        { title: 'Dashboard', url: '/admin/dashboard', icon: 'stats-chart' },
        { title: 'Gigs', url: '/gigs', icon: 'briefcase' },
        { title: 'Messages', url: '/messages', icon: 'chatbubbles' },
        { title: 'Store', url: '/store', icon: 'storefront' },
        { title: 'Profile', url: '/profile', icon: 'person' },
      ];
    }
    if (role === 'client') {
      return [
        { title: 'Home', url: '/home', icon: 'home' },
        { title: 'Gigs', url: '/gigs', icon: 'briefcase' },
        { title: 'Offers', url: '/offers', icon: 'pricetag' },
        { title: 'Messages', url: '/messages', icon: 'chatbubbles' },
        { title: 'Profile', url: '/profile', icon: 'person' },
      ];
    }
    // Freelancer
    return [
      { title: 'Home', url: '/home', icon: 'home' },
      { title: 'Gigs', url: '/gigs', icon: 'briefcase' },
      { title: 'Offers', url: '/offers', icon: 'pricetag' },
      { title: 'Messages', url: '/messages', icon: 'chatbubbles' },
      { title: 'Profile', url: '/profile', icon: 'person' },
    ];
  }

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get userRole(): string | null {
    return this.authService.getUserRole();
  }

  get userName(): string | null {
    return this.authService.getUserName();
  }

  get userInitial(): string {
    return this.authService.getUserInitial();
  }

  get userRoleLabel(): string {
    switch (this.userRole) {
      case 'admin': return 'Admin';
      case 'client': return 'Client';
      case 'freelancer': return 'Freelancer';
      default: return '';
    }
  }

  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }

  navigateTo(url: string) {
    window.location.href = url;
  }
}
