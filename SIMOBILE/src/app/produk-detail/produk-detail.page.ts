import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProdukService, Produk } from '../services/produk';
import { CartService } from '../services/cart';
import { pesanErrorApi } from '../services/api-error';
import { AnimationController } from '@ionic/angular';

@Component({
  selector: 'app-produk-detail',
  templateUrl: './produk-detail.page.html',
  styleUrls: ['./produk-detail.page.scss'],
  standalone: false,
})
export class ProdukDetailPage {
  produk: Produk | undefined;
  loading = false;
  errorMessage = '';
  deleting = false;
  alertMessage = '';
  alertButtons = ['OK'];
  alertHapusButtons = [
    { text: 'Batal', role: 'cancel' },
    { text: 'Hapus', role: 'destructive', handler: () => this.hapusProduk() },
  ];
  isAlertOpen = false;
  idProduk: string = '';

  constructor(
    private route: ActivatedRoute,
    private produkService: ProdukService,
    private cartService: CartService,
    private animationCtrl: AnimationController,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) { }

  ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.muatProduk(id);
  }

  muatUlang() {
    if (this.idProduk) this.muatProduk(this.idProduk);
  }

  muatProduk(id: string) {
    this.loading = true;
    this.errorMessage = '';
    this.produk = undefined;
    this.idProduk = id;
    this.produkService.getProdukById(id).subscribe({
      next: produk => {
        this.produk = produk.id === id ? produk : undefined;
        if (!this.produk) {
          this.errorMessage = 'Produk tidak ditemukan di server.';
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.produk = undefined;
        this.errorMessage = pesanErrorApi(error, 'memuat detail produk', 'Produk');
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  hapusProduk() {
    if (!this.produk || this.deleting) return;
    this.deleting = true;
    this.errorMessage = '';
    this.produkService.hapusProduk(this.produk.id).subscribe({
      next: () => this.router.navigate(['/produk']),
      error: error => {
        this.errorMessage = pesanErrorApi(
          error, 'menghapus produk', 'Produk',
          'Akses data ditolak. Periksa akun yang digunakan.',
        );
        this.deleting = false;
        this.cdr.markForCheck();
      },
    });
  }

  animateButton() {
    const btnElement = document.querySelector('#btn-tambah') as HTMLElement;
    if (btnElement) {
      const animation = this.animationCtrl
        .create()
        .addElement(btnElement)
        .duration(300)
        .iterations(1)
        .keyframes([
          { offset: 0, transform: 'scale(1)' },
          { offset: 0.5, transform: 'scale(1.15)' },
          { offset: 1, transform: 'scale(1)' }
        ]);

      animation.play();
    }
  }

  tambahKeKeranjang(produk: Produk) {
    this.animateButton();
    if (produk.stok > 0) {
      const added = this.cartService.addToCart(produk);
      if (added) {
        this.alertMessage = `Produk ${produk.nama} ditambahkan ke keranjang!`;
      } else {
        this.alertMessage = 'Stok tidak mencukupi!';
      }
      this.isAlertOpen = true;
    }
  }
}
