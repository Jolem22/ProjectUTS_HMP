import { Component } from '@angular/core';

@Component({
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.page.html',
  styleUrls: ['./pengaturan.page.scss'],
  standalone: false,
})
export class PengaturanPage {
  isDarkMode: boolean = false;

  constructor() {
    this.isDarkMode = (localStorage.getItem('app_dark_mode') ?? '') === 'true';
    document.body.classList.toggle('dark', this.isDarkMode);
  }

  toggleDarkMode() {
    localStorage.setItem('app_dark_mode', String(this.isDarkMode));
    document.body.classList.toggle('dark', this.isDarkMode);
  }
}
