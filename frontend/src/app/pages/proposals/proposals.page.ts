import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Proposal } from '../../models/proposal.model';

@Component({
  selector: 'app-proposals',
  templateUrl: './proposals.page.html',
  styleUrls: ['./proposals.page.scss'],
  standalone: false,
})
export class ProposalsPage implements OnInit {
  proposals: Proposal[] = [];
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadProposals();
  }

  ionViewWillEnter() {
    this.loadProposals();
  }

  loadProposals() {
    this.isLoading = true;

    this.api.get<{ proposals: Proposal[] }>('/proposals').subscribe({
      next: (response) => {
        this.proposals = (response.proposals || []).map(p => {
          p.freelancer_name = p.freelancer?.full_name || 'Freelancer';
          p.offer_title = p.offer?.title || 'Offer';
          return p;
        });
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  viewOffer(offerId: string) {
    window.location.href = '/offers/' + offerId;
  }

  doRefresh(event: any) {
    this.loadProposals();
    setTimeout(() => event.target.complete(), 1000);
  }
}
