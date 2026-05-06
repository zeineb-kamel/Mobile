import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Gig } from '../../../models/gig.model';

@Component({
  selector: 'app-freelancer-profile',
  templateUrl: './freelancer-profile.page.html',
  styleUrls: ['./freelancer-profile.page.scss'],
  standalone: false,
})
export class FreelancerProfilePage implements OnInit {
  freelancer: any = null;
  freelancerGigs: Gig[] = [];
  isOwnProfile: boolean = false;
  isLoading: boolean = true;
  activeTab: string = 'about';
  dealsCount: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  ionViewWillEnter() {
    this.loadProfile();
  }

  loadProfile() {
    this.isLoading = true;
    const userId = this.route.snapshot.paramMap.get('id');
    const currentUserId = this.authService.getUserId();

    if (!userId) {
      this.isLoading = false;
      return;
    }

    this.api.get<{ profile: any }>('/profiles/' + userId).subscribe({
      next: (response) => {
        this.freelancer = response.profile;
        this.isOwnProfile = currentUserId === this.freelancer._id;
        this.dealsCount = this.freelancer.gigs_count || 0;
        this.loadGigs();
      },
      error: () => {
        // Fallback: try auth/me
        this.api.get<{ user: any }>('/auth/profile/' + userId).subscribe({
          next: (res) => {
            this.freelancer = res.user;
            this.isOwnProfile = currentUserId === this.freelancer._id;
            this.loadGigs();
          },
          error: () => { this.isLoading = false; }
        });
      }
    });
  }

  loadGigs() {
    if (!this.freelancer) {
      this.isLoading = false;
      return;
    }
    this.api.get<{ gigs: Gig[] }>('/gigs?freelancer_id=' + this.freelancer._id + '&status=approved').subscribe({
      next: (response) => {
        this.freelancerGigs = response.gigs || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  contactFreelancer() {
    if (this.freelancer?._id) {
      window.location.href = '/messages/' + this.freelancer._id;
    }
  }

  navigateToGig(gigId: string) {
    window.location.href = '/gigs/' + gigId;
  }

  segmentChanged(event: any) {
    this.activeTab = event.detail.value;
  }

  getInitial(name: string): string {
    return name ? name.charAt(0).toUpperCase() : '?';
  }
}
