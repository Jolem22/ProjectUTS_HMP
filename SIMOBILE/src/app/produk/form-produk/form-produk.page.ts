import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataProduk, ProdukService } from '../../services/produk';

@Component({
  selector: 'app-form-produk',
  templateUrl: './form-produk.page.html',
  styleUrls: ['./form-produk.page.scss'],
  standalone: false,
})
export class FormProdukPage {
  new_nama: string = '';
  new_kategori: string = '';
  new_harga_beli: any = null;
  new_harga_jual: any = null;
  new_stok: any = null;
  new_gambar: string = '';
  public alertButtons = ['OK'];

  modeEdit: boolean = false;
  idProduk: string = '';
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
      this.errorMessage = '';
      if (id) {
        this.loading = true;
        this.produkService.getProdukById(id).subscribe({
          next: produk => {
            this.modeEdit = true;
            this.idProduk = produk.id;
            this.new_nama = produk.nama;
            this.new_kategori = produk.kategori;
            this.new_harga_beli = produk.harga_beli;
            this.new_harga_jual = produk.harga_jual;
            this.new_stok = produk.stok;
            this.new_gambar = produk.gambar;
            this.loading = false;
            this.cdr.markForCheck();
          },
          error: () => {
            this.errorMessage = 'Gagal memuat produk untuk diedit.';
            this.loading = false;
            this.cdr.markForCheck();
          },
        });
      } else {
        this.modeEdit = false;
        this.idProduk = '';
        this.new_nama = '';
        this.new_kategori = '';
        this.new_harga_beli = null;
        this.new_harga_jual = null;
        this.new_stok = null;
        this.new_gambar = '';
        this.sudahCoba = false;
      }
  }

  errNama(): string {
    if (this.new_nama == '' && this.sudahCoba) {
      return 'Nama barang wajib diisi.';
    }
    return '';
  }

  errKategori(): string {
    if (this.new_kategori == '' && this.sudahCoba) {
      return 'Kategori wajib dipilih.';
    }
    return '';
  }

  errHargaBeli(): string {
    if (this.new_harga_beli === null || this.new_harga_beli === '') {
      if (this.sudahCoba) {
        return 'Harga beli wajib diisi dengan angka.';
      }
      return '';
    }
    if (this.new_harga_beli <= 0) {
      return 'Harga beli harus lebih dari 0.';
    }
    return '';
  }

  errHargaJual(): string {
    if (this.new_harga_jual === null || this.new_harga_jual === '') {
      if (this.sudahCoba) {
        return 'Harga jual wajib diisi dengan angka.';
      }
      return '';
    }
    if (this.new_harga_jual <= 0) {
      return 'Harga jual harus lebih dari 0.';
    }
    return '';
  }

  errStok(): string {
    if (this.new_stok === null || this.new_stok === '') {
      if (this.sudahCoba) {
        return 'Stok wajib diisi dengan angka (isi 0 jika habis).';
      }
      return '';
    }
    if (this.new_stok < 0) {
      return 'Stok tidak boleh negatif.';
    }
    return '';
  }

  simpan() {
    this.sudahCoba = true;

    if (this.errNama() != '' || this.errKategori() != '' ||
      this.errHargaBeli() != '' || this.errHargaJual() != '' ||
      this.errStok() != '') {
      return;
    }

    const data: DataProduk = {
      nama: this.new_nama,
      kategori: this.new_kategori,
      harga_beli: Number(this.new_harga_beli),
      harga_jual: Number(this.new_harga_jual),
      stok: Number(this.new_stok),
      gambar: this.new_gambar,
    };
    this.loading = true;
    this.errorMessage = '';
    const request = this.modeEdit
      ? this.produkService.updateProduk(this.idProduk, data)
      : this.produkService.tambahProduk(data);
    request.subscribe({
      next: () => this.router.navigate([this.halamanProduk]),
      error: () => {
        this.errorMessage = 'Gagal menyimpan produk. Periksa koneksi lalu coba lagi.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
