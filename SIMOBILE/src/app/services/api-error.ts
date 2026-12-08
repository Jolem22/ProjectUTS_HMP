import { HttpErrorResponse } from '@angular/common/http';

export function pesanErrorApi(
  error: unknown,
  aksi: string,
  namaData = 'Data',
  pesanIzin = 'Akses data ditolak. Periksa akun yang digunakan.',
): string {
  if (error instanceof Error && error.message.startsWith('Data transaksi tidak valid')) {
    return error.message;
  }
  if (error instanceof Error && error.message === 'Silakan login untuk mengakses data.') {
    return error.message;
  }

  if (error instanceof HttpErrorResponse) {
    const kode = error.error?.error?.status;
    if (error.status === 0) {
      return `Gagal ${aksi}. Tidak terhubung ke server. Periksa koneksi internet.`;
    }
    if (error.status === 401 || kode === 'UNAUTHENTICATED') {
      return 'Sesi login berakhir. Silakan login kembali.';
    }
    if (error.status === 403 || kode === 'PERMISSION_DENIED') {
      return pesanIzin;
    }
    if (error.status === 404 || kode === 'NOT_FOUND') {
      return `${namaData} tidak ditemukan di server.`;
    }
    if (kode === 'FAILED_PRECONDITION' || kode === 'ABORTED') {
      return `Gagal ${aksi}. Data di server berubah. Muat ulang lalu coba lagi.`;
    }
  }

  return `Gagal ${aksi}. Silakan coba lagi.`;
}
