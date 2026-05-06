import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-admin-categories',
  templateUrl: './admin-categories.page.html',
  styleUrls: ['./admin-categories.page.scss'],
  standalone: false,
})
export class AdminCategoriesPage implements OnInit {
  categories: { _id: string; name: string; type: string }[] = [];
  newCategoryName: string = '';
  newCategoryType: string = 'gig';
  isLoading: boolean = true;
  isSaving: boolean = false;

  constructor(
    private api: ApiService,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.loadCategories();
  }

  ionViewWillEnter() {
    this.loadCategories();
  }

  loadCategories() {
    this.isLoading = true;
    this.api.get<{ categories: any[] }>('/admin/categories').subscribe({
      next: (response) => {
        this.categories = response.categories || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  async addCategory() {
    if (!this.newCategoryName.trim()) {
      this.showToast('Please enter a category name', 'warning');
      return;
    }

    this.isSaving = true;
    this.api.post('/admin/categories', {
      name: this.newCategoryName.trim(),
      type: this.newCategoryType
    }).subscribe({
      next: () => {
        this.isSaving = false;
        this.newCategoryName = '';
        this.showToast('Category added!', 'success');
        this.loadCategories();
      },
      error: (error) => {
        this.isSaving = false;
        this.showToast(error.message || 'Failed to add category', 'danger');
      }
    });
  }

  async deleteCategory(categoryId: string) {
    const alert = await this.alertController.create({
      header: 'Delete Category',
      message: 'Are you sure you want to delete this category?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.api.delete(`/admin/categories/${categoryId}`).subscribe({
              next: () => {
                this.showToast('Category deleted', 'success');
                this.loadCategories();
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
