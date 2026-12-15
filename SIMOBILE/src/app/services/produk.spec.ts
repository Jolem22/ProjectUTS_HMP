import { TestBed } from '@angular/core/testing';
import { ProdukService } from './produk';
import { FirestoreRestService } from './firestore-rest';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { vi } from 'vitest';

describe('ProdukService', () => {
  let service: ProdukService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProdukService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('meneruskan tambah, ubah, dan hapus produk ke REST API', () => {
    const data = { nama: 'Beras', kategori: 'Sembako', harga_beli: 1000,
      harga_jual: 1200, stok: 3, gambar: '' };
    const dokumen = { name: 'projects/demo/databases/(default)/documents/product/a', fields: {} };
    const rest = {
      create: vi.fn().mockReturnValue(of(dokumen)),
      patch: vi.fn().mockReturnValue(of(dokumen)),
      delete: vi.fn().mockReturnValue(of(undefined)),
    };
    const produkService = new ProdukService(rest as unknown as FirestoreRestService, {} as HttpClient);

    produkService.tambahProduk(data).subscribe();
    produkService.updateProduk('a', data).subscribe();
    produkService.hapusProduk('a').subscribe();

    expect(rest.create).toHaveBeenCalledWith('product', expect.any(Object));
    expect(rest.patch).toHaveBeenCalledWith('product', 'a', expect.any(Object));
    expect(rest.delete).toHaveBeenCalledWith('product', 'a');
  });
});
