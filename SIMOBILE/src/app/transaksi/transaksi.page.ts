import { ChangeDetectorRef, Component } from '@angular/core';
import { TransaksiService, Transaksi } from '../services/transaksi';
import { pesanErrorApi } from '../services/api-error';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false,
})
export class TransaksiPage {
  riwayat: Transaksi[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private transaksiService: TransaksiService,
    private cdr: ChangeDetectorRef,
  ) { }

  ionViewWillEnter() {
    this.muatRiwayat();
  }

  muatRiwayat() {
    this.loading = true;
    this.errorMessage = '';
    this.transaksiService.getRiwayat().subscribe({
      next: data => {
        this.riwayat = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage = pesanErrorApi(error, 'memuat transaksi', 'Transaksi');
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
