import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { FirestoreRestService } from './firestore-rest';
import {
  FirestoreDocument,
  fromFirestoreFields,
  toFirestoreFields,
} from './firestore-value';
import { HttpClient, HttpHeaders } from '@angular/common/http';

export interface Produk {
  id: string;
  nama: string;
  kategori: string;
  harga_beli: number;
  harga_jual: number;
  stok: number;
  gambar: string;
}

export type DataProduk = Omit<Produk, 'id'>;

export interface HasilUploadGambar {
  result: string;
  url?: string;
  error?: string;
}

function bacaProduk(doc: FirestoreDocument): Produk {
  const data = fromFirestoreFields(doc.fields ?? {});
  return {
    id: doc.name.split('/').pop() ?? '',
    nama: String(data['nama'] ?? ''),
    kategori: String(data['kategori'] ?? ''),
    harga_beli: Number(data['harga_beli'] ?? 0),
    harga_jual: Number(data['harga_jual'] ?? 0),
    stok: Number(data['stok'] ?? 0),
    gambar: String(data['gambar'] ?? ''),
  };
}

@Injectable({ providedIn: 'root' })
export class ProdukService {
  private uploadUrl = 'https://ubaya.fun/hybrid/160424188/upload_image.php';
  constructor(private rest: FirestoreRestService, private http: HttpClient) {}

  getProduks(): Observable<Produk[]> {
    return this.rest.list('product').pipe(map(docs => docs.map(bacaProduk)));
  }

  getProdukById(id: string): Observable<Produk> {
    return this.rest.get('product', id).pipe(map(bacaProduk));
  }

  tambahProduk(data: DataProduk): Observable<Produk> {
    return this.rest.create('product', toFirestoreFields(data)).pipe(map(bacaProduk));
  }

  updateProduk(id: string, data: DataProduk): Observable<Produk> {
    return this.rest.patch('product', id, toFirestoreFields(data)).pipe(map(bacaProduk));
  }

  hapusProduk(id: string): Observable<void> {
    return this.rest.delete('product', id);
  }

  uploadImage(p_name: string, p_base64: string): Observable<HasilUploadGambar> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', p_name);
    body.set('base64', p_base64);
    const urlEncodedData = body.toString();

    return this.http.post<HasilUploadGambar>(this.uploadUrl, urlEncodedData, { headers });
  }
}
