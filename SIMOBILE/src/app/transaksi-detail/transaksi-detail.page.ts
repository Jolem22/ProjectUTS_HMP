import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TransaksiService, Transaksi } from '../services/transaksi';
import { pesanErrorApi } from '../services/api-error';

@Component({
  selector: 'app-transaksi-detail',
  templateUrl: './transaksi-detail.page.html',
  styleUrls: ['./transaksi-detail.page.scss'],
  standalone: false,
})
export class TransaksiDetailPage {
  transaksi: Transaksi | undefined;
  loading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private transaksiService: TransaksiService,
    private cdr: ChangeDetectorRef,
  ) { }

  ionViewWillEnter() {
    this.muatTransaksi();
  }

  muatTransaksi() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loading = true;
      this.errorMessage = '';
      this.transaksi = undefined;
      this.transaksiService.getTransaksiById(id).subscribe({
        next: transaksi => {
          this.transaksi = transaksi;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: error => {
          this.errorMessage = pesanErrorApi(error, 'memuat detail transaksi', 'Transaksi');
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
    }
  }
}
