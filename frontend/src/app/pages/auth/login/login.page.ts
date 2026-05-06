import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private alertController: AlertController
  ) {}

  async login() {
    if (!this.email.trim() || !this.password.trim()) {
      this.showAlert('Missing Fields', 'Please fill in all fields');
      return;
    }

    this.isLoading = true;
    this.authService.login(this.email.trim(), this.password).subscribe({
      next: (response) => {
        this.isLoading = false;
        const role = response.user?.role;
        if (role === 'admin') {
          window.location.href = '/admin/dashboard';
        } else if (role === 'freelancer') {
          window.location.href = '/gigs';
        } else {
          window.location.href = '/home';
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.showAlert('Login Failed', error.message || 'Invalid email or password');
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

  goToRegister() {
    window.location.href = '/register';
  }
}
