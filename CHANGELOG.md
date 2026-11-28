# Changelog

Seluruh perubahan penting pada proyek **Cashier Yakobus** dicatat pada file ini.
Format penulisan mengacu pada standar [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).

---

## [Unreleased] — `feat/prototype-ui-revamp`

### Added (Ditambahkan)
- **Prototipe Dashboard V2 (`/prototype/dashboard`) — Analitik Konsinyasi / Titip Jual**
  - Menambahkan komponen [`ConsignmentAnalyticsSection.tsx`](resources/js/Components/Prototype/Dashboard/ConsignmentAnalyticsSection.tsx) untuk pemantauan bisnis titip jual:
    - Kartu **Hak Toko (Charity Cut / Bagi Hasil)**, **Hak Vendor (Payable to Vendor)**, dan **Total Omset Kotor Konsinyasi**.
    - Indikator **Sell-Through Rate (%)** lengkap dengan progress bar penyerapan barang (Setor Awal, Terjual, dan Sisa/Diretur) serta peringatan stok kritis & habis (*sold out*).
    - Pemantauan **Status Siklus & Audit Fisik Vendor** (`SupplierLock`: Aktif Berjualan, *Counting*, *Submitted*) dan akurasi rekonsiliasi fisik vs kasir (*Variance*).
    - Tabel **10 Mitra Vendor Konsinyasi Teratas** beserta rincian unit terjual, omset bruto, hak toko, dan hak bersih vendor.
- **Metrik Perbandingan Multi-Dimensi (`WoW`, `MoM`, `YoY`)**
  - Menambahkan komponen [`ComparisonMetricsSection.tsx`](resources/js/Components/Prototype/Dashboard/ComparisonMetricsSection.tsx) dengan switcher **WoW (Mingguan / Antar Siklus Akhir Pekan)**, **MoM (Bulanan)**, dan **YoY (Tahunan)** serta visualisasi *Area Chart* dan *Multi-Bar Chart*.
  - Menambahkan selector pill mandiri **`[WoW | MoM | YoY]`** / **`[WoW | MoM]`** langsung pada 6 kartu metrik utama:
    - [`HeroKpis.tsx`](resources/js/Components/Prototype/Dashboard/HeroKpis.tsx): **Total Penjualan**, **Volume Transaksi**, dan **Rata-rata Nilai Belanja (ATV)**.
    - [`ConsignmentAnalyticsSection.tsx`](resources/js/Components/Prototype/Dashboard/ConsignmentAnalyticsSection.tsx): **Hak Toko (Charity Cut)**, **Hak Vendor (Payable)**, dan **Rasio Keterjualan (*Sell-Through Rate*)**.
- **Tab Navigasi Dashboard Baru**
  - Menambahkan tab **`Bagi Hasil & Konsinyasi`** dan **`Perbandingan (YoY, MoM, WoW)`** pada [`DashboardHeader.tsx`](resources/js/Components/Prototype/Dashboard/DashboardHeader.tsx).
- **Backend API Statistik (`StatisticController` & `routes/api.php`)**
  - `GET /api/stats/consignment-financial` (`api.stats.consignment-financial`)
  - `GET /api/stats/consignment-operational` (`api.stats.consignment-operational`)
  - `GET /api/stats/consignment-vendor-cycle` (`api.stats.consignment-vendor-cycle`)
  - `GET /api/stats/consignment-leaderboard` (`api.stats.consignment-leaderboard`)
  - `GET /api/stats/comparisons` (`api.stats.comparisons`)

### Changed (Diubah)
- **Halaman Prototipe Dashboard ([`Dashboard.tsx`](resources/js/Pages/Prototype/Dashboard.tsx) & [`types.ts`](resources/js/Components/Prototype/Dashboard/types.ts))**
  - Menambahkan definisi tipe TypeScript untuk data konsinyasi serta perbandingan `WoW`, `MoM`, dan `YoY`.
  - Mengintegrasikan pengambilan data seluruh metrik baru secara paralel melalui `Promise.all` pada `fetchAllData()`.
- **Halaman Kasir / POS (`Selling`)**
  - Menyelaraskan posisi tombol *refocus* `F2` ke sisi kiri dan mengonversi keranjang belanja menjadi *dense POS table*.
  - Menyesuaikan proporsi tombol *history* dan *close session* agar lebih serasi dengan header.

---

## Riwayat Rilis & Perbaikan Sebelumnya (`main`)

### Fixed & Improved
- **#118**: Memperlebar kolom kuantitas pada tabel `out_supplier_product_transaction`.
- **#116 / #117**: Menambahkan fitur tutup siklus darurat (*guarded manual reset*) saat pengembalian belum tercatat.
- **#115**: Menghapus cache *scan-lookup* agar pembacaan barcode langsung mengambil data terbaru dari database.
- **#114**: Melakukan invalidasi cache scan barcode saat status `is_selling` berubah.
- **#113**: Pengurutan daftar supplier berdasarkan tahun/nomor serta pembaruan filter tahun.
- **#112**: Penandaan produk yang telah memiliki harga periode berikutnya (*next-period price badge*).
- **#111**: Mengubah label tombol *Simpan & Cetak* menjadi *Simpan* pada transaksi keluar supplier.
