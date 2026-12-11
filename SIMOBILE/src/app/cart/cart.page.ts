import { ChangeDetectorRef, Component } from '@angular/core';
import { CartService, CartItem } from '../services/cart';
import { TransaksiService } from '../services/transaksi';
import { ProdukService } from '../services/produk';
import { pesanErrorApi } from '../services/api-error';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false,
})
export class CartPage {
  loading = false;
  errorMessage = '';
  successMessage = '';
  namaPelanggan = 'Pelanggan Umum';
  teleponPelanggan = '';
  alertHapusTerbuka = false;
  itemAkanDihapus: CartItem | null = null;
  tombolAlertHapus = [
    { text: 'Batal', role: 'cancel' },
    { text: 'Hapus', role: 'destructive', handler: () => this.konfirmasiHapusItem() },
  ];

  constructor(
    private cartService: CartService,
    private transaksiService: TransaksiService,
    private produkService: ProdukService,
    private cdr: ChangeDetectorRef,
  ) { }

  ionViewWillEnter() {
    if (this.cartService.dataDariCache) {
      this.segarkanKeranjang();
    }
  }

  segarkanKeranjang() {
    this.loading = true;
    this.errorMessage = '';
    this.produkService.getProduks().subscribe({
      next: produks => {
        this.cartService.perbaruiDariApi(produks);
        this.errorMessage = '';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage = pesanErrorApi(error, 'memperbarui isi keranjang', 'Produk');
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  get cartItems(): CartItem[] {
    return this.cartService.getCartItems();
  }

  getTotal(): number {
    return this.cartService.getTotal();
  }

  hapusItem(index: number) {
    if (!this.loading) this.cartService.removeItem(index);
  }

  tambahQuantity(item: CartItem) {
    this.cartService.tambahQuantity(item);
  }

  kurangQuantity(item: CartItem) {
    if (item.quantity > 1) {
      this.cartService.kurangQuantity(item);
      return;
    }
    this.itemAkanDihapus = item;
    this.alertHapusTerbuka = true;
  }

  konfirmasiHapusItem() {
    if (this.itemAkanDihapus) {
      const index = this.cartItems.indexOf(this.itemAkanDihapus);
      if (index >= 0) {
        this.cartService.removeItem(index);
      }
    }
  }

  konfirmasiTransaksi() {
    if (this.loading || this.cartItems.length === 0) {
      return;
    }
    if (!this.namaPelanggan.trim()) {
      this.errorMessage = 'Nama pelanggan wajib diisi.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    const items = [...this.cartItems];
    forkJoin(items.map(item => this.produkService.getProdukById(item.produk.id))).subscribe({
      next: produkTerbaru => {
        let adaPerubahan = false;
        let stokKurang = '';
        for (let i = 0; i < items.length; i++) {
          const produkLama = items[i].produk;
          const produkBaru = produkTerbaru[i];
          if (produkLama.stok !== produkBaru.stok ||
              produkLama.harga_jual !== produkBaru.harga_jual ||
              produkLama.nama !== produkBaru.nama) {
            adaPerubahan = true;
          }
          this.cartService.perbaruiProduk(items[i], produkBaru);
          if (items[i].quantity > produkBaru.stok) {
            stokKurang = produkBaru.nama;
          }
        }
        if (stokKurang || adaPerubahan) {
          this.errorMessage = stokKurang
            ? `Stok ${stokKurang} tidak mencukupi. Kurangi jumlah atau hapus dari keranjang.`
            : 'Stok atau harga produk berubah. Keranjang sudah diperbarui; periksa kembali sebelum checkout.';
          this.loading = false;
          this.cdr.markForCheck();
          return;
        }
        this.transaksiService.addTransaksi(items, {
          nama: this.namaPelanggan,
          telepon: this.teleponPelanggan,
        }).subscribe({
          next: () => {
            this.cartService.clearCart();
            this.namaPelanggan = 'Pelanggan Umum';
            this.teleponPelanggan = '';
            this.successMessage = 'Transaksi berhasil disimpan.';
            this.loading = false;
            this.cdr.markForCheck();
          },
          error: error => {
            this.errorMessage = pesanErrorApi(
              error,
              'menyimpan transaksi',
              'Produk',
              'Transaksi ditolak server. Stok mungkin berubah; periksa keranjang dan akun login.',
            );
            this.loading = false;
            this.cdr.markForCheck();
          },
        });
      },
      error: error => {
        this.errorMessage = pesanErrorApi(error, 'memeriksa produk sebelum checkout', 'Produk di keranjang');
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

}
