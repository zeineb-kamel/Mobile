import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Offer } from '../../../models/offer.model';

@Component({
  selector: 'app-offers-list',
  templateUrl: './offers-list.page.html',
  styleUrls: ['./offers-list.page.scss'],
  standalone: false,
})
export class OffersListPage implements OnInit {
  offers: Offer[] = [];
  filteredOffers: Offer[] = [];
  searchQuery: string = '';
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadOffers();
  }

  ionViewWillEnter() {
    this.loadOffers();
  }

  loadOffers() {
    this.isLoading = true;
    const role = this.userRole;
    let endpoint = '/offers?status=open';
    if (role === 'client') {
      endpoint = '/offers/mine';
    } else if (role === 'admin') {
      endpoint = '/offers';
    }
    this.api.get<{ offers: Offer[] }>(endpoint).subscribe({
      next: (response) => {
        this.offers = (response.offers || []).map(o => {
          o.client_name = o.client?.full_name || 'Client';
          return o;
        });
        this.filteredOffers = [...this.offers];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  filterOffers(event: any) {
    const query = event.detail?.value?.toLowerCase() || '';
    this.searchQuery = query;

    if (!query.trim()) {
      this.filteredOffers = [...this.offers];
      return;
    }

    this.filteredOffers = this.offers.filter(o =>
      o.title.toLowerCase().includes(query) ||
      o.description.toLowerCase().includes(query)
    );
  }

  viewOffer(offerId: string) {
    window.location.href = '/offers/' + offerId;
  }

  createOffer() {
    window.location.href = '/offers/create/new';
  }

  editOffer(offerId: string, event: any) {
    event.stopPropagation();
    window.location.href = '/offers/' + offerId;
  }

  deleteOffer(offerId: string, event: any) {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this offer?')) {
      this.api.delete<{ message: string }>('/offers/' + offerId).subscribe({
        next: () => this.loadOffers()
      });
    }
  }

  submitProposal(offerId: string, event: any) {
    event.stopPropagation();
    window.location.href = '/offers/' + offerId;
  }

  doRefresh(event: any) {
    this.loadOffers();
    setTimeout(() => event.target.complete(), 1000);
  }

  get userRole(): string | null {
    return this.authService.getUserRole();
  }
}
