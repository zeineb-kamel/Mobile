import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.page.html',
  styleUrls: ['./admin-dashboard.page.scss'],
  standalone: false,
})
export class AdminDashboardPage implements OnInit {
  stats = {
    totalUsers: 0,
    totalGigs: 0,
    totalProducts: 0,
    totalOrders: 0
  };
  recentItems: any[] = [];
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadDashboard();
  }

  ionViewWillEnter() {
    this.loadDashboard();
  }

  loadDashboard() {
    this.isLoading = true;
    this.api.get<{ stats: any; recent: any[] }>('/admin/dashboard').subscribe({
      next: (response) => {
        this.stats = response.stats || this.stats;
        this.recentItems = response.recent || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  navigateTo(path: string) {
    window.location.href = path;
  }

  doRefresh(event: any) {
    this.loadDashboard();
    setTimeout(() => event.target.complete(), 1000);
  }
}
