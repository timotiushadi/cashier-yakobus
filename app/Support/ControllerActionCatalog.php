<?php

namespace App\Support;

/**
 * Human-readable "what does this method do" descriptions for every
 * controller action, keyed by short class name + method name, so the
 * activity log (see LogControllerActivity middleware) can say more than
 * just "ProductController@store" for whoever is reading the log.
 *
 * Keep this in sync when controller methods are added/renamed/removed -
 * it's the only place that needs touching, not every controller file.
 */
class ControllerActionCatalog
{
    /**
     * @var array<string, array<string, string>>
     */
    protected static array $purposes = [
        'GoogleController' => [
            'login' => 'Redirect user ke halaman login Google OAuth.',
            'callback' => 'Menerima callback dari Google OAuth dan login/membuat user.',
        ],

        'InSupplierProductTransactionController' => [
            'index' => 'Menampilkan halaman laporan stok masuk (backsite).',
            'input' => 'Menampilkan halaman input stok masuk (frontsite, pagi hari).',
            'update' => 'Mencatat/menambah stok masuk dari supplier untuk satu atau lebih produk.',
            'revert' => 'Membatalkan satu transaksi stok masuk dan mengembalikan stok produk.',
            'delete' => 'Menghapus permanen satu transaksi stok masuk.',
            'print' => 'Menampilkan halaman cetak laporan stok masuk hari ini.',
            'apiGetList' => 'API: daftar transaksi stok masuk hari ini.',
            'apiGetTodayHistory' => 'API: riwayat stok masuk hari ini untuk ditampilkan di frontsite.',
        ],

        'OutSupplierProductTransactionController' => [
            'index' => 'Menampilkan halaman laporan retur/stok keluar ke supplier (backsite).',
            'input' => 'Menampilkan halaman input retur produk ke supplier (frontsite).',
            'store' => 'Menyimpan data retur produk (sold/real/selisih quantity & bruto) ke supplier.',
            'apiGetList' => 'API: daftar supplier tahun berjalan beserta produknya untuk form retur.',
            'apiGetRelatedProduct' => 'API: daftar produk milik satu supplier tertentu.',
            'apiGetTodayRecap' => 'API: rekap retur produk hari ini.',
        ],

        'PermissionController' => [
            'index' => 'Menampilkan halaman daftar permission (dijaga permission_access).',
            'create' => 'Form tambah permission baru (belum diimplementasikan).',
            'store' => 'Menyimpan permission baru (belum diimplementasikan).',
            'show' => 'Detail satu permission (belum diimplementasikan).',
            'edit' => 'Form edit permission (belum diimplementasikan).',
            'update' => 'Menyimpan perubahan permission (belum diimplementasikan).',
            'destroy' => 'Menghapus permission (belum diimplementasikan).',
            'apiGetList' => 'API: daftar seluruh permission yang ada.',
        ],

        'ProductController' => [
            'index' => 'Menampilkan halaman daftar produk.',
            'create' => 'Menampilkan form tambah produk baru.',
            'store' => 'Membuat produk baru berikut generate barcode-nya.',
            'edit' => 'Menampilkan form edit produk.',
            'update' => 'Menyimpan perubahan data produk.',
            'updateIsSelling' => 'Mengubah status jual (is_selling) satu produk.',
            'delete' => 'Menghapus permanen satu produk.',
            'printBarcodeFixedQuantity' => 'Cetak barcode satu produk sejumlah barcode_quota.',
            'printMultiBarcode' => 'Cetak QR code satu produk sejumlah yang diminta.',
            'sell_all' => 'Ubah status jual produk secara massal (semua tahun atau tahun tertentu).',
            'resetProductQuantities' => 'Tutup siklus mingguan: produk vendor direset ke 0, produk carry-over ke sisa hasil hitung, semuanya dicatat di history reset.',
            'activateNewPeriod' => 'Aktifkan harga periode berikutnya & buka gerbang produk pending untuk SEMUA produk.',
            'printSellingProductBarcode' => 'Cetak barcode semua produk yang sedang dijual (per supplier).',
            'apiGetList' => 'API: daftar seluruh produk beserta supplier & kategorinya.',
            'apiGetItem' => 'API: detail satu produk berdasarkan barcode (dipakai saat scan kasir).',
            'apiFetchProduct' => 'API: daftar produk yang sedang dijual & berstok, untuk halaman kasir.',
            'generateBarcode' => 'Generate nomor barcode berikutnya untuk supplier & tahun tertentu.',
            'measureExecutionTime' => 'Helper: menjalankan callback sambil mengukur durasi eksekusinya.',
        ],

        'ProductSellingTransactionController' => [
            'index' => 'Menampilkan halaman kasir (frontsite) untuk satu sesi jualan.',
            'store' => 'Memproses transaksi penjualan: kurangi stok & catat pembayaran.',
            'print' => 'Menampilkan halaman cetak struk transaksi penjualan.',
            'apiGetHistoryByUserID' => 'API: riwayat transaksi jualan hari ini milik satu user/sesi.',
            'measureExecutionTime' => 'Helper: menjalankan callback sambil mengukur durasi eksekusinya.',
        ],

        'ProductSellingTransactionPageController' => [
            'index' => 'Menampilkan halaman pemilihan sesi sebelum mulai berjualan.',
        ],

        'ProfileController' => [
            'edit' => 'Menampilkan form edit profil user yang sedang login.',
            'update' => 'Menyimpan perubahan profil (nama/email) user yang sedang login.',
            'destroy' => 'Menghapus akun user yang sedang login.',
        ],

        'RoleController' => [
            'index' => 'Menampilkan halaman daftar role.',
            'create' => 'Form tambah role baru (belum diimplementasikan).',
            'store' => 'Menyimpan role baru (belum diimplementasikan).',
            'show' => 'Detail satu role (belum diimplementasikan).',
            'edit' => 'Menampilkan form edit role beserta permission-nya.',
            'update' => 'Menyimpan perubahan judul role dan/atau permission yang di-assign.',
            'destroy' => 'Menghapus role (belum diimplementasikan).',
            'detach_permission' => 'Melepas satu permission dari sebuah role.',
            'apiGetList' => 'API: daftar role beserta jumlah permission-nya.',
        ],

        'SellingSessionController' => [
            'index' => 'Menampilkan halaman daftar sesi jualan.',
            'create' => 'Menampilkan form tambah sesi jualan baru.',
            'store' => 'Menyimpan sesi jualan baru.',
            'edit' => 'Menampilkan form edit sesi jualan.',
            'update' => 'Menyimpan perubahan nama sesi jualan.',
            'delete' => 'Menghapus permanen satu sesi jualan.',
            'apiGetSession' => 'API: daftar seluruh sesi jualan.',
        ],

        'SellingTransactionController' => [
            'index' => 'Menampilkan halaman laporan transaksi penjualan.',
            'export' => 'Export laporan penjualan bulanan ke Excel.',
            'revert' => 'Membatalkan satu transaksi penjualan dan mengembalikan stok.',
            'destroy' => 'Menghapus permanen satu transaksi penjualan.',
            'print' => 'Menampilkan halaman cetak struk/invoice transaksi penjualan.',
            'apiGetList' => 'API: daftar seluruh transaksi penjualan.',
        ],

        'StatisticController' => [
            'apiStatisticGetTotalSelling' => 'API: total penjualan (dashboard).',
            'apiStatisticGetTotalPaymentMethodLastSell' => 'API: rekap metode pembayaran bulan berjalan.',
            'apiGetTotalTransaction' => 'API: total transaksi bulan ini vs bulan lalu.',
            'apiGetTotalSales' => 'API: total omzet bulan ini vs bulan lalu.',
            'apiGetSalesYearOverYear' => 'API: perbandingan omzet tahun ini vs tahun lalu.',
            'apiGetAverageTransactionValue' => 'API: rata-rata nilai transaksi bulan ini vs bulan lalu.',
            'apiGetPaymentMethodBreakdown' => 'API: distribusi metode pembayaran bulan berjalan.',
            'apiGetTopSellingProducts' => 'API: produk terlaris.',
            'apiGetTopSuppliersBySales' => 'API: supplier dengan penjualan tertinggi.',
            'apiGetTotalProduct' => 'API: total produk & produk baru bulan ini.',
            'apiGetTotalSupplier' => 'API: total supplier & supplier baru bulan ini.',
            'apiGetLastestSales' => 'API: transaksi penjualan terbaru untuk dashboard.',
            'apiGetTodaySalesByUserAndSession' => 'API: rekap penjualan hari ini per user & sesi.',
        ],

        'SupplierController' => [
            'index' => 'Menampilkan halaman daftar supplier.',
            'create' => 'Menampilkan form tambah supplier baru.',
            'store' => 'Menyimpan supplier baru.',
            'edit' => 'Menampilkan form edit supplier.',
            'update' => 'Menyimpan perubahan data supplier.',
            'updateSupplierProduct' => 'Menyimpan perubahan produk milik supplier tertentu.',
            'delete' => 'Menghapus permanen satu supplier.',
            'printAllProductBarcode' => 'Cetak barcode seluruh produk dari seluruh supplier.',
            'printAllSupplierProductBarcode' => 'Cetak barcode seluruh produk milik satu supplier.',
            'exportSupplierProductBarcodes' => 'Export barcode produk supplier ke file (zip/excel).',
            'apiGetList' => 'API: daftar seluruh supplier.',
            'apiAvailableNumbers' => 'API: nomor supplier yang masih tersedia untuk tahun tertentu.',
        ],

        'SupplierMenuImportController' => [
            'index' => 'Menampilkan halaman import menu supplier dari Excel.',
            'downloadTemplate' => 'Unduh template Excel untuk import menu supplier.',
            'preview' => 'Membaca & menampilkan preview file Excel sebelum di-commit.',
            'commit' => 'Menyimpan hasil import menu supplier ke database.',
        ],

        'UserController' => [
            'index' => 'Menampilkan halaman daftar user.',
            'create' => 'Menampilkan form tambah user baru.',
            'store' => 'Membuat user baru beserta role-nya.',
            'show' => 'Detail satu user (belum diimplementasikan).',
            'edit' => 'Menampilkan form edit user.',
            'update' => 'Menyimpan perubahan data user & role-nya.',
            'destroy' => 'Menghapus permanen satu user.',
            'apiGetList' => 'API: daftar seluruh user beserta role-nya.',
        ],

        // Auth scaffolding (Laravel Breeze)
        'AuthenticatedSessionController' => [
            'create' => 'Menampilkan halaman login.',
            'store' => 'Memproses percobaan login user.',
            'destroy' => 'Logout user yang sedang login.',
        ],
        'ConfirmablePasswordController' => [
            'show' => 'Menampilkan halaman konfirmasi ulang password.',
            'store' => 'Memvalidasi konfirmasi ulang password.',
        ],
        'EmailVerificationNotificationController' => [
            'store' => 'Mengirim ulang email verifikasi.',
        ],
        'EmailVerificationPromptController' => [
            '__invoke' => 'Menampilkan halaman "silakan verifikasi email".',
        ],
        'NewPasswordController' => [
            'create' => 'Menampilkan form reset password (dari link email).',
            'store' => 'Menyimpan password baru hasil reset.',
        ],
        'PasswordController' => [
            'update' => 'Mengubah password user yang sedang login.',
        ],
        'PasswordResetLinkController' => [
            'create' => 'Menampilkan form "lupa password".',
            'store' => 'Mengirim email link reset password.',
        ],
        'RegisteredUserController' => [
            'create' => 'Menampilkan form registrasi user baru.',
            'store' => 'Mendaftarkan user baru.',
        ],
        'VerifyEmailController' => [
            '__invoke' => 'Memverifikasi email user dari link yang diklik.',
        ],
    ];

    /**
     * @param string $action e.g. "App\Http\Controllers\ProductController@store", or "Closure"
     */
    public static function purpose(string $action): string
    {
        if (!str_contains($action, '@')) {
            return 'Route tanpa controller (closure) - lihat nama route.';
        }

        [$class, $method] = explode('@', $action, 2);
        $shortClass = class_basename($class);

        return static::$purposes[$shortClass][$method] ?? static::humanize($method);
    }

    protected static function humanize(string $method): string
    {
        $withSpaces = preg_replace('/(?<!^)[A-Z]/', ' $0', str_replace('_', ' ', $method));

        return 'Tujuan belum didokumentasikan: ' . lcfirst($withSpaces ?? $method);
    }
}
