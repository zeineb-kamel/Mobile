import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-freelancer-list',
  templateUrl: './freelancer-list.page.html',
  styleUrls: ['./freelancer-list.page.scss'],
  standalone: false,
})
export class FreelancerListPage implements OnInit {
  freelancers: any[] = [];
  filteredFreelancers: any[] = [];
  searchQuery: string = '';
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadFreelancers();
  }

  ionViewWillEnter() {
    this.loadFreelancers();
  }

  loadFreelancers() {
    this.isLoading = true;
    this.api.get<{ profiles: any[] }>('/profiles').subscribe({
      next: (response) => {
        this.freelancers = (response.profiles || []).map((f: any) => ({
          ...f,
          skills: typeof f.skills === 'string' ? f.skills.split(/[\s,]+/).filter(Boolean) : (Array.isArray(f.skills) ? f.skills : [])
        }));
        this.filteredFreelancers = [...this.freelancers];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  filterFreelancers(event: any) {
    const query = event.detail?.value?.toLowerCase() || this.searchQuery.toLowerCase();
    this.searchQuery = query;

    if (!query.trim()) {
      this.filteredFreelancers = [...this.freelancers];
      return;
    }

    this.filteredFreelancers = this.freelancers.filter((f: any) =>
      f.full_name?.toLowerCase().includes(query) ||
      (f.skills || []).some((s: string) => s.toLowerCase().includes(query))
    );
  }

  viewProfile(freelancerId: string) {
    window.location.href = '/freelancer/' + freelancerId;
  }

  contactFreelancer(freelancerId: string, event: any) {
    event.stopPropagation();
    window.location.href = '/messages/' + freelancerId;
  }

  getInitial(name: string): string {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  doRefresh(event: any) {
    this.loadFreelancers();
    setTimeout(() => event.target.complete(), 1000);
  }
}
