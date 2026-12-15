import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { ProdukPage } from './produk.page';
import { ProdukService, Produk } from '../services/produk';
import { DexieService } from '../services/dexie';
import { ChangeDetectorRef } from '@angular/core';
import { vi } from 'vitest';

describe('ProdukPage', () => {
  let component: ProdukPage;
  let fixture: ComponentFixture<ProdukPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([]), IonicModule.forRoot()],
      providers: [{ provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } }],
    });
    fixture = TestBed.createComponent(ProdukPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('menampilkan cache produk saat offline dan mengakhiri loading', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const produk: Produk = {
      id: 'a', nama: 'Beras', kategori: 'Sembako', harga_beli: 1000,
      harga_jual: 1200, stok: 2, gambar: '',
    };
    const cache = { ambilCacheProduk: vi.fn().mockResolvedValue([produk]) };
    const page = new ProdukPage(
      {} as ProdukService,
      { markForCheck: vi.fn() } as unknown as ChangeDetectorRef,
      cache as unknown as DexieService,
    );

    await page.muatProduk();

    expect(page.produks).toEqual([produk]);
    expect(page.loading).toBe(false);
    expect(page.errorMessage).toBe('');
    vi.restoreAllMocks();
  });

  it('menampilkan pesan jika cache IndexedDB gagal dibaca', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const cache = { ambilCacheProduk: vi.fn().mockRejectedValue(new Error('IndexedDB gagal')) };
    const page = new ProdukPage(
      {} as ProdukService,
      { markForCheck: vi.fn() } as unknown as ChangeDetectorRef,
      cache as unknown as DexieService,
    );

    await page.muatProduk();

    expect(page.loading).toBe(false);
    expect(page.errorMessage).toContain('cache produk');
    vi.restoreAllMocks();
  });
});
