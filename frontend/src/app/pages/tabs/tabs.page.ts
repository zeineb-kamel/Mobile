import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: false,
})
export class TabsPage {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  goHome() { window.location.href = '/tabs/home'; }
  goGigs() { window.location.href = '/tabs/gigs'; }
  goOffers() { window.location.href = '/tabs/offers'; }
  goStore() { window.location.href = '/tabs/store'; }
  goMessages() { window.location.href = '/tabs/messages'; }
}
