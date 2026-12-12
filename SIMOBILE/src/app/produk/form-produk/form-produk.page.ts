import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataProduk, ProdukService } from '../../services/produk';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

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

  imageType: 'URL' | 'Camera' = 'URL';
  base64: string = '';

  public alertButtons = ['OK'];
  modeEdit: boolean = false;
  idProduk: string = '';
  sudahCoba: boolean = false;
  loading = false;
  errorMessage = '';

  halamanProduk: string = '/produk';
  daftarKategori: string[] = ['Sembako', 'Makanan', 'Minuman', 'Mandi'];
  gambarDefault: string = 'https://ubaya.fun/no_image.jpg';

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

  async ambilFoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      if (image?.base64String) {
        this.base64 = 'data:image/png;base64,' + image.base64String;
        this.errorMessage = '';
        this.cdr.markForCheck();
      }
    } catch (error: any) {
      const msg = String(error?.message ?? '');
      if (msg.toLowerCase().includes('denied') || msg.toLowerCase().includes('permission')) {
        this.errorMessage = 'Izin kamera ditolak. Aktifkan akses kamera di pengaturan browser/perangkat atau gunakan URL Gambar.';
      } else if (!msg.toLowerCase().includes('cancel')) {
        this.errorMessage = 'Gagal mengambil foto dari kamera: ' + msg;
      }
      this.cdr.markForCheck();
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

    if (
      this.errNama() != '' ||
      this.errKategori() != '' ||
      this.errHargaBeli() != '' ||
      this.errHargaJual() != '' ||
      this.errStok() != ''
    ) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    if (this.imageType === 'Camera' && this.base64) {
      const cleanName = this.new_nama.replace(/[^a-zA-Z0-9]/g, '_') + '_' + Date.now();
      const uploadedUrl = `https://ubaya.fun/hybrid/160424188/images/${cleanName}.png`;

      this.produkService.uploadImage(cleanName, this.base64).subscribe({
        next: res => {
          if (res.result === 'success') {
            this.new_gambar = uploadedUrl;
            this.simpanDataFirestore();
          } else {
            this.errorMessage = 'Gagal mengunggah foto: ' + (res.error ?? 'Unknown error');
            this.loading = false;
            this.cdr.markForCheck();
          }
        },
        error: () => {
          this.errorMessage = 'Gagal terhubung ke server upload gambar.';
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
      return;
    }

    if (this.imageType === 'Camera' && !this.base64 && !this.modeEdit) {
      this.errorMessage = 'Silakan ambil foto produk terlebih dahulu.';
      this.loading = false;
      return;
    }

    this.simpanDataFirestore();
  }

  private simpanDataFirestore() {
    const data: DataProduk = {
      nama: this.new_nama,
      kategori: this.new_kategori,
      harga_beli: Number(this.new_harga_beli),
      harga_jual: Number(this.new_harga_jual),
      stok: Number(this.new_stok),
      gambar: this.new_gambar,
    };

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