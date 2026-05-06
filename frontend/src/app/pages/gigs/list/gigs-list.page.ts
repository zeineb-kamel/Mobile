import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Gig } from '../../../models/gig.model';

@Component({
  selector: 'app-gigs-list',
  templateUrl: './gigs-list.page.html',
  styleUrls: ['./gigs-list.page.scss'],
  standalone: false,
})
export class GigsListPage implements OnInit {
  gigs: Gig[] = [];
  filteredGigs: Gig[] = [];
  searchQuery: string = '';
  selectedTag: string = '';
  allTags: string[] = [];
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery = params['search'];
      }
    });
    this.loadGigs();
  }

  ionViewWillEnter() {
    this.loadGigs();
  }

  loadGigs() {
    this.isLoading = true;
    const role = this.userRole;
    let endpoint = '/gigs?status=approved';
    if (role === 'freelancer') {
      endpoint = '/gigs/mine';
    } else if (role === 'admin') {
      endpoint = '/gigs';
    }
    this.api.get<{ gigs: Gig[] }>(endpoint).subscribe({
      next: (response) => {
        this.gigs = (response.gigs || []).map(g => {
          g.freelancer_name = g.freelancer?.full_name || 'Unknown';
          return g;
        });
        this.extractTags();
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  extractTags() {
    const tagSet = new Set<string>();
    this.gigs.forEach(gig => gig.tags?.forEach(t => tagSet.add(t)));
    this.allTags = Array.from(tagSet).sort();
  }

  filterGigs(event: any) {
    this.searchQuery = event.detail?.value || '';
    this.applyFilters();
  }

  filterByTag(tag: string) {
    this.selectedTag = this.selectedTag === tag ? '' : tag;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.gigs];

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(g =>
        g.title.toLowerCase().includes(query) ||
        g.description.toLowerCase().includes(query) ||
        g.tags?.some(t => t.toLowerCase().includes(query))
      );
    }

    if (this.selectedTag) {
      filtered = filtered.filter(g => g.tags?.includes(this.selectedTag));
    }

    this.filteredGigs = filtered;
  }

  viewGigDetail(gigId: string) {
    window.location.href = '/gigs/' + gigId;
  }

  createGig() {
    window.location.href = '/gigs/manage/create';
  }

  editGig(gigId: string, event: any) {
    event.stopPropagation();
    window.location.href = '/gigs/manage/' + gigId;
  }

  deleteGig(gigId: string, event: any) {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this gig?')) {
      this.api.delete<{ message: string }>('/gigs/' + gigId).subscribe({
        next: () => this.loadGigs()
      });
    }
  }

  approveGig(gigId: string, event: any) {
    event.stopPropagation();
    this.api.put<{ message: string }>('/gigs/' + gigId + '/approve', {}).subscribe({
      next: () => this.loadGigs()
    });
  }

  rejectGig(gigId: string, event: any) {
    event.stopPropagation();
    this.api.put<{ message: string }>('/gigs/' + gigId + '/reject', {}).subscribe({
      next: () => this.loadGigs()
    });
  }

  doRefresh(event: any) {
    this.loadGigs();
    setTimeout(() => event.target.complete(), 1000);
  }

  get userRole(): string | null {
    return this.authService.getUserRole();
  }
}
