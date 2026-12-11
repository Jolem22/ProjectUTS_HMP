import { Injectable } from '@angular/core';
import { Produk } from './produk';

export interface CartItem {
  produk: Produk;
  quantity: number;
}

const CART_KEY = 'app_cart';

function itemValid(item: unknown): item is CartItem {
  if (typeof item !== 'object' || item === null) return false;
  const raw = item as Record<string, unknown>;
  const jumlah = raw['quantity'];
  const produk = raw['produk'];
  if (typeof jumlah !== 'number' || !Number.isInteger(jumlah) || jumlah < 1) return false;
  if (typeof produk !== 'object' || produk === null || Array.isArray(produk)) return false;
  const p = produk as Record<string, unknown>;
  return typeof p['id'] === 'string' && p['id'] !== ''
    && typeof p['nama'] === 'string' && p['nama'] !== ''
    && typeof p['kategori'] === 'string'
    && typeof p['harga_beli'] === 'number' && Number.isFinite(p['harga_beli'])
    && typeof p['harga_jual'] === 'number' && Number.isFinite(p['harga_jual'])
    && typeof p['stok'] === 'number' && Number.isFinite(p['stok'])
    && typeof p['gambar'] === 'string';
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems: CartItem[] = [];
  dataDariCache: boolean = false;

  constructor() {
    const storedValue = localStorage.getItem(CART_KEY);
    if (!storedValue) {
      return;
    }
    try {
      const retrievedObject = JSON.parse(storedValue);
      if (Array.isArray(retrievedObject)) {
        this.cartItems = retrievedObject.filter(itemValid);
        this.dataDariCache = this.cartItems.length > 0;
      } else {
        localStorage.removeItem(CART_KEY);
        this.cartItems = [];
      }
    } catch {
      localStorage.removeItem(CART_KEY);
      this.cartItems = [];
    }
  }

  private simpan() {
    localStorage.setItem(CART_KEY, JSON.stringify(this.cartItems));
  }

  perbaruiDariApi(produks: Produk[]) {
    for (let i = this.cartItems.length - 1; i >= 0; i--) {
      let terbaru: Produk | undefined = undefined;
      for (const p of produks) {
        if (p.id === this.cartItems[i].produk.id) {
          terbaru = p;
          break;
        }
      }
      if (!terbaru) {
        this.cartItems.splice(i, 1);
        continue;
      }
      this.cartItems[i].produk = terbaru;
      if (this.cartItems[i].quantity > terbaru.stok) {
        this.cartItems[i].quantity = terbaru.stok;
        if (this.cartItems[i].quantity < 1) {
          this.cartItems.splice(i, 1);
        }
      }
    }
    this.dataDariCache = false;
    this.simpan();
  }

  getCartItems(): CartItem[] {
    return this.cartItems;
  }

  addToCart(produk: Produk): boolean {
    if (produk.stok < 1) {
      return false;
    }

    let existingItem: CartItem | undefined = undefined;
    for (let i = 0; i < this.cartItems.length; i++) {
      if (this.cartItems[i].produk.id === produk.id) {
        existingItem = this.cartItems[i];
        break;
      }
    }

    if (existingItem) {
      existingItem.produk = produk;
      if (existingItem.quantity < produk.stok) {
        existingItem.quantity += 1;
        this.simpan();
        return true;
      } else {
        return false;
      }
    } else {
      this.cartItems.push({ produk: produk, quantity: 1 });
      this.simpan();
      return true;
    }
  }

  perbaruiProduk(item: CartItem, produk: Produk) {
    if (this.cartItems.includes(item)) {
      item.produk = produk;
      this.simpan();
    }
  }

  tambahQuantity(item: CartItem): boolean {
    if (!this.cartItems.includes(item) || item.quantity >= item.produk.stok) {
      return false;
    }
    item.quantity += 1;
    this.simpan();
    return true;
  }

  kurangQuantity(item: CartItem): boolean {
    if (!this.cartItems.includes(item) || item.quantity <= 1) {
      return false;
    }
    item.quantity -= 1;
    this.simpan();
    return true;
  }

  getTotal(): number {
    let total = 0;
    for (let i = 0; i < this.cartItems.length; i++) {
      total = total + (this.cartItems[i].produk.harga_jual * this.cartItems[i].quantity);
    }
    return total;
  }

  clearCart() {
    this.cartItems.length = 0;
    this.simpan();
  }

  removeItem(index: number) {
    this.cartItems.splice(index, 1);
    this.simpan();
  }
}
