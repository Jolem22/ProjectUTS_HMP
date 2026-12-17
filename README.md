# SIMOBILE - Sistem Informasi Manajemen Toko

Aplikasi manajemen toko berbasis mobile yang dibangun menggunakan **Ionic Framework** dan **Angular**. Proyek UTS ini dikembangkan untuk UAS dengan REST API, kamera, cache offline, PWA, dan peta cabang.

Semua path berkas dalam panduan ini dihitung dari folder aplikasi `SIMOBILE`. Jika membaca README di root repository, buka folder `SIMOBILE` terlebih dahulu untuk menemukan berkas seperti `src/environments/environment.ts` dan `firestore.rules`.

## Backend/API yang digunakan: Firebase Firestore REST

Backend data produk dan transaksi adalah **Firebase Authentication + Cloud Firestore** yang sudah di-host oleh Firebase. Unggah foto kamera memakai layanan PHP terpisah yang dijelaskan di bawah. Tidak ada server lokal yang perlu dijalankan. Untuk menjalankan proyek, siapkan Firebase terlebih dahulu:

1. Buka Firebase Console dan pilih project **`simobile-af864`**. Pastikan Cloud Firestore sudah dibuat pada database **`(default)`**. Jika memakai project Firebase lain, ganti nilai `firebase.apiKey`, `firebase.authDomain`, dan `firebase.projectId` (serta konfigurasi Firebase lainnya) di **kedua** file `src/environments/environment.ts` dan `src/environments/environment.prod.ts`. Tidak perlu mengubah URL API di service: URL dibangun dari `projectId`.
2. Di **Authentication → Sign-in method**, aktifkan provider **Email/Password**. Di **Authentication → Users**, buat satu akun dengan email **`kasir@simobile.example.com`** dan password pilihan sendiri. Akun dibuat di Firebase Authentication, **bukan** di collection `user` Firestore. Tidak ada fitur register dalam aplikasi.
3. Di **Firestore Database → Rules**, tempel isi file `firestore.rules`, lalu klik **Publish**. Rules mengizinkan email demo tersebut membaca/menulis collection `product` dan membaca/membuat collection `transaksi`. Bila mengganti email akun demo, sesuaikan juga email di `firestore.rules` dan domain email pada `src/app/services/auth.ts`.
4. Gunakan collection **`product`** untuk produk. Collection **`transaksi`** akan dibuat ketika checkout pertama berhasil. Nama kedua collection tersebut digunakan langsung oleh service aplikasi.

Kredensial login aplikasi:

| Isian    | Nilai                                                                                  |
| -------- | -------------------------------------------------------------------------------------- |
| Username | `kasir` (dipetakan aplikasi menjadi `kasir@simobile.example.com`)                      |
| Password | Password akun yang dibuat di Firebase Authentication; **tidak disimpan di repository** |

Untuk menguji langsung dengan project `simobile-af864`, gunakan akun demo yang kredensialnya diberikan oleh pemilik project saat demo. Pembuatan akun di Firebase Console memerlukan akses ke project tersebut. Jika tidak memiliki akses, gunakan project Firebase sendiri, ikuti langkah konfigurasi 1–4 di atas, lalu buat akun `kasir@simobile.example.com` dengan password pilihan sendiri. Jangan masukkan password ke repository publik.

Jangan memasukkan service account atau password ke file `environment`. Nilai `apiKey` pada konfigurasi frontend adalah konfigurasi Firebase Web App. Setelah login, aplikasi mengambil Firebase ID token dan mengirimkannya sebagai header `Authorization: Bearer <token>` pada request REST.

Produk dan transaksi diakses lewat Firestore REST API menggunakan Angular `HttpClient` dan ID token Firebase Authentication. URL dasarnya:

```text
https://firestore.googleapis.com/v1/projects/simobile-af864/databases/(default)/documents
```

Endpoint yang dipakai (path dihitung dari URL dasar di atas, kecuali `:commit` yang ditempel langsung setelah `documents`):

| Proses                               | Method dan path                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Daftar/tambah produk                 | `GET` / `POST` `/product`                                                                               |
| Detail/ubah/hapus produk             | `GET` / `PATCH` / `DELETE` `/product/{id}`                                                              |
| Riwayat/detail transaksi             | `GET /transaksi`, `GET /transaksi/{id}`                                                                 |
| Checkout dan pengurangan stok atomik | `POST https://firestore.googleapis.com/v1/projects/simobile-af864/databases/(default)/documents:commit` |

### JSON bersarang pada detail transaksi

Endpoint `GET /transaksi/{id}` mengembalikan satu dokumen transaksi dengan `pelanggan` berupa map dan `items` berupa array map. Setiap item memuat `quantity` dan `produk` berupa map. Bentuk data setelah nilai REST Firestore (`mapValue`/`arrayValue`) dibaca oleh `TransaksiService` adalah:

```json
{
  "id": "id-dokumen-transaksi",
  "tanggal": "2026-12-08T13:00:00.000Z",
  "total": 24000,
  "pelanggan": { "nama": "Pelanggan Umum", "telepon": "" },
  "items": [
    {
      "quantity": 2,
      "produk": {
        "id": "id-dokumen-produk",
        "nama": "Ayam",
        "kategori": "Makanan",
        "harga_beli": 8000,
        "harga_jual": 12000,
        "stok": 12,
        "gambar": ""
      }
    }
  ]
}
```

Model TypeScript `Pelanggan`, `ItemTransaksi`, dan `Transaksi` berada di `src/app/services/transaksi.ts`. Halaman detail mengambil data melalui `getTransaksiById(id).subscribe(...)` dan menampilkan `transaksi.pelanggan.nama` serta setiap `item.produk.nama` menggunakan `*ngFor`. Dokumen lama yang belum mempunyai `pelanggan` ditampilkan sebagai **Tidak dicatat**.

Saat menguji, buka tab **Network** pada browser. Sesudah login, request ke `firestore.googleapis.com` harus mengembalikan respons berhasil. Tambah produk dan checkout, lalu refresh halaman untuk memastikan data tetap tersedia. Jika muncul `PERMISSION_DENIED`, periksa akun login dan aturan Firestore yang sudah dipublikasikan. Request REST membutuhkan koneksi internet, sedangkan daftar produk terakhir yang telah dimuat dapat ditampilkan dari cache IndexedDB saat offline.

### Layanan unggah foto kamera

Form produk menggunakan Capacitor Camera API. Foto dikirim dengan `POST` ke `https://ubaya.fun/hybrid/160424188/upload_image.php` sebagai `application/x-www-form-urlencoded`, dengan field `name` (nama file tanpa ekstensi) dan `base64` (data URL foto). Layanan PHP ini berada di luar repository dan **harus aktif serta menerima request dari origin aplikasi** saat demo. Respons yang dipakai aplikasi adalah JSON `{ "result": "success", "url": "https://..." }`; jika `url` tidak diberikan, aplikasi memakai pola lama `https://ubaya.fun/hybrid/160424188/images/{name}.png`. Respons gagal dapat memakai `{ "result": "error", "error": "pesan" }`. Bila host, direktori gambar, atau format file di server berbeda, sesuaikan `uploadUrl` pada `src/app/services/produk.ts` dan URL hasil pada `src/app/produk/form-produk/form-produk.page.ts` sebelum demo. Akun untuk host unggah tidak disimpan di repository. Uji izin kamera ditolak, upload berhasil, dan gambar hasilnya bisa dibuka sebelum menyimpan produk.

---

## Persyaratan Sistem (Prerequisites)

Sebelum menjalankan project ini, pastikan Anda telah menginstal:

1. **Node.js** (Versi LTS direkomendasikan) - [Download di sini](https://nodejs.org/)
2. **Angular CLI** - Install secara global melalui terminal/command prompt:
   ```bash
   npm install -g @angular/cli
   ```
3. **Ionic CLI** - Install secara global melalui terminal/command prompt:
   ```bash
   npm install -g @ionic/cli
   ```

---

## Cara Instalasi

1. Buka terminal atau command prompt.
2. Arahkan ke direktori project SIMOBILE yang sudah diekstrak:
   ```bash
   cd "lokasi-folder-project/SIMOBILE"
   ```
   Ganti `lokasi-folder-project` dengan lokasi folder di komputer Anda.
3. Jalankan perintah berikut untuk mengunduh semua library dan dependency yang dibutuhkan:
   ```bash
   npm install
   ```

---

## Cara Menjalankan Aplikasi

Setelah Firebase dikonfigurasi dan `npm install` selesai, jalankan aplikasi dari folder `SIMOBILE` dengan perintah:

```bash
ionic serve
```

Aplikasi akan memproses _build_ dan otomatis terbuka di browser bawaan Anda (biasanya di `http://localhost:8100`).

Login dengan username `kasir` dan password akun Firebase Authentication yang dibuat pada langkah setup. Selama aplikasi berjalan, **tidak perlu menjalankan proses backend lokal**: REST API Firestore berjalan di Firebase dan membutuhkan koneksi internet. Jika tidak menggunakan Ionic CLI, `npm start` menjalankan Angular dev server (biasanya `http://localhost:4200`).

> **💡 Tips Tampilan Mobile:**
> Agar terlihat seperti di HP, tekan **F12** di browser (Chrome/Edge) untuk membuka Developer Tools, lalu klik ikon **Toggle Device Toolbar** (atau tekan `Ctrl+Shift+M`).

---

## Daftar Fitur

Berikut adalah daftar fitur utama pada aplikasi SIMOBILE:

### 1. Dashboard Interaktif

- **Riwayat Transaksi**: Menampilkan seluruh riwayat transaksi dari API dalam bentuk akordeon (bisa di-klik untuk melihat detail item yang dibeli).
- **Produk Terlaris**: Menampilkan peringkat produk berdasarkan total jumlah (quantity) yang terjual dari seluruh transaksi. Data ini otomatis dihitung dan diperbarui setiap kali ada transaksi baru.

### 2. Manajemen Produk (Katalog)

- **Daftar Produk**: Menampilkan katalog produk beserta foto, stok, dan harga jual. Jika stok habis (0), angka stok akan otomatis berwarna merah sebagai peringatan visual.
- **Pencarian Cerdas (Search)**: Fitur pencarian produk berdasarkan nama secara _real-time_ (hasil pencarian langsung muncul saat mengetik).
- **Filter Kategori**: Menyaring daftar produk berdasarkan kategori tertentu (Sembako, Makanan, Minuman, Mandi).
- **Pencarian Ganda**: Filter kategori dan kolom pencarian nama dapat bekerja bersamaan.

### 3. Detail Produk & Interaksi

- Menampilkan informasi lengkap produk (gambar ukuran besar, nama, harga beli, harga jual, dan sisa stok).
- **Sistem Tambah ke Keranjang**:
  - Tombol akan otomatis non-aktif (_disabled_) dan tidak bisa ditekan jika stok habis.
  - Terdapat **Animasi** membesar (scale bounce) ketika tombol ditekan menggunakan `AnimationController` bawaan Ionic.
  - Dilengkapi validasi: Muncul notifikasi (Alert) sukses jika berhasil, atau notifikasi peringatan jika jumlah pembelian melebihi sisa stok yang ada.

### 4. Sistem Keranjang Belanja (Cart)

- Menampilkan daftar produk yang ingin dibeli beserta kalkulasi subtotal tiap produk.
- Tombol `+` dan `−` mengubah jumlah barang dari minimal 1 sampai batas stok; menekan `−` saat jumlah 1 menampilkan konfirmasi hapus.
- **Hitung Total Otomatis**: Total tagihan belanja dihitung secara dinamis.
- **Hapus Item (Swipe-to-Delete)**: Fitur hapus item dari keranjang dengan gestur kekinian (geser item ke kiri untuk memunculkan tombol hapus).
- **Konfirmasi Transaksi (Checkout)**:
  - Membuat ID dokumen transaksi unik di Firestore.
  - Menyimpan transaksi dan mengurangi stok produk melalui satu commit REST atomik.
  - Mengosongkan keranjang hanya setelah server mengonfirmasi transaksi berhasil.

### 5. Riwayat Transaksi

- Menampilkan daftar riwayat transaksi (tanggal dan total belanja).
- **Pembaruan Riwayat**: Halaman Transaksi dan Dashboard mengambil data terbaru dari REST API setiap kali dibuka.
- **Detail Transaksi**: Pengguna dapat mengklik salah satu riwayat untuk melihat detail struk belanja (barang apa saja yang dibeli pada transaksi tersebut).

### 6. Local Storage (Preferensi & Keranjang)

- **Isi Keranjang Tersimpan**: `CartService` menulis keranjang ke `localStorage` dengan key `app_cart` setiap kali isi berubah (tambah/kurang jumlah, hapus item, checkout). Saat aplikasi dibuka lagi, keranjang dibaca ulang di constructor sehingga tidak hilang walau browser ditutup.
- **Preferensi Tema Gelap**: Pilihan tema disimpan di `localStorage` dengan key `app_dark_mode` (`"true"` / `"false"`). `AppComponent` membaca key ini saat start sehingga tema langsung aktif, dan `PengaturanPage` menyimpannya setiap kali `ion-toggle` diubah.
- Data disimpan sebagai string JSON (`JSON.stringify` / `JSON.parse`), Bila isi `app_cart` rusak atau bukan array, key tersebut dihapus dan keranjang dimulai kosong. Item yang bentuknya tidak lengkap (tanpa `produk`, `quantity`, harga, atau stok) dibuang saat dimuat.
- **Penyegaran dari API**: Karena data keranjang berasal dari Local Storage, harga/stok bisa sudah berubah di server. Saat halaman Keranjang dibuka dengan data hasil cache, `CartService.perbaruiDariApi()` mengambil daftar produk terbaru, memperbarui harga, memotong jumlah yang melebihi stok, dan membuang produk yang sudah dihapus. Pemeriksaan ulang tetap dilakukan sekali lagi sebelum checkout.

---

## Struktur & Teknologi Inti

### Tambahan UAS dan cara menguji

- **Kamera**: Pilih “Ambil Foto dari Kamera” pada form produk. Di browser, `@ionic/pwa-elements` menyediakan antarmuka kamera; di perangkat, Capacitor Camera meminta izin kamera. Penolakan izin menampilkan pesan dan pengguna bisa memakai URL gambar.
- **Offline dengan IndexedDB**: Daftar produk yang berhasil dimuat online disimpan melalui Dexie. Setelah itu, buka Produk, putuskan internet, lalu buka ulang aplikasi pada perangkat/browser yang sama. Setelah sesi login yang tersimpan dipulihkan, katalog terakhir harus tetap terlihat. Saat koneksi kembali, halaman Produk mengambil data baru dari REST API. Tambah/ubah/hapus dan checkout memerlukan koneksi.
- **PWA**: Jalankan `npm run build`, lalu sajikan folder `www` dari **HTTPS** (atau localhost untuk uji lokal). Periksa `manifest.webmanifest`, ikon, service worker, tombol Install di browser, splash aplikasi, dan layar fallback saat aplikasi dibuka offline tanpa sesi yang tersedia. Service worker tidak aktif pada `ionic serve` mode development.
- **Peta**: Buka Lokasi Cabang. Dua marker Leaflet harus terlihat tanpa meminta izin geolokasi; klik masing-masing untuk melihat nama, alamat, dan jam operasional. Tile peta membutuhkan koneksi untuk pemuatan pertama.
- **Pemeriksaan API**: Uji GET daftar/detail, POST/PATCH/DELETE produk, detail transaksi bersarang, dan checkout di tab Network. Periksa indikator loading serta pesan error pada request yang gagal. Jika daftar produk gagal dimuat dari server tetapi cache tersedia, aplikasi menampilkan katalog dari cache dalam mode offline. Aturan Firestore dalam repository harus sudah dipublikasikan pada project Firebase yang dipakai.

Splash PWA berasal dari `src/assets/splash.png` dan CSS aplikasi; pengaturan `@capacitor/splash-screen` di `capacitor.config.ts` berlaku untuk build native Capacitor.

- **Akses Data**: `ProdukService` dan `TransaksiService` mengonsumsi Firestore REST API melalui `HttpClient`, sedangkan `CartService` menampung keranjang sementara di perangkat.
- **Local Storage**: `CartService` dan `PengaturanPage` memakai API `localStorage` browser untuk menyimpan keranjang dan preferensi tema.
- **Lifecycle Management**: Penggunaan cermat perpaduan antara Angular Lifecycle (`ngOnInit`) dan Ionic Lifecycle (`ionViewWillEnter`, `ionViewDidEnter`) untuk mengatasi isu cache halaman (memastikan layar selalu memperbarui data saat berpindah tab).
- **Data Reactivity**: Menerapkan pembaruan memori (_immutability_ menggunakan Spread Operator `[...]`) untuk memancing deteksi perubahan (Change Detection) bawaan Angular agar tampilan selalu _up-to-date_.
