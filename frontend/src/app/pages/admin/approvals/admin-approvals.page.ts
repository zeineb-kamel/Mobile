import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-admin-approvals',
  templateUrl: './admin-approvals.page.html',
  styleUrls: ['./admin-approvals.page.scss'],
  standalone: false,
})
export class AdminApprovalsPage implements OnInit {
  activeTab: string = 'gigs';

  pendingGigs: any[] = [];
  pendingProducts: any[] = [];
  pendingUsers: any[] = [];

  isLoadingGigs: boolean = true;
  isLoadingProducts: boolean = true;
  isLoadingUsers: boolean = true;

  constructor(
    private api: ApiService,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadPendingGigs();
    this.loadPendingProducts();
    this.loadPendingUsers();
  }

  ionViewWillEnter() {
    this.loadPendingGigs();
    this.loadPendingProducts();
    this.loadPendingUsers();
  }

  loadPendingGigs() {
    this.isLoadingGigs = true;
    this.api.get<{ gigs: any[] }>('/gigs?status=pending').subscribe({
      next: (response) => {
        this.pendingGigs = response.gigs || [];
        this.isLoadingGigs = false;
      },
      error: () => { this.isLoadingGigs = false; }
    });
  }

  loadPendingProducts() {
    this.isLoadingProducts = true;
    this.api.get<{ products: any[] }>('/products?status=pending').subscribe({
      next: (response) => {
        this.pendingProducts = response.products || [];
        this.isLoadingProducts = false;
      },
      error: () => { this.isLoadingProducts = false; }
    });
  }

  loadPendingUsers() {
    this.isLoadingUsers = true;
    this.api.get<{ users: any[] }>('/admin/users?status=pending').subscribe({
      next: (response) => {
        this.pendingUsers = response.users || [];
        this.isLoadingUsers = false;
      },
      error: () => { this.isLoadingUsers = false; }
    });
  }

  approveGig(gigId: string) {
    this.api.put(`/gigs/${gigId}/approve`, {}).subscribe({
      next: () => {
        this.showToast('Gig approved!', 'success');
        this.loadPendingGigs();
      },
      error: (error) => { this.showToast(error.message, 'danger'); }
    });
  }

  rejectGig(gigId: string) {
    this.api.put(`/gigs/${gigId}/reject`, {}).subscribe({
      next: () => {
        this.showToast('Gig rejected', 'warning');
        this.loadPendingGigs();
      },
      error: (error) => { this.showToast(error.message, 'danger'); }
    });
  }

  approveProduct(productId: string) {
    this.api.put(`/products/${productId}/approve`, {}).subscribe({
      next: () => {
        this.showToast('Product approved!', 'success');
        this.loadPendingProducts();
      },
      error: (error) => { this.showToast(error.message, 'danger'); }
    });
  }

  rejectProduct(productId: string) {
    this.api.put(`/products/${productId}/reject`, {}).subscribe({
      next: () => {
        this.showToast('Product rejected', 'warning');
        this.loadPendingProducts();
      },
      error: (error) => { this.showToast(error.message, 'danger'); }
    });
  }

  approveUser(userId: string) {
    this.api.put(`/admin/users/${userId}/status`, {status: 'active'}).subscribe({
      next: () => {
        this.showToast('User approved!', 'success');
        this.loadPendingUsers();
      },
      error: (error) => { this.showToast(error.message, 'danger'); }
    });
  }

  rejectUser(userId: string) {
    this.api.put(`/admin/users/${userId}/status`, {status: 'rejected'}).subscribe({
      next: () => {
        this.showToast('User rejected', 'warning');
        this.loadPendingUsers();
      },
      error: (error) => { this.showToast(error.message, 'danger'); }
    });
  }

  segmentChanged(event: any) {
    this.activeTab = event.detail.value;
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, color, duration: 3000 });
    toast.present();
  }

  doRefresh(event: any) {
    this.loadPendingGigs();
    this.loadPendingProducts();
    this.loadPendingUsers();
    setTimeout(() => event.target.complete(), 1000);
  }
}
