import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataProduk, ProdukService } from '../../services/produk';
import { pesanErrorApi } from '../../services/api-error';

@Component({
  selector: 'app-form-produk',
  templateUrl: './form-produk.page.html',
  styleUrls: ['./form-produk.page.scss'],
  standalone: false,
})
export class FormProdukPage {
  new_nama: string = '';
  new_kategori: string = '';
  new_harga_beli: number | null = null;
  new_harga_jual: number | null = null;
  new_stok: number | null = null;
  new_gambar: string = '';

  modeEdit: boolean = false;
  idProduk: string = '';
  produkSiap: boolean = false;
  gagalMemuat: boolean = false;
  sudahCoba: boolean = false;
  loading = false;
  errorMessage = '';

  halamanProduk: string = '/produk';

  daftarKategori: string[] = ['Sembako', 'Makanan', 'Minuman', 'Mandi'];

  gambarDefault: string = 'https://ubaya.cloud/no_image.jpg';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private produkService: ProdukService,
    private cdr: ChangeDetectorRef,
  ) { }

  ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id');
    this.bersihkanForm();
    if (id) {
      this.modeEdit = true;
      this.loading = true;
      this.produkService.getProdukById(id).subscribe({
        next: produk => {
          this.idProduk = produk.id;
          this.new_nama = produk.nama;
          this.new_kategori = produk.kategori;
          this.new_harga_beli = produk.harga_beli;
          this.new_harga_jual = produk.harga_jual;
          this.new_stok = produk.stok;
          this.new_gambar = produk.gambar;
          this.produkSiap = true;
          this.gagalMemuat = false;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: error => {
          this.errorMessage = pesanErrorApi(error, 'memuat produk untuk diedit', 'Produk');
          this.gagalMemuat = true;
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
    }
  }

  muatUlang() {
    this.ionViewWillEnter();
  }

  bersihkanForm() {
    this.modeEdit = false;
    this.idProduk = '';
    this.produkSiap = false;
    this.gagalMemuat = false;
    this.sudahCoba = false;
    this.loading = false;
    this.errorMessage = '';
    this.new_nama = '';
    this.new_kategori = '';
    this.new_harga_beli = null;
    this.new_harga_jual = null;
    this.new_stok = null;
    this.new_gambar = '';
  }

  angkaValid(nilai: number | null): boolean {
    return typeof nilai === 'number' && Number.isFinite(nilai);
  }

  errNama(): string {
    if (this.new_nama.trim() === '' && this.sudahCoba) {
      return 'Nama barang wajib diisi.';
    }
    return '';
  }

  errKategori(): string {
    if (this.new_kategori.trim() === '' && this.sudahCoba) {
      return 'Kategori wajib dipilih.';
    }
    return '';
  }

  errHargaBeli(): string {
    if (!this.angkaValid(this.new_harga_beli)) {
      if (this.sudahCoba) {
        return 'Harga beli wajib diisi dengan angka.';
      }
      return '';
    }
    if (Number(this.new_harga_beli) <= 0) {
      return 'Harga beli harus lebih dari 0.';
    }
    return '';
  }

  errHargaJual(): string {
    if (!this.angkaValid(this.new_harga_jual)) {
      if (this.sudahCoba) {
        return 'Harga jual wajib diisi dengan angka.';
      }
      return '';
    }
    if (Number(this.new_harga_jual) <= 0) {
      return 'Harga jual harus lebih dari 0.';
    }
    return '';
  }

  errStok(): string {
    if (!this.angkaValid(this.new_stok)) {
      if (this.sudahCoba) {
        return 'Stok wajib diisi dengan angka (isi 0 jika habis).';
      }
      return '';
    }
    if (!Number.isInteger(this.new_stok)) {
      return 'Stok harus bilangan bulat.';
    }
    if (Number(this.new_stok) < 0) {
      return 'Stok tidak boleh negatif.';
    }
    return '';
  }

  untung(): number | null {
    if (!this.angkaValid(this.new_harga_beli) || !this.angkaValid(this.new_harga_jual)) {
      return null;
    }
    return Number(this.new_harga_jual) - Number(this.new_harga_beli);
  }

  simpan() {
    if (this.loading) {
      return;
    }
    if (this.modeEdit && !this.produkSiap) {
      this.errorMessage = 'Produk belum berhasil dimuat. Muat ulang halaman sebelum menyimpan.';
      return;
    }

    this.sudahCoba = true;

    if (this.errNama() !== '' || this.errKategori() !== '' ||
      this.errHargaBeli() !== '' || this.errHargaJual() !== '' ||
      this.errStok() !== '') {
      return;
    }

    const data: DataProduk = {
      nama: this.new_nama.trim(),
      kategori: this.new_kategori.trim(),
      harga_beli: Number(this.new_harga_beli),
      harga_jual: Number(this.new_harga_jual),
      stok: Number(this.new_stok),
      gambar: this.new_gambar.trim(),
    };
    this.loading = true;
    this.errorMessage = '';
    const request = this.modeEdit
      ? this.produkService.updateProduk(this.idProduk, data)
      : this.produkService.tambahProduk(data);
    request.subscribe({
      next: () => this.router.navigate([this.halamanProduk]),
      error: error => {
        this.errorMessage = pesanErrorApi(
          error, 'menyimpan produk', 'Produk',
          'Akses data ditolak. Periksa akun yang digunakan.',
        );
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
