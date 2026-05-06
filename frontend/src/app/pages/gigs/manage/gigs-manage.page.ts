import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Gig } from '../../../models/gig.model';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-gigs-manage',
  templateUrl: './gigs-manage.page.html',
  styleUrls: ['./gigs-manage.page.scss'],
  standalone: false,
})
export class GigsManagePage implements OnInit {
  isEditing: boolean = false;
  gigId: string | null = null;
  isLoading: boolean = false;
  isSaving: boolean = false;

  title: string = '';
  description: string = '';
  price: number = 0;
  tags: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.gigId = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.gigId;

    if (this.isEditing && this.gigId) {
      this.loadGig();
    }
  }

  loadGig() {
    this.isLoading = true;
    this.api.get<Gig>(`/gigs/${this.gigId}`).subscribe({
      next: (gig) => {
        this.title = gig.title;
        this.description = gig.description;
        this.price = gig.price;
        this.tags = gig.tags?.join(', ') || '';
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  async saveGig() {
    if (!this.title.trim() || !this.description.trim() || this.price <= 0) {
      this.showToast('Please fill in all required fields', 'warning');
      return;
    }

    this.isSaving = true;
    const gigData = {
      title: this.title.trim(),
      description: this.description.trim(),
      price: this.price,
      tags: this.tags.split(',').map(t => t.trim()).filter(t => t)
    };

    const request = this.isEditing
      ? this.api.put<Gig>(`/gigs/${this.gigId}`, gigData)
      : this.api.post<Gig>('/gigs', gigData);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.showToast(this.isEditing ? 'Gig updated!' : 'Gig created!', 'success');
        window.location.href = '/gigs';
      },
      error: (error) => {
        this.isSaving = false;
        this.showToast(error.message || 'Failed to save gig', 'danger');
      }
    });
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, color, duration: 3000 });
    toast.present();
  }
}
