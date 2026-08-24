# Cashier Yakobus

Aplikasi kasir (Point of Sale) berbasis web untuk toko/kafe retail, dibangun dengan **Laravel 10** (backend) dan **Inertia.js + React + TypeScript** (frontend). Mengelola produk, supplier/vendor, sesi penjualan, transaksi kasir, stok masuk/keluar dari supplier, pencetakan barcode, serta akses berbasis role & permission.

UI dan istilah domain (format Rupiah, locale `id-ID`, label seperti "Aktifkan Periode Baru", "Cetak Barcode") menunjukkan aplikasi ini dibangun khusus untuk kebutuhan retail di Indonesia.

## Fitur Utama

### Kasir & Transaksi Penjualan (Frontsite)
- **Mulai sesi kasir** (`/start`) — membuka sesi penjualan baru sebelum mulai melayani transaksi.
- **Alur jual (`/selling`)** — keranjang belanja, scan/cari produk by barcode, checkout dengan beberapa metode pembayaran (Cash/Tunai, QRIS, Transfer via BCA), hitung kembalian, dan retur.
- **Stok masuk supplier (`/in`)** — mencatat produk yang masuk dari supplier ke stok toko (biasanya scan pagi hari saat procurement).
- **Stok keluar supplier (`/out`)** — mencatat produk yang dikembalikan/keluar ke supplier.

### Manajemen Data Master (Backsite)
- **Produk** — CRUD produk, kategori, kuota barcode, status jual (`is_selling`), riwayat harga.
- **Supplier/Vendor** — CRUD supplier, nomor vendor unik per tahun (maksimal 100 nomor per tahun, reset tiap tahun), rekening BCA & rate donasi/charity.
- **Sesi Penjualan** — pengelolaan sesi kasir (mis. "Sesi Pagi", "Sesi Siang", "Inkubasi").

### Harga Periodik & Import Menu
- **Staged pricing** — harga baru (`next_selling_price`) bisa disiapkan lebih dulu tanpa langsung berlaku, lalu diaktifkan serentak lewat satu tombol **"Aktifkan Periode Baru"** saat periode baru resmi dimulai (siklus ±2 bulan sekali sesuai kesepakatan dengan vendor).
- **Import menu dari Excel** — unggah template Excel berisi data vendor/menu/harga untuk tahun berjalan, dengan preview & validasi per baris (harga tidak valid, kategori tidak dikenal, baris duplikat, vendor tidak cocok) sebelum benar-benar disimpan.
- Produk yang masih menunggu aktivasi periode (`pending_activation`) disembunyikan dari lookup barcode kasir, supaya stiker yang sudah dicetak lebih awal tidak bisa ter-scan sebelum periodenya benar-benar mulai.

### Barcode & Pencetakan
- Cetak barcode per produk (jumlah tetap sesuai kuota, atau jumlah custom).
- Cetak barcode gabungan per supplier atau semua produk yang sedang dijual (`is_selling`), dengan kode format `{nomor_vendor}/{periode}` (periode diisi bebas oleh petugas, biasanya angka romawi seperti "V").
- Export barcode sebagai gambar PNG atau ZIP per supplier.

### Dashboard Analitik
- **Statistik ringkas**: total penjualan, jumlah transaksi, jumlah produk, jumlah supplier — masing-masing dengan perbandingan bulan ini vs bulan lalu.
- **Perbandingan tahunan (year-over-year)**: grafik penjualan per bulan, tahun ini vs tahun lalu.
- **Rata-rata nilai transaksi**, **breakdown metode pembayaran**, **produk terlaris** (berdasarkan quantity terjual), **top 10 vendor** (estimasi nilai penjualan berdasarkan harga jual saat ini), dan **penjualan hari ini per kasir & per sesi**.
- Grafik penjualan 6 bulan terakhir dan breakdown metode pembayaran.

### Akses & Keamanan (RBAC)
- Sistem role/permission kustom (bukan Spatie): sebuah role punya banyak permission, seorang user punya banyak role.
- Setiap request membangun Laravel Gate secara dinamis dari cache permission, lalu frontend mengecek akses lewat array `auth.can` yang dikirim ke setiap halaman Inertia.
- Login via email/password (Laravel Breeze) atau Google OAuth (`laravel/socialite`).
- Halaman manajemen Permission, Role, dan User untuk mengatur siapa boleh akses apa.

## Cakupan (Scope)

**Termasuk dalam scope:**
- Operasional kasir harian: jual, stok masuk/keluar, sesi kasir.
- Manajemen data master produk & supplier, termasuk siklus harga periodik.
- Pelaporan & analitik dashboard berbasis data transaksi yang ada di sistem.
- Manajemen akses pengguna (role & permission).

**Di luar scope (saat ini):**
- Tidak ada modul akuntansi/pembukuan penuh — data keuangan yang tersedia terbatas pada apa yang tercatat di transaksi penjualan.
- Nilai penjualan per produk/vendor pada dashboard bersifat **estimasi** (dihitung dari harga jual saat ini), karena skema database belum menyimpan snapshot harga di setiap baris transaksi historis.
- Tidak ada integrasi pembayaran online/payment gateway — metode pembayaran (Cash, QRIS, Transfer) dicatat manual oleh kasir, bukan diproses otomatis.
- Manajemen pelanggan (customer profile/loyalty) belum ada — transaksi tidak terhubung ke identitas pelanggan.

## Cara Penggunaan

### Kebutuhan sistem
- PHP 8.1+
- Composer
- Node.js & npm
- MySQL

### Instalasi

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Atur koneksi database di `.env`, lalu jalankan migrasi:

```bash
php artisan migrate
```

### Menjalankan aplikasi (development)

Jalankan backend dan frontend secara bersamaan (dua terminal terpisah):

```bash
php artisan serve
npm run dev
```

Buka `http://localhost:8000` di browser.

### Alur penggunaan singkat
1. **Login** sebagai user dengan role yang sesuai (admin, kasir, operator, atau supplier — tergantung permission yang diberikan).
2. **Backsite → Master Data**: lengkapi data Supplier dan Product terlebih dahulu (atau import lewat Excel untuk menu supplier).
3. **Frontsite → Start**: buka sesi penjualan baru di awal hari/shift.
4. **Frontsite → Selling**: layani transaksi penjualan menggunakan sesi yang sudah dibuka.
5. **Frontsite → In/Out**: catat stok masuk dari supplier (procurement) dan stok keluar (retur ke supplier).
6. **Backsite → Dashboard**: pantau performa penjualan, produk terlaris, dan metode pembayaran yang paling sering dipakai.
7. Saat periode harga baru dimulai (siklus ±2 bulan): siapkan harga baru lewat halaman Product (kolom "Next Period Price"), lalu klik **"Aktifkan Periode Baru"** untuk mengaktifkannya serentak.

### Test & code style

```bash
php artisan test          # atau: vendor/bin/phpunit
vendor/bin/pint            # PHP code style (Laravel Pint)
npm run build               # type-check TypeScript + build production assets
```

## Dokumentasi Tambahan

Panduan arsitektur teknis lebih detail untuk kontributor/AI coding assistant tersedia di [`CLAUDE.md`](./CLAUDE.md).
