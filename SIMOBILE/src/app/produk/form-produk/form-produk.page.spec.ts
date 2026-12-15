import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { FormProdukPage } from './form-produk.page';
import { Camera } from '@capacitor/camera';
import { vi } from 'vitest';

vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: vi.fn() },
  CameraResultType: { Base64: 'base64' },
  CameraSource: { Camera: 'CAMERA' },
}));

describe('FormProdukPage', () => {
  let component: FormProdukPage;
  let fixture: ComponentFixture<FormProdukPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([]), IonicModule.forRoot()],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
      ],
    });
    fixture = TestBed.createComponent(FormProdukPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('menampilkan pesan ketika izin kamera ditolak', async () => {
    vi.mocked(Camera.getPhoto).mockRejectedValue(new Error('Permission denied'));

    await component.ambilFoto();

    expect(component.errorMessage).toContain('Izin kamera ditolak');
    vi.mocked(Camera.getPhoto).mockReset();
  });
});
