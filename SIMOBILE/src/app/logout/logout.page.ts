import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-logout',
  templateUrl: './logout.page.html',
  styleUrls: ['./logout.page.scss'],
  standalone: false,
})
export class LogoutPage implements OnInit {
  errorMessage = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit() {
  }

  async logout() {
    this.loading = true;
    this.errorMessage = '';
    try {
      await this.authService.logout();
      localStorage.removeItem('simobile_logged_in');
      await this.router.navigateByUrl('/dashboard');
    } catch {
      this.errorMessage = 'Logout gagal. Silakan coba lagi.';
    } finally {
      this.loading = false;
    }
  }

}
