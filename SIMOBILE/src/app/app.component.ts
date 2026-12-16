import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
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
  isOnline = navigator.onLine;
  splashVisible = true;
  currentUrl = '';
  private readonly splashStartTime = Date.now();
  private splashTimer?: ReturnType<typeof setTimeout>;
  private unsubscribe: Unsubscribe;
  private routerSubscription: Subscription;

   private handleOnline = () => {
    this.isOnline = true;
    this.cdr.detectChanges();
    console.log('Internet terhubung');
  };

  private handleOffline = () => {
    this.isOnline = false;
    this.cdr.detectChanges();
    console.log('Internet terputus');
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    document.body.classList.toggle(
      'dark',
      (localStorage.getItem('app_dark_mode') ?? '') === 'true'
    );

    this.currentUrl = this.router.url;
    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.currentUrl = (event as NavigationEnd).urlAfterRedirects;
        this.cdr.markForCheck();
      });

    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);

    this.unsubscribe = onAuthStateChanged(this.authService.auth, (user) => {
      const firstAuthCheck = !this.authReady;
      this.isAuthenticated = !!user;
      this.authReady = true;

      if (firstAuthCheck) {
        const elapsed = Date.now() - this.splashStartTime;
        const remaining = Math.max(0, 1800 - elapsed);

        this.splashTimer = setTimeout(() => {
          this.splashVisible = false;
          this.cdr.detectChanges();
        }, remaining);
      }

      this.cdr.markForCheck();
    });
    defineCustomElements(window);
  }

  checkConnection() {
    this.isOnline = navigator.onLine;
    this.cdr.markForCheck();
  }

  tampilLayarOffline(): boolean {
    if (this.splashVisible || this.isOnline) {
      return false;
    }
    if (!this.isAuthenticated) {
      return true;
    }
    return this.currentUrl.split('?')[0] !== '/produk';
  }

  bukaProduk() {
    this.router.navigateByUrl('/produk');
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
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
    this.routerSubscription.unsubscribe();
    this.unsubscribe();
  }
}
