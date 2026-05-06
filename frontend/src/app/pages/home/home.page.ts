import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Gig } from '../../models/gig.model';
import { Offer } from '../../models/offer.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  featuredGigs: Gig[] = [];
  myGigs: Gig[] = [];
  recentOffers: Offer[] = [];
  stats: any = {};
  userName: string = '';
  searchQuery: string = '';
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadUser();
    this.loadContent();
  }

  ionViewWillEnter() {
    this.loadContent();
  }

  loadUser() {
    this.api.get<{ user: any }>('/auth/me').subscribe({
      next: (response) => {
        this.userName = response.user?.full_name || 'User';
      },
      error: () => {
        this.userName = 'User';
      }
    });
  }

  loadContent() {
    this.isLoading = true;
    const role = this.userRole;

    if (role === 'admin') {
      this.loadAdminContent();
    } else if (role === 'freelancer') {
      this.loadFreelancerContent();
    } else if (role === 'client') {
      this.loadClientContent();
    } else {
      this.loadFeaturedGigs();
    }
  }

  private loadFeaturedGigs() {
    this.api.get<{ gigs: Gig[] }>('/gigs?status=approved&limit=6').subscribe({
      next: (response) => {
        this.featuredGigs = (response.gigs || []).map(g => {
          g.freelancer_name = g.freelancer?.full_name || 'Unknown';
          return g;
        });
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  private loadAdminContent() {
    this.api.get<{ totalGigs: number; totalUsers: number; totalOffers: number }>('/admin/stats').subscribe({
      next: (s) => {
        this.stats = s;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
    this.api.get<{ gigs: Gig[] }>('/gigs?status=pending&limit=5').subscribe({
      next: (response) => {
        this.featuredGigs = (response.gigs || []).map(g => {
          g.freelancer_name = g.freelancer?.full_name || 'Unknown';
          return g;
        });
      }
    });
  }

  private loadFreelancerContent() {
    // Load gig stats and proposals count
    this.api.get<{ gigs: Gig[] }>('/gigs/mine').subscribe({
      next: (response) => {
        const gigs = (response.gigs || []).map(g => {
          g.freelancer_name = g.freelancer?.full_name || 'Unknown';
          return g;
        });
        this.myGigs = gigs;
        this.stats.totalGigs = gigs.length;

        // Load proposals count for this freelancer
        this.api.get<{ proposals: any[] }>('/proposals').subscribe({
          next: (proposalResponse) => {
            this.stats.totalProposals = (proposalResponse.proposals || []).length;
            this.isLoading = false;
          },
          error: () => {
            this.stats.totalProposals = 0;
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  private loadClientContent() {
    this.api.get<{ offers: Offer[] }>('/offers/mine').subscribe({
      next: (response) => {
        this.recentOffers = (response.offers || []).map(o => {
          o.client_name = o.client?.full_name || 'Client';
          return o;
        }).slice(0, 5);
        this.stats.totalOffers = (response.offers || []).length;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      window.location.href = '/gigs?search=' + this.searchQuery;
    }
  }

  navigateTo(path: string) {
    window.location.href = path;
  }

  viewGigDetail(gigId: string) {
    window.location.href = '/gigs/' + gigId;
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get userRole(): string | null {
    return this.authService.getUserRole();
  }

  getStatusBadgeColor(status: string): string {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'danger';
      default: return 'medium';
    }
  }
}
