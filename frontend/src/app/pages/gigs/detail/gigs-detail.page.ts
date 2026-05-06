import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Gig } from '../../../models/gig.model';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-gigs-detail',
  templateUrl: './gigs-detail.page.html',
  styleUrls: ['./gigs-detail.page.scss'],
  standalone: false,
})
export class GigsDetailPage implements OnInit {
  gig: Gig | null = null;
  isOwnGig: boolean = false;
  isLoading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private authService: AuthService,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.loadGig();
  }

  ionViewWillEnter() {
    this.loadGig();
  }

  loadGig() {
    this.isLoading = true;
    const gigId = this.route.snapshot.paramMap.get('id');

    this.api.get<{gig: Gig}>(`/gigs/${gigId}`).subscribe({
      next: (response) => {
        this.gig = response.gig;
        if (this.gig) {
          this.gig.freelancer_name = this.gig.freelancer?.full_name || 'Unknown';
          this.isOwnGig = this.authService.getUserId() === this.gig.freelancer_id;
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  contactFreelancer() {
    window.location.href = '/messages/' + this.gig?.freelancer_id;
  }

  editGig() {
    window.location.href = '/gigs/manage/' + this.gig?._id;
  }

  async deleteGig() {
    const alert = await this.alertController.create({
      header: 'Delete Gig',
      message: 'Are you sure you want to delete this gig?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.api.delete(`/gigs/${this.gig?._id}`).subscribe({
              next: () => {
                this.showToast('Gig deleted', 'success');
                window.location.href = '/gigs';
              },
              error: (error) => {
                this.showToast(error.message || 'Failed to delete', 'danger');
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
