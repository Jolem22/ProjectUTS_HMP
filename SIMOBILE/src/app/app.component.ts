import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { onAuthStateChanged, Unsubscribe } from 'firebase/auth';
import { AuthService } from './services/auth';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnDestroy {
  username = 'kasir';
  password = '';
  isAuthenticated = false;
  authReady = false;
  loading = false;
  errorMessage = '';
  private unsubscribe: Unsubscribe;

  constructor(private authService: AuthService, private cdr: ChangeDetectorRef) {
    document.body.classList.toggle('dark', (localStorage.getItem('app_dark_mode') ?? '') === 'true');
    this.unsubscribe = onAuthStateChanged(this.authService.auth, user => {
      this.isAuthenticated = !!user;
      this.authReady = true;
      this.cdr.markForCheck();
    });
    defineCustomElements(window);
  }

  async login() {
    this.loading = true;
    this.errorMessage = '';
    try {
      await this.authService.login(this.username, this.password);
      this.password = '';
    } catch {
      this.errorMessage = 'Login gagal. Periksa username dan password.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  ngOnDestroy() {
    this.unsubscribe();
  }
}
