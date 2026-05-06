import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile-status',
  templateUrl: './profile-status.page.html',
  styleUrls: ['./profile-status.page.scss'],
  standalone: false,
})
export class ProfileStatusPage implements OnInit {
  status: string = 'pending';
  userName: string = '';
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.checkStatus();
  }

  checkStatus() {
    this.isLoading = true;
    this.api.get<{user: any}>('/auth/me').subscribe({
      next: (response) => {
        this.status = response.user?.status || 'pending';
        this.userName = response.user?.full_name || 'User';
        this.isLoading = false;
        // If approved, redirect to dashboard
        if (this.status === 'approved' || this.status === 'active') {
          window.location.href = '/gigs';
        }
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }
}
