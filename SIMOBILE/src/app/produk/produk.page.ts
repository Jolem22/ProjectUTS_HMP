import { ChangeDetectorRef, Component } from '@angular/core';
import { ProdukService, Produk } from '../services/produk';
import { pesanErrorApi } from '../services/api-error';
import { DexieService } from '../services/dexie';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage {
  produks: Produk[] = [];
  loading = false;
  errorMessage = '';
  searchQuery: string = '';
  isOffline: boolean = !navigator.onLine;

  gambarDefault: string = 'https://ubaya.fun/no_image.jpg';
  selectedCategory: string = 'Semua';
  daftarKategori: string[] = ['Semua', 'Sembako', 'Makanan', 'Minuman', 'Mandi'];

  private onlineListener = () => {
    this.isOffline = false;
    this.muatProduk(true);
  };

  private offlineListener = () => {
    this.isOffline = true;
    this.cdr.markForCheck();
  };

  constructor(
    private produkService: ProdukService,
    private cdr: ChangeDetectorRef,
    private dexieService: DexieService
  ) { }

  ionViewWillEnter() {
    this.muatProduk(false);
  }

  ngOnInit() {
    window.addEventListener('online', this.onlineListener);
    window.addEventListener('offline', this.offlineListener);
  }

  async muatProduk(autoSync = false) {
    this.loading = true;
    this.errorMessage = '';

    if (navigator.onLine) {
      this.isOffline = false;
      this.produkService.getProduks().subscribe({
        next: async data => {
          this.produks = data;
          await this.dexieService.simpanCacheProduk(data);
          this.loading = false;
          this.cdr.markForCheck();

          if (autoSync) {
            alert('Koneksi kembali normal. Data katalog produk telah disinkronkan.');
          }
        },
        error: async error => {
          this.isOffline = true;
          const cached = await this.dexieService.ambilCacheProduk();
          if (cached.length > 0) {
            this.produks = cached;
          } else {
            this.errorMessage = pesanErrorApi(error, 'memuat produk', 'Produk');
          }
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
    } else {
      this.isOffline = true;
      this.produks = await this.dexieService.ambilCacheProduk();
      if (this.produks.length === 0) {
        this.errorMessage = 'Tidak ada koneksi internet dan belum ada data cache tersimpan.';
      }
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  filteredProduks() {
    return this.produks.filter((p) => {
      const matchName = p.nama.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchCat = this.selectedCategory === 'Semua' ? true : p.kategori === this.selectedCategory;
      return matchName && matchCat;
    });
  }
}
