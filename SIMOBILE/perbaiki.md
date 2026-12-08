# Audit lingkup tugas saya: Integrasi REST dan Nested JSON

Pemeriksaan dan perbaikan: 8 Desember 2026. Dokumen ini hanya membahas **butir 1 (Integrasi Web Service)** dan **butir 2 (Penanganan Nested JSON)** pada Soal UAS. Nomor halaman mengacu pada halaman PDF materi. Temuan P1–P3 di bawah telah dikerjakan; verifikasi langsung dengan akun Firebase masih perlu dilakukan saat demo.

## Hasil yang sudah sesuai materi

| Kebutuhan | Bukti di proyek | Sumber kelas |
| --- | --- | --- |
| Data produk dan transaksi dari REST, bukan array permanen dalam service | `ProdukService` memakai `FirestoreRestService` untuk `GET /product`; `TransaksiService` memakai `GET /transaksi` dan `GET /transaksi/{id}`. `CartService` hanya menyimpan keranjang sementara, bukan sumber produk/transaksi. | M8 hlm. 4–5, 14–18; Soal UAS hlm. 1 butir 1. |
| Konsumsi API melalui service Angular dan halaman | `FirestoreRestService` menggunakan `HttpClient`; service mengembalikan `Observable`; halaman memanggil `.subscribe()` serta memperbarui tampilan dengan `ChangeDetectorRef.markForCheck()`. | M8 hlm. 13–18; M9 hlm. 4, 15. |
| Satu endpoint dengan data bersarang | `GET /transaksi/{id}` mengembalikan dokumen transaksi Firestore yang berisi `pelanggan` sebagai `mapValue` dan `items` sebagai `arrayValue`; setiap item memiliki `produk` sebagai `mapValue`. `FirestoreValue` mengubahnya menjadi objek TypeScript. | M8 hlm. 19, 22–25; Soal UAS hlm. 1 butir 2. |
| Model dan tampilan nested data | Interface `Pelanggan`, `ItemTransaksi`, `Transaksi` ada di `src/app/services/transaksi.ts`; halaman detail menampilkan nama pelanggan dan memakai `*ngFor` untuk item. | M4 hlm. 17–19; M8 hlm. 24–25. |

**Catatan backend:** contoh M8 memakai PHP/MySQL, sedangkan Soal UAS hlm. 1 mengizinkan Firebase. Firestore REST yang sudah dipakai tetap mengikuti pola kelas `HttpClient` → service → `Observable` → `.subscribe()`. Tidak perlu pindah ke MySQL. URL dasar dan akun demo sudah dijelaskan di `README.md`.

## Perbaikan yang sudah dikerjakan dalam lingkup butir 1–2

### P1 — Bedakan pesan error pada request REST

**Lokasi:** `src/app/services/api-error.ts`, `src/app/produk/produk.page.ts`, `src/app/transaksi/transaksi.page.ts`, `src/app/transaksi-detail/transaksi-detail.page.ts`, `src/app/dashboard/dashboard.page.ts`, `src/app/cart/cart.page.ts`.

**Sebelumnya:** loading dan pesan error sudah ada, tetapi callback `error` memakai pesan umum. Jika token/Rules ditolak, dokumen tidak ditemukan, atau jaringan putus, pengguna sulit mengetahui tindakan yang tepat. Detail transaksi juga belum memiliki tombol coba lagi.

**Sudah dikerjakan:** `services/api-error.ts` membedakan jaringan, sesi login, izin, 404, dan perubahan data server. Halaman produk, transaksi, detail transaksi, dashboard, dan checkout memakai pesan itu. Detail transaksi memiliki tombol **Coba Lagi**. Pola `ion-spinner`, `.subscribe({ next, error })`, dan `markForCheck()` tetap dipakai. **Sumber:** M8 hlm. 13–18 (request asinkron dan `subscribe`), M9 hlm. 4, 15 (pembaruan UI), Soal UAS hlm. 2 (loading indicator dan pesan error jelas untuk setiap API).

### P2 — Validasi bentuk Nested JSON sebelum ditampilkan

**Lokasi:** `src/app/services/transaksi.ts`, `src/app/services/firestore-value.ts`, `src/app/transaksi-detail/transaksi-detail.page.html`.

**Sebelumnya:** `bacaTransaksi` mengubah `items` yang bukan array menjadi `[]` dan field produk yang hilang menjadi string kosong/angka nol. Dokumen transaksi yang salah bentuk bisa tampak seperti transaksi tanpa barang, padahal respons API bermasalah. Fallback `pelanggan` untuk dokumen lama memang disengaja dan boleh dipertahankan.

**Sudah dikerjakan:** parser memeriksa `items`, `quantity`, serta `produk.id`, `produk.nama`, dan `produk.harga_jual`. Struktur yang salah menghasilkan pesan **Data transaksi tidak valid** di halaman, sedangkan dokumen lama tanpa `pelanggan` tetap memakai fallback. **Sumber:** M8 hlm. 22 (membentuk data detail beserta array anak), hlm. 24–25 (mengambil detail lalu menampilkan array nested dengan `*ngFor`), Soal UAS hlm. 1 butir 2.

### P3 — Sinkronkan data produk yang dipakai saat transaksi

**Lokasi:** `src/app/services/cart.ts`, `src/app/cart/cart.page.ts`, `src/app/cart/cart.page.html`, `src/app/services/transaksi.ts`.

**Sebelumnya:** batas jumlah dan harga pada keranjang memakai snapshot produk ketika barang ditambahkan. Jika data produk berubah di server sebelum checkout, tampilan dapat menggunakan stok/harga lama. Server tetap memutuskan stok akhir melalui commit, tetapi kegagalan transaksi hanya menampilkan pesan umum.

**Sudah dikerjakan:** sebelum commit, cart membaca semua produk terkait dengan `ProdukService.getProdukById()` melalui `forkJoin`, memperbarui snapshot pada keranjang, dan menghentikan checkout jika stok/harga/nama berubah agar pengguna dapat meninjau ulang. Jika stok tidak cukup, pengguna diminta mengurangi atau menghapus item. Commit server tetap menjadi pemeriksaan stok terakhir. **Sumber:** M8 hlm. 18 (UI mengikuti data database yang berubah), M9 hlm. 15 (memuat ulang data saat halaman aktif), Soal UAS hlm. 1 butir 1 (sumber data produk/transaksi dari API).

## Verifikasi

1. `npm run build` berhasil setelah perubahan kode.
2. Saat demo dengan akun Firebase, periksa `GET /product`, `GET /transaksi`, dan `GET /transaksi/{id}` di tab Network. Buka satu transaksi yang berisi `pelanggan` serta `items[].produk`; contoh JSON di `README.md` adalah bentuk **setelah konversi** dari format REST Firestore.
3. Uji respons offline/izin/404, dokumen transaksi yang salah bentuk, serta perubahan stok atau harga antara menambahkan barang dan checkout. Pengujian langsung ini belum dijalankan dalam audit ini.

## File yang diperiksa untuk lingkup ini

| File | Hasil |
| --- | --- |
| `src/app/app.module.ts` | Penyedia `HttpClient` tersedia; sesuai pola konsumsi API. |
| `src/app/services/firebase.ts`, `auth.ts`, `firestore-rest.ts`, `api-error.ts` | Konfigurasi autentikasi, request REST, dan pesan error; P1. |
| `src/app/services/firestore-value.ts`, `transaksi.ts` | Konversi JSON Firestore dan interface nested; P2–P3. |
| `src/app/services/produk.ts`, `cart.ts` | Sumber produk REST dan keranjang sementara; P3. |
| `src/app/produk/produk.page.ts`, `.html` | Daftar produk dari REST; P1. |
| `src/app/transaksi/transaksi.page.ts`, `.html` | Daftar transaksi dari REST; P1. |
| `src/app/transaksi-detail/transaksi-detail.page.ts`, `.html` | Detail dan tampilan nested; P1–P2. |
| `src/app/dashboard/dashboard.page.ts`, `.html` | Data produk dan transaksi dari REST; P1. |
| `src/app/cart/cart.page.ts`, `.html` | Checkout dan snapshot produk; P1, P3. |
| `src/environments/environment.ts`, `environment.prod.ts`, `firestore.rules`, `README.md` | Project ID, aturan akses, dan panduan endpoint telah tersedia. |

## Sumber materi

| Kode | Berkas |
| --- | --- |
| UAS | [Soal UAS.pdf](<../../materi/Soal UAS.pdf>) |
| M4 | [Week 4 - Angular Binding and Angular Directives Part 2](<../../materi/Week 4 - Angular Binding and Angular Directives Part 2 (1).pdf>) |
| M8 | [Week 8 - Database Part 1: Viewing](<../../materi/Week 8 - Database Part 1_ Viewing.pptx.pdf>) |
| M9 | [Week 9 - Database Part 2: Insert Update Delete](<../../materi/Week 9 - Database Part 2_ Insert Update Delete.pptx.pdf>) |
