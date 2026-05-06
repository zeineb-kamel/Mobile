import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})
export class ProfilePage implements OnInit {
  
  user: any = {};
  isLoading = true;
  isSaving = false;
  editMode = false;
  userRole: string = '';
  
  // Client-specific data
  purchaseHistory: any[] = [];
  postedOffers: any[] = [];
  showPurchases: boolean = false;
  showOffers: boolean = false;
  
  // Edit form fields
  editName = '';
  editBio = '';
  editSkills: string[] = [];
  editPhone = '';
  skillInput = '';
  editAvatarUrl = '';
  
  constructor(
    private api: ApiService,
    private authService: AuthService
  ) {}
  
  ngOnInit() { this.loadProfile(); }
  
  getStatusClass(status: string): string {
    switch(status) {
      case 'active': case 'approved': return 'status-active';
      case 'pending': return 'status-pending';
      case 'rejected': case 'blocked': return 'status-rejected';
      default: return 'status-default';
    }
  }
  
  loadProfile() {
    this.isLoading = true;
    this.userRole = this.authService.getUserRole() || '';
    this.api.get<{user: any}>('/auth/me').subscribe({
      next: (res) => {
        this.user = res.user || res;
        this.isLoading = false;
        this.loadClientData();
      },
      error: () => { this.isLoading = false; }
    });
  }
  
  loadClientData() {
    if (this.userRole === 'client') {
      // Load purchase history
      this.api.get<{ orders: any[] }>('/orders/mine').subscribe({
        next: (res) => {
          this.purchaseHistory = (res.orders || []).map((o: any) => {
            o.product_name = o.product?.title || 'Product';
            return o;
          });
        },
        error: () => {}
      });
      // Load posted offers
      this.api.get<{ offers: any[] }>('/offers/mine').subscribe({
        next: (res) => {
          this.postedOffers = (res.offers || []).slice(0, 10);
        },
        error: () => {}
      });
    }
  }
  
  toggleEdit() {
    if (!this.editMode) {
      this.editName = this.user.full_name || '';
      this.editBio = this.user.bio || '';
      this.editSkills = [...(this.user.skills || [])];
      this.editPhone = this.user.phone || '';
      this.editAvatarUrl = this.user.avatar_url || '';
    }
    this.editMode = !this.editMode;
  }
  
  addSkill() {
    const skill = this.skillInput.trim();
    if (skill && !this.editSkills.includes(skill)) {
      this.editSkills.push(skill);
    }
    this.skillInput = '';
  }
  
  removeSkill(skill: string) {
    this.editSkills = this.editSkills.filter(s => s !== skill);
  }
  
  triggerFileInput() {
    const input = document.querySelector<HTMLInputElement>('#profile-photo-input');
    if (input) input.click();
  }

  onPhotoSelected(event: any) {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.editAvatarUrl = e.target.result;
    };
    reader.readAsDataURL(file);
  }
  
  saveProfile() {
    this.isSaving = true;
    const data: any = {
      full_name: this.editName,
      bio: this.editBio,
      skills: this.editSkills,
      phone: this.editPhone,
      avatar_url: this.editAvatarUrl,
    };
    
    this.api.put<{user: any}>('/auth/profile', data).subscribe({
      next: (res) => {
        this.user = res.user || res;
        this.authService.updateUserData(res.user || res);
        this.editMode = false;
        this.isSaving = false;
      },
      error: () => { this.isSaving = false; }
    });
  }
  
  navigateTo(path: string) {
    window.location.href = path;
  }
  
  get userInitial(): string {
    const name = this.user?.full_name || this.authService.getUserName();
    return name ? name.charAt(0).toUpperCase() : '?';
  }
}
