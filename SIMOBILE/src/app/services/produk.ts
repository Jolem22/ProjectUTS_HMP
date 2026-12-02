import { Injectable } from '@angular/core';
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  getDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';

export interface Produk {
  id: string;
  nama: string;
  kategori: string;
  harga_beli: number;
  harga_jual: number;
  stok: number;
  gambar: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProdukService {
  public produks: Produk[] = [];
  private productCollection = collection(db, 'product'); // sesuai nama collection di Firestore

  constructor() {
    this.listenProduks();
  }

  // Real-time sync dari Firestore ke array this.produks
  listenProduks() {
    onSnapshot(this.productCollection, (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Produk, 'id'>),
      }));
      // Update isi array tanpa mengganti referensinya agar ProdukPage tetap ter-update
      this.produks.splice(0, this.produks.length, ...data);
    });
  }

  getProduks(): Produk[] {
    return this.produks;
  }

  getProdukById(id: string): Produk | undefined {
    return this.produks.find((p) => p.id === id);
  }

  // Fallback jika halaman detail/edit dibuka langsung sebelum snapshot selesai
  async fetchProdukById(id: string): Promise<Produk | undefined> {
    const local = this.getProdukById(id);
    if (local) return local;

    const snap = await getDoc(doc(db, 'product', id));
    if (!snap.exists()) return undefined;
    return { id: snap.id, ...(snap.data() as Omit<Produk, 'id'>) };
  }

  async tambahProduk(
    p_nama: string,
    p_kategori: string,
    p_harga_beli: number,
    p_harga_jual: number,
    p_stok: number,
    p_gambar: string
  ) {
    await addDoc(this.productCollection, {
      nama: p_nama,
      kategori: p_kategori,
      harga_beli: Number(p_harga_beli),
      harga_jual: Number(p_harga_jual),
      stok: Number(p_stok),
      gambar: p_gambar,
    });
  }

  async updateProduk(
    p_id: string,
    p_nama: string,
    p_kategori: string,
    p_harga_beli: number,
    p_harga_jual: number,
    p_stok: number,
    p_gambar: string
  ) {
    const produkRef = doc(db, 'product', p_id);
    await updateDoc(produkRef, {
      nama: p_nama,
      kategori: p_kategori,
      harga_beli: Number(p_harga_beli),
      harga_jual: Number(p_harga_jual),
      stok: Number(p_stok),
      gambar: p_gambar,
    });
  }
}