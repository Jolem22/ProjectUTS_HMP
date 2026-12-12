import { ChangeDetectorRef, Component } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ProdukService, Produk } from '../services/produk';
import { TransaksiService, Transaksi } from '../services/transaksi';
import { pesanErrorApi } from '../services/api-error';

interface ProdukTerlaris {
  nama: string;
  total: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})

export class DashboardPage {
  produkTerlaris: ProdukTerlaris[] = [];
  transaksiList: Transaksi[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private produkService: ProdukService,
    private transaksiService: TransaksiService,
    private cdr: ChangeDetectorRef,
  ) { }

  ionViewWillEnter() {
    this.muatDashboard();
  }

  muatDashboard() {
    this.loading = true;
    this.errorMessage = '';
    forkJoin({
      produks: this.produkService.getProduks(),
      transaksi: this.transaksiService.getRiwayat(),
    }).subscribe({
      next: data => {
        this.transaksiList = data.transaksi;
        this.hitungProdukTerlaris(data.produks, data.transaksi);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage = pesanErrorApi(error, 'memuat dashboard');
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  hitungProdukTerlaris(produks: Produk[], riwayat: Transaksi[]) {
    const hasil: ProdukTerlaris[] = [];

    for (const p of produks) {
      let total = 0;
      for (const t of riwayat) {
        for (const item of t.items) {
          if (item.produk.id === p.id) {
            total += item.quantity;
          }
        }
      }
      hasil.push({ nama: p.nama, total: total });
    }

    hasil.sort((a, b) => b.total - a.total);
    this.produkTerlaris = hasil;
  }

  rupiah(angka: number): string {
    return 'Rp ' + angka.toFixed(0);
  }
}
