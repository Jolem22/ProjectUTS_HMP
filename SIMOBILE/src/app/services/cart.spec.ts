import { TestBed } from '@angular/core/testing';
import { CartService, CartItem } from './cart';
import { Produk } from './produk';

function sampleProduk(id: string, stok: number): Produk {
  return {
    id,
    nama: 'Produk ' + id,
    kategori: 'Makanan',
    harga_beli: 1000,
    harga_jual: 2000,
    stok,
    gambar: '',
  };
}

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('keranjang disimpan ke localStorage dan dibaca ulang', () => {
    expect(service.addToCart(sampleProduk('a', 5))).toBe(true);
    service.addToCart(sampleProduk('a', 5));
    expect(service.getCartItems()[0].quantity).toBe(2);
    expect(JSON.parse(localStorage.getItem('app_cart')!)[0].quantity).toBe(2);

    const serviceBaru = new CartService();
    expect(serviceBaru.getCartItems().length).toBe(1);
    expect(serviceBaru.getCartItems()[0].quantity).toBe(2);
  });

  it('clearCart mengosongkan localStorage', () => {
    service.addToCart(sampleProduk('b', 3));
    service.clearCart();
    expect(service.getCartItems().length).toBe(0);
    expect(localStorage.getItem('app_cart')).toBe('[]');
  });

  it('removeItem disinkronkan ke localStorage', () => {
    service.addToCart(sampleProduk('c', 3));
    service.addToCart(sampleProduk('d', 3));
    const items: CartItem[] = service.getCartItems();
    service.removeItem(0);
    expect(service.getCartItems().length).toBe(1);
    expect(service.getCartItems()[0].produk.id).toBe('d');
    expect(JSON.parse(localStorage.getItem('app_cart')!).length).toBe(1);
  });

  it('JSON rusak di localStorage dihapus dan keranjang mulai kosong', () => {
    localStorage.setItem('app_cart', '{bukan json');
    const serviceBaru = new CartService();
    expect(serviceBaru.getCartItems().length).toBe(0);
    expect(localStorage.getItem('app_cart')).toBeNull();
  });

  it('item dengan bentuk tidak valid dibuang saat memuat', () => {
    localStorage.setItem('app_cart', JSON.stringify([
      { produk: sampleProduk('x', 2), quantity: 1 },
      { produk: { id: 'y', nama: 'Y', harga_jual: 1000, stok: 2 }, quantity: 1 },
      { produk: { id: 'z' }, quantity: 1 },
      { quantity: 0 },
      'bukan item',
    ]));
    const serviceBaru = new CartService();
    expect(serviceBaru.getCartItems().length).toBe(1);
    expect(serviceBaru.getCartItems()[0].produk.id).toBe('x');
    expect(serviceBaru.dataDariCache).toBe(true);
  });

  it('JSON valid yang bukan array dibersihkan dari localStorage', () => {
    localStorage.setItem('app_cart', JSON.stringify({ produk: 'x' }));
    const serviceBaru = new CartService();
    expect(serviceBaru.getCartItems().length).toBe(0);
    expect(localStorage.getItem('app_cart')).toBeNull();
  });

  it('perbaruiDariApi menyegarkan harga dan memotong jumlah melebihi stok', () => {
    service.addToCart(sampleProduk('a', 5));
    service.addToCart(sampleProduk('a', 5));
    service.addToCart(sampleProduk('b', 5));
    service.perbaruiDariApi([
      { ...sampleProduk('a', 1), harga_jual: 9999 },
    ]);
    const items = service.getCartItems();
    expect(items.length).toBe(1);
    expect(items[0].produk.harga_jual).toBe(9999);
    expect(items[0].quantity).toBe(1);
    expect(service.dataDariCache).toBe(false);
  });
});
