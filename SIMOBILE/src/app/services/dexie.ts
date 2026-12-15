import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import { Produk } from './produk';
import { Transaksi } from './transaksi';

@Injectable({ providedIn: 'root' })
export class DexieService extends Dexie {
    produkStore: Dexie.Table<Produk, string>;
    transaksiStore: Dexie.Table<Transaksi, string>;

    constructor() {
        super('SimobileOfflineDB');
        this.version(1).stores({
            produkStore: 'id, nama, kategori',
            transaksiStore: 'id, tanggal',
        });
        this.produkStore = this.table('produkStore');
        this.transaksiStore = this.table('transaksiStore');
    }

    async simpanCacheProduk(produks: Produk[]): Promise<void> {
        await this.transaction('rw', this.produkStore, async () => {
            await this.produkStore.clear();
            await this.produkStore.bulkPut(produks);
        });
    }

    async ambilCacheProduk(): Promise<Produk[]> {
        return this.produkStore.toArray();
    }

    async simpanCacheTransaksi(riwayat: Transaksi[]): Promise<void> {
        await this.transaksiStore.clear();
        await this.transaksiStore.bulkPut(riwayat);
    }

    async ambilCacheTransaksi(): Promise<Transaksi[]> {
        return this.transaksiStore.toArray();
    }
}
