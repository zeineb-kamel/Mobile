import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-offers-create',
  templateUrl: './offers-create.page.html',
  styleUrls: ['./offers-create.page.scss'],
  standalone: false,
})
export class OffersCreatePage {
  title: string = '';
  description: string = '';
  budget: number = 0;
  deadline: string = '';
  isSaving: boolean = false;

  constructor(
    private api: ApiService,
    private router: Router,
    private toastController: ToastController
  ) {}

  async createOffer() {
    if (!this.title.trim() || !this.description.trim() || this.budget <= 0 || !this.deadline) {
      this.showToast('Please fill in all fields', 'warning');
      return;
    }

    this.isSaving = true;
    this.api.post('/offers', {
      title: this.title.trim(),
      description: this.description.trim(),
      budget: this.budget,
      deadline: this.deadline
    }).subscribe({
      next: () => {
        this.isSaving = false;
        this.showToast('Offer created!', 'success');
        window.location.href = '/offers';
      },
      error: (error) => {
        this.isSaving = false;
        this.showToast(error.message || 'Failed to create offer', 'danger');
      }
    });
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, color, duration: 3000 });
    toast.present();
  }
}
