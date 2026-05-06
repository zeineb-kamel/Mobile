import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Product } from '../../../models/product.model';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-store-manage',
  templateUrl: './store-manage.page.html',
  styleUrls: ['./store-manage.page.scss'],
  standalone: false,
})
export class StoreManagePage implements OnInit {
  isEditing: boolean = false;
  productId: string | null = null;
  isLoading: boolean = false;
  isSaving: boolean = false;

  title: string = '';
  description: string = '';
  price: number = 0;
  version: string = '1.0.0';
  license: string = 'Standard License';
  category: string = '';
  tags: string = '';

  selectedFile: File | null = null;
  selectedFileName: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.productId = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.productId;

    if (this.isEditing && this.productId) {
      this.loadProduct();
    }
  }

  loadProduct() {
    this.isLoading = true;
    this.api.get<{product: Product}>(`/products/${this.productId}`).subscribe({
      next: (response) => {
        const p = response.product;
        this.title = p.title;
        this.description = p.description;
        this.price = p.price;
        this.version = p.version;
        this.license = p.license || p.license_type || '';
        this.category = p.category || '';
        this.tags = p.tags?.join(', ') || '';
        this.selectedFileName = p.file_url || '';
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
    }
  }

  async saveProduct() {
    if (!this.title.trim() || !this.description.trim() || this.price <= 0) {
      this.showToast('Please fill in all required fields', 'warning');
      return;
    }

    this.isSaving = true;

    // Use FormData to send file with product data
    const formData = new FormData();
    formData.append('title', this.title.trim());
    formData.append('description', this.description.trim());
    formData.append('price', this.price.toString());
    formData.append('version', this.version);
    formData.append('license_type', this.license);
    formData.append('category', this.category);
    formData.append('tags', JSON.stringify(this.tags.split(',').map(t => t.trim()).filter(t => t)));

    if (this.selectedFile) {
      formData.append('file', this.selectedFile, this.selectedFile.name);
    }

    if (this.isEditing && this.productId) {
      // For editing, use JSON (the backend PUT endpoint doesn't support FormData)
      const productData = {
        title: this.title.trim(),
        description: this.description.trim(),
        price: this.price,
        version: this.version,
        license_type: this.license,
        category: this.category,
        tags: this.tags.split(',').map(t => t.trim()).filter(t => t)
      };

      this.api.put<Product>(`/products/${this.productId}`, productData).subscribe({
        next: () => {
          this.isSaving = false;
          this.showToast('Product updated! It will need admin approval again.', 'success');
          window.location.href = '/store';
        },
        error: (error) => {
          this.isSaving = false;
          this.showToast(error.message || 'Failed to save product', 'danger');
        }
      });
    } else {
      // For new products, send FormData with file
      this.api.postFormData<Product>('/products', formData).subscribe({
        next: () => {
          this.isSaving = false;
          this.showToast('Product uploaded! Pending admin approval.', 'success');
          window.location.href = '/store';
        },
        error: (error) => {
          this.isSaving = false;
          this.showToast(error.message || 'Failed to save product', 'danger');
        }
      });
    }
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, color, duration: 3000 });
    toast.present();
  }
}
