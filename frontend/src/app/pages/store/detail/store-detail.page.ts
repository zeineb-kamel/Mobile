import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Product } from '../../../models/product.model';
import { ToastController } from '@ionic/angular';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-store-detail',
  templateUrl: './store-detail.page.html',
  styleUrls: ['./store-detail.page.scss'],
  standalone: false,
})
export class StoreDetailPage implements OnInit {
  product: Product | null = null;
  isLoading: boolean = true;
  isOwnProduct: boolean = false;
  hasPurchased: boolean = false;
  downloadToken: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private authService: AuthService,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadProduct();
  }

  ionViewWillEnter() {
    this.loadProduct();
  }

  loadProduct() {
    this.isLoading = true;
    const productId = this.route.snapshot.paramMap.get('id');

    this.api.get<{product: Product}>(`/products/${productId}`).subscribe({
      next: (response) => {
        this.product = response.product;
        if (this.product) {
          this.product.seller_name = this.product.seller?.full_name || 'Unknown';
          this.product.license = this.product.license_type || 'Standard License';
          this.isOwnProduct = this.authService.getUserId() === this.product.seller_id;
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  async buyProduct() {
    if (!this.authService.isLoggedIn()) {
      window.location.href = '/login';
      return;
    }

    this.api.post<{msg: string; order: any; download_token?: string}>(`/products/${this.product?._id}/purchase`, {}).subscribe({
      next: (response) => {
        this.hasPurchased = true;
        if (response.download_token) {
          this.downloadToken = response.download_token;
        }
        if (response.order?.download_token) {
          this.downloadToken = response.order.download_token;
        }
        this.showToast(response.msg || 'Purchase successful!', 'success');
      },
      error: (error) => {
        this.showToast(error.message || 'Purchase failed', 'danger');
      }
    });
  }

  downloadProduct() {
    if (this.downloadToken) {
      const url = environment.apiUrl + '/products/download/' + this.downloadToken;
      window.open(url, '_blank');
    } else if (this.product?.file_url) {
      window.open(this.product.file_url, '_blank');
    } else {
      this.showToast('No download available', 'warning');
    }
  }

  contactSeller() {
    if (this.product?.seller_id) {
      window.location.href = '/messages/' + this.product.seller_id;
    }
  }

  editProduct() {
    window.location.href = '/store/manage/' + this.product?._id;
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, color, duration: 3000 });
    toast.present();
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }
}
