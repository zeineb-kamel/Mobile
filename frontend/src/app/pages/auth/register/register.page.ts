import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false,
})
export class RegisterPage {
  fullName: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  role: string = 'freelancer';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private alertController: AlertController
  ) {}

  async register() {
    if (!this.fullName.trim() || !this.email.trim() || !this.password.trim() || !this.confirmPassword.trim()) {
      this.showAlert('Missing Fields', 'Please fill in all fields');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showAlert('Password Mismatch', 'Passwords do not match');
      return;
    }

    if (this.password.length < 6) {
      this.showAlert('Weak Password', 'Password must be at least 6 characters');
      return;
    }

    this.isLoading = true;
    this.authService.register({
      email: this.email.trim(),
      password: this.password,
      full_name: this.fullName.trim(),
      role: this.role
    }).subscribe({
      next: (response) => {
        this.isLoading = false;
        const role = response.user?.role;
        if (role === 'freelancer') {
          window.location.href = '/onboarding';
        } else {
          window.location.href = '/home';
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.showAlert('Registration Failed', error.message || 'Could not create account');
      }
    });
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK'],
      cssClass: 'error-alert'
    });
    await alert.present();
  }

  goToLogin() {
    window.location.href = '/login';
  }
}
