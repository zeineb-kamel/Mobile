import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Product } from '../../../models/product.model';

@Component({
  selector: 'app-store-list',
  templateUrl: './store-list.page.html',
  styleUrls: ['./store-list.page.scss'],
  standalone: false,
})
export class StoreListPage implements OnInit {
  products: Product[] = [];
  myProducts: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  selectedCategory: string = '';
  searchQuery: string = '';
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  ionViewWillEnter() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;
    this.api.get<{ products: Product[] }>('/products?status=approved').subscribe({
      next: (response) => {
        this.products = (response.products || []).map(p => {
          p.seller_name = p.seller?.full_name || 'Seller';
          return p;
        });
        this.extractCategories();
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
    if (this.isLoggedIn) {
      this.api.get<{ products: Product[] }>('/products/mine').subscribe({
        next: (response) => {
          this.myProducts = (response.products || []).map(p => {
            p.seller_name = p.seller?.full_name || 'Seller';
            return p;
          });
        }
      });
    } else {
      this.myProducts = [];
    }
  }

  extractCategories() {
    const catSet = new Set<string>();
    this.products.forEach(p => {
      if (p.category) catSet.add(p.category);
    });
    this.categories = Array.from(catSet).sort();
  }

  filterProducts(event: any) {
    this.searchQuery = event.detail?.value || '';
    this.applyFilters();
  }

  filterByCategory(category: string) {
    this.selectedCategory = this.selectedCategory === category ? '' : category;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.products];

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.tags?.some(t => t.toLowerCase().includes(query))
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter(p => p.category === this.selectedCategory);
    }

    this.filteredProducts = filtered;
  }

  viewProduct(productId: string) {
    window.location.href = '/store/' + productId;
  }

  createProduct() {
    window.location.href = '/store/manage/create';
  }

  doRefresh(event: any) {
    this.loadProducts();
    setTimeout(() => event.target.complete(), 1000);
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get userRole(): string | null {
    return this.authService.getUserRole();
  }
}
