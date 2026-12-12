import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CartItem } from './cart';
import { Produk } from './produk';
import { FirestoreRestService } from './firestore-rest';
import {
  FirestoreDocument,
  fromFirestoreFields,
  toFirestoreFields,
} from './firestore-value';

export interface Pelanggan {
  nama: string;
  telepon: string;
}

export interface ItemTransaksi {
  produk: Produk;
  quantity: number;
}

export interface Transaksi {
  id: string;
  tanggal: string;
  total: number;
  pelanggan: Pelanggan;
  items: ItemTransaksi[];
}

function bacaTransaksi(doc: FirestoreDocument): Transaksi {
  const data = fromFirestoreFields(doc.fields ?? {});
  const rawPelanggan = data['pelanggan'];
  const rawItems = data['items'];
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Data transaksi tidak valid: daftar item tidak tersedia.');
  }
  if (rawPelanggan !== undefined &&
      (typeof rawPelanggan !== 'object' || rawPelanggan === null || Array.isArray(rawPelanggan) ||
       typeof (rawPelanggan as Record<string, unknown>)['nama'] !== 'string')) {
    throw new Error('Data transaksi tidak valid: data pelanggan tidak sesuai.');
  }
  const pelanggan = (rawPelanggan ?? {}) as Record<string, unknown>;
  return {
    id: doc.name.split('/').pop() ?? '',
    tanggal: String(data['tanggal'] ?? ''),
    total: Number(data['total'] ?? 0),
    pelanggan: {
      nama: String(pelanggan['nama'] ?? 'Tidak dicatat'),
      telepon: String(pelanggan['telepon'] ?? ''),
    },
    items: rawItems.map((value, index) => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new Error(`Data transaksi tidak valid: item ${index + 1} tidak sesuai.`);
      }
      const rawItem = value as Record<string, unknown>;
      const quantity = rawItem['quantity'];
      const produk = rawItem['produk'];
      if (!Number.isInteger(quantity) || Number(quantity) < 1 ||
          typeof produk !== 'object' || produk === null || Array.isArray(produk)) {
        throw new Error(`Data transaksi tidak valid: item ${index + 1} tidak memiliki jumlah atau produk yang sesuai.`);
      }
      const rawProduk = produk as Record<string, unknown>;
      if (typeof rawProduk['id'] !== 'string' || !rawProduk['id'] ||
          typeof rawProduk['nama'] !== 'string' || !rawProduk['nama'] ||
          typeof rawProduk['harga_jual'] !== 'number' ||
          !Number.isFinite(rawProduk['harga_jual']) || Number(rawProduk['harga_jual']) < 0) {
        throw new Error(`Data transaksi tidak valid: produk pada item ${index + 1} tidak lengkap.`);
      }
      return {
        quantity: Number(quantity),
        produk: {
          id: String(rawProduk['id'] ?? ''),
          nama: String(rawProduk['nama'] ?? ''),
          kategori: String(rawProduk['kategori'] ?? ''),
          harga_beli: Number(rawProduk['harga_beli'] ?? 0),
          harga_jual: Number(rawProduk['harga_jual'] ?? 0),
          stok: Number(rawProduk['stok'] ?? 0),
          gambar: String(rawProduk['gambar'] ?? ''),
        },
      };
    }),
  };
}

@Injectable({ providedIn: 'root' })
export class TransaksiService {
  constructor(private rest: FirestoreRestService) {}

  getRiwayat(): Observable<Transaksi[]> {
    return this.rest.list('transaksi').pipe(
      map(docs => docs.map(bacaTransaksi).sort((a, b) => b.tanggal.localeCompare(a.tanggal))),
    );
  }

  getTransaksiById(id: string): Observable<Transaksi> {
    return this.rest.get('transaksi', id).pipe(map(bacaTransaksi));
  }

  addTransaksi(items: CartItem[], pelanggan: Pelanggan): Observable<Transaksi> {
    if (items.length === 0) throw new Error('Keranjang kosong.');
    if (!pelanggan.nama.trim()) throw new Error('Nama pelanggan wajib diisi.');
    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new Error('Jumlah barang tidak valid.');
      }
    }

    const transaksi: Transaksi = {
      id: crypto.randomUUID(),
      tanggal: new Date().toISOString(),
      total: items.reduce((sum, item) => sum + item.produk.harga_jual * item.quantity, 0),
      pelanggan: {
        nama: pelanggan.nama.trim(),
        telepon: pelanggan.telepon.trim(),
      },
      items: items.map(item => ({ produk: { ...item.produk }, quantity: item.quantity })),
    };

    const writes = [
      {
        update: {
          name: this.rest.documentName('transaksi', transaksi.id),
          fields: toFirestoreFields({
            tanggal: transaksi.tanggal,
            total: transaksi.total,
            pelanggan: transaksi.pelanggan,
            items: transaksi.items,
          }),
        },
        currentDocument: { exists: false },
      },
      ...items.map(item => ({
        transform: {
          document: this.rest.documentName('product', item.produk.id),
          fieldTransforms: [{
            fieldPath: 'stok',
            increment: { integerValue: String(-item.quantity) },
          }],
        },
        currentDocument: { exists: true },
      })),
    ];

    return this.rest.commit(writes).pipe(map(() => transaksi));
  }
}
