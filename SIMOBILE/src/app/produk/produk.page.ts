import { ChangeDetectorRef, Component } from '@angular/core';
import { ProdukService, Produk } from '../services/produk';
import { pesanErrorApi } from '../services/api-error';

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

  gambarDefault: string = 'https://ubaya.cloud/no_image.jpg';

  constructor(private produkService: ProdukService, private cdr: ChangeDetectorRef) { }

  ionViewWillEnter() {
    this.muatProduk();
  }

  muatProduk() {
    this.loading = true;
    this.errorMessage = '';
    this.produkService.getProduks().subscribe({
      next: data => {
        this.produks = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage = pesanErrorApi(error, 'memuat produk', 'Produk');
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  selectedCategory: string = 'Semua';
  daftarKategori: string[] = ['Semua', 'Sembako', 'Makanan', 'Minuman', 'Mandi'];

  filteredProduks() {
    return this.produks.filter((p) => {
      const matchName = p.nama.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchCat = this.selectedCategory === 'Semua' ? true : p.kategori === this.selectedCategory;
      return matchName && matchCat;
    });
  }
}
