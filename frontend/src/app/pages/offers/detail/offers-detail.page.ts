import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Offer } from '../../../models/offer.model';
import { Proposal } from '../../../models/proposal.model';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-offers-detail',
  templateUrl: './offers-detail.page.html',
  styleUrls: ['./offers-detail.page.scss'],
  standalone: false,
})
export class OffersDetailPage implements OnInit {
  offer: Offer | null = null;
  proposals: Proposal[] = [];
  isOwnOffer: boolean = false;
  isFreelancer: boolean = false;
  isLoading: boolean = true;
  showProposalForm: boolean = false;
  isSubmitting: boolean = false;

  proposalAmount: number = 0;
  proposalMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private authService: AuthService,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.loadData();
  }

  ionViewWillEnter() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    const offerId = this.route.snapshot.paramMap.get('id');
    const userId = this.authService.getUserId();
    this.isFreelancer = this.authService.getUserRole() === 'freelancer';

    this.api.get<{offer: Offer}>(`/offers/${offerId}`).subscribe({
      next: (response) => {
        this.offer = response.offer;
        if (this.offer) {
          this.offer.client_name = this.offer.client?.full_name || 'Unknown';
          this.isOwnOffer = userId === this.offer.client_id;
          this.proposals = (this.offer.proposals || []).map((p: any) => {
            p.freelancer_name = p.freelancer?.full_name || 'Freelancer';
            return p;
          });
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  submitProposal() {
    if (this.proposalAmount <= 0 || !this.proposalMessage.trim()) {
      this.showToast('Please fill in all fields', 'warning');
      return;
    }

    this.isSubmitting = true;
    this.api.post<{proposal: Proposal}>('/proposals', {
      offer_id: this.offer?._id,
      amount: this.proposalAmount,
      message: this.proposalMessage.trim()
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showProposalForm = false;
        this.proposalAmount = 0;
        this.proposalMessage = '';
        this.showToast('Proposal submitted!', 'success');
      },
      error: (error) => {
        this.isSubmitting = false;
        this.showToast(error.message || 'Failed to submit', 'danger');
      }
    });
  }

  contactClient() {
    if (this.offer?.client_id) {
      window.location.href = '/messages/' + this.offer.client_id;
    }
  }

  async acceptProposal(proposalId: string) {
    this.api.put<{proposal: Proposal}>(`/proposals/${proposalId}`, {status: 'accepted'}).subscribe({
      next: () => {
        this.showToast('Proposal accepted!', 'success');
        this.loadData();
      },
      error: (error) => {
        this.showToast(error.message || 'Failed to accept', 'danger');
      }
    });
  }

  async rejectProposal(proposalId: string) {
    this.api.put<{proposal: Proposal}>(`/proposals/${proposalId}`, {status: 'rejected'}).subscribe({
      next: () => {
        this.showToast('Proposal rejected', 'warning');
        this.loadData();
      },
      error: (error) => {
        this.showToast(error.message || 'Failed to reject', 'danger');
      }
    });
  }

  contactFreelancer(freelancerId: string) {
    if (freelancerId) {
      window.location.href = '/messages/' + freelancerId;
    }
  }

  markCompleted() {
    this.api.put(`/offers/${this.offer?._id}`, {status: 'completed'}).subscribe({
      next: () => {
        this.showToast('Project marked as completed!', 'success');
        this.loadData();
      },
      error: (error) => {
        this.showToast(error.message || 'Failed to update', 'danger');
      }
    });
  }

  async cancelOffer() {
    const alert = await this.alertController.create({
      header: 'Cancel Offer',
      message: 'Are you sure you want to cancel this offer?',
      buttons: [
        { text: 'No', role: 'cancel' },
        {
          text: 'Yes, Cancel',
          role: 'destructive',
          handler: () => {
            this.api.put(`/offers/${this.offer?._id}`, {status: 'cancelled'}).subscribe({
              next: () => {
                this.showToast('Offer cancelled', 'warning');
                this.loadData();
              },
              error: (error) => {
                this.showToast(error.message || 'Failed to cancel', 'danger');
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, color, duration: 3000 });
    toast.present();
  }
}
