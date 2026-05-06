import { Component } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: false,
})
export class OnboardingPage {
  step: number = 1;
  totalSteps: number = 6;

  // Step 2: Basic Info
  fullName: string = '';

  // Step 3: Bio & Skills
  bio: string = '';
  skills: string[] = [];
  skillInput: string = '';

  // Step 4: CV
  cvFileName: string = '';
  cvUploaded: boolean = false;

  // Step 5: Portfolio
  githubUrl: string = '';
  websiteUrl: string = '';

  isLoading: boolean = false;

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) {}

  get progressPercent(): number {
    return (this.step / this.totalSteps) * 100;
  }

  nextStep() { if (this.step < this.totalSteps) this.step++; }
  prevStep() { if (this.step > 1) this.step--; }

  addSkill() {
    const skill = this.skillInput.trim();
    if (skill && !this.skills.includes(skill)) {
      this.skills.push(skill);
    }
    this.skillInput = '';
  }

  removeSkill(skill: string) {
    this.skills = this.skills.filter(s => s !== skill);
  }

  uploadCV(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.cvFileName = file.name;
      this.cvUploaded = true;
    }
  }

  submitForReview() {
    this.isLoading = true;
    // Call API to update profile with pending status
    this.api.put<{user: any}>('/auth/profile', {
      full_name: this.fullName,
      bio: this.bio,
      skills: this.skills,
      status: 'pending'
    }).subscribe({
      next: (response) => {
        // Store updated user data so AuthGuard sees 'pending' status
        if (response.user) {
          this.authService.updateUserData(response.user);
        }
        this.isLoading = false;
        window.location.href = '/profile-status';
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  goToDashboard() {
    window.location.href = '/gigs';
  }
}
