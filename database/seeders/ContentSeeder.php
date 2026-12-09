<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\Promotion;
use Illuminate\Database\Seeder;

class ContentSeeder extends Seeder
{
    public function run(): void
    {
        $promotions = [
            [
                'title' => 'Midnight in Motion',
                'subtitle' => 'Koleksi pilihan untuk waktu yang tak ternilai.',
                'description' => 'Dari dial klasik sampai komplikasi kronograf, temukan jam tangan yang menemani setiap babak hidup Anda. Dikurasi dengan teliti, disiapkan dengan standar Silver Shop.',
                'badge' => 'Kurasi Silver Shop',
                'discount_label' => 'Gratis pengiriman di atas Rp5 juta',
                'cta_label' => 'Jelajahi koleksi',
                'cta_url' => '/shop',
                'image' => '/images/hero-watch.jpg',
                'is_featured' => true,
                'is_active' => true,
                'starts_at' => now()->subDay(),
                'ends_at' => now()->addDays(90),
                'sort_order' => 1,
            ],
            [
                'title' => 'The Chronograph Edit',
                'subtitle' => 'Presisi yang terukur.',
                'description' => 'Koleksi kronograf untuk mereka yang memperhatikan setiap detik. Potongan harga hingga 15% untuk model pilihan.',
                'badge' => 'Pilihan editor',
                'discount_label' => 'Hingga 15%',
                'cta_label' => 'Lihat kronograf',
                'cta_url' => '/shop?category=kronograf',
                'image' => '/images/products/watch-03.jpg',
                'is_featured' => false,
                'is_active' => true,
                'starts_at' => now()->subDay(),
                'ends_at' => now()->addDays(30),
                'sort_order' => 2,
            ],
            [
                'title' => 'Deep Blue',
                'subtitle' => 'Tangguh di setiap kedalaman.',
                'description' => 'Jam tangan dengan karakter sport dan ketahanan air tinggi untuk ritme yang lebih aktif.',
                'badge' => 'Sport & diver',
                'discount_label' => 'Harga khusus',
                'cta_label' => 'Lihat koleksi',
                'cta_url' => '/shop?category=sport',
                'image' => '/images/products/watch-06.jpg',
                'is_featured' => false,
                'is_active' => true,
                'starts_at' => now()->subDay(),
                'ends_at' => now()->addDays(45),
                'sort_order' => 3,
            ],
            [
                'title' => 'Smart, Refined',
                'subtitle' => 'Teknologi yang tetap berkelas.',
                'description' => 'Desain ringkas dan nyaman untuk menemani hari yang sibuk tanpa mengorbankan estetika.',
                'badge' => 'Koleksi smart',
                'discount_label' => 'Diskon 14%',
                'cta_label' => 'Lihat koleksi',
                'cta_url' => '/shop?category=smart',
                'image' => '/images/products/watch-02.jpg',
                'is_featured' => false,
                'is_active' => true,
                'starts_at' => now()->subDay(),
                'ends_at' => now()->addDays(45),
                'sort_order' => 4,
            ],
        ];

        foreach ($promotions as $promotion) {
            Promotion::updateOrCreate(['title' => $promotion['title']], $promotion);
        }

        $faqs = [
            [
                'category' => 'Produk & Keaslian',
                'question' => 'Apakah semua jam tangan di Silver Shop original?',
                'answer' => 'Ya. Silver Shop hanya menampilkan produk yang kami peroleh melalui jalur resmi. Setiap produk disertai kartu garansi Silver Shop dan dokumentasi yang relevan. Jika Anda membutuhkan informasi khusus mengenai suatu unit sebelum membeli, tim kami siap membantu melalui halaman kontak.',
                'sort_order' => 1,
            ],
            [
                'category' => 'Produk & Keaslian',
                'question' => 'Bagaimana cara memastikan keaslian produk saat diterima?',
                'answer' => 'Setiap pesanan dikirim dengan unit yang telah diperiksa, kartu garansi, dan kemasan pelindung. Anda dapat memeriksa nomor seri, kondisi fisik, serta dokumentasi produk saat paket tiba. Jika ada ketidaksesuaian, hubungi kami dalam 7 hari sejak paket diterima.',
                'sort_order' => 2,
            ],
            [
                'category' => 'Pemesanan',
                'question' => 'Bagaimana cara memesan di Silver Shop?',
                'answer' => 'Pilih produk yang Anda sukai, tentukan jumlahnya, lalu tambahkan ke keranjang. Buka keranjang, periksa pesanan, dan lanjutkan ke checkout. Isi alamat pengiriman, pilih pengiriman dan metode pembayaran, lalu konfirmasi. Setelah pesanan dibuat, nomor pesanan akan muncul dan dapat dipantau di Riwayat Transaksi.',
                'sort_order' => 3,
            ],
            [
                'category' => 'Pemesanan',
                'question' => 'Apakah pesanan bisa dibatalkan atau diubah?',
                'answer' => 'Pesanan dapat dibatalkan melalui halaman detail pesanan selama statusnya masih Menunggu Pembayaran dan pembayaran belum dikonfirmasi. Setelah pembayaran dikonfirmasi atau pesanan masuk proses, perubahan perlu dikonsultasikan dengan layanan pelanggan. Stok akan dikembalikan secara otomatis untuk pembatalan yang memenuhi syarat.',
                'sort_order' => 4,
            ],
            [
                'category' => 'Pembayaran',
                'question' => 'Metode pembayaran apa yang tersedia?',
                'answer' => 'Anda dapat memilih Transfer Bank (BCA, Mandiri, atau BNI), QRIS, atau Bayar di Tempat untuk area yang didukung. Instruksi pembayaran ditampilkan setelah pesanan dibuat pada halaman konfirmasi dan detail pesanan.',
                'sort_order' => 5,
            ],
            [
                'category' => 'Pembayaran',
                'question' => 'Kapan pesanan diproses setelah pembayaran?',
                'answer' => 'Pesanan diproses setelah pembayaran berhasil diverifikasi oleh tim Silver Shop, umumnya dalam 1×24 jam pada hari kerja. Perubahan status akan tercatat pada Riwayat Transaksi Anda.',
                'sort_order' => 6,
            ],
            [
                'category' => 'Pembayaran',
                'question' => 'Apakah Silver Shop menyimpan data kartu pembayaran?',
                'answer' => 'Tidak. Silver Shop tidak menyimpan nomor kartu atau kode keamanan pembayaran. Untuk metode pembayaran yang membutuhkan penyedia pihak ketiga, data diproses sesuai ketentuan penyedia tersebut.',
                'sort_order' => 7,
            ],
            [
                'category' => 'Pengiriman',
                'question' => 'Berapa biaya dan estimasi pengiriman?',
                'answer' => 'Reguler Rp25.000 (estimasi 2–4 hari kerja), Express Rp45.000 (estimasi 1–2 hari kerja), dan Same Day Rp75.000 untuk area Jabodetabek. Pengiriman reguler gratis untuk pembelian minimal Rp5.000.000. Estimasi dihitung setelah pembayaran diverifikasi dan dapat berbeda untuk wilayah tertentu.',
                'sort_order' => 8,
            ],
            [
                'category' => 'Pengiriman',
                'question' => 'Apakah bisa mengirim ke seluruh Indonesia?',
                'answer' => 'Saat ini pengiriman utama tersedia ke berbagai kota di Indonesia melalui mitra kurir yang bekerja sama. Ketersediaan layanan Same Day terbatas pada area Jabodetabek. Jika alamat Anda berada di area terpencil, tim kami akan menghubungi Anda untuk opsi terbaik.',
                'sort_order' => 9,
            ],
            [
                'category' => 'Garansi & Retur',
                'question' => 'Apa cakupan garansi Silver Shop?',
                'answer' => 'Silver Shop memberikan garansi servis internal selama 12 bulan untuk kerusakan mesin yang bukan disebabkan kelalaian, benturan, atau masuk air melebihi batas pemakaian. Garansi resmi dari merek tetap berlaku sesuai ketentuan masing-masing merek. Simpan kartu garansi dan bukti pembelian.',
                'sort_order' => 10,
            ],
            [
                'category' => 'Garansi & Retur',
                'question' => 'Bagaimana kebijakan pengembalian produk?',
                'answer' => 'Pengajuan retur dapat dilakukan maksimal 7 hari setelah paket diterima, dengan syarat produk belum digunakan, kondisi lengkap, segel dan label masih utuh, serta disertai bukti pembelian. Produk yang telah disesuaikan ukurannya atau mengalami kerusakan akibat pemakaian tidak dapat diretur. Hubungi layanan pelanggan untuk proses pemeriksaan.',
                'sort_order' => 11,
            ],
            [
                'category' => 'Akun',
                'question' => 'Apa manfaat memiliki akun Silver Shop?',
                'answer' => 'Akun memudahkan Anda menyimpan profil pengiriman, melanjutkan checkout dengan cepat, serta memantau riwayat dan status pesanan. Data akun hanya dapat dilihat oleh pemilik akun dan tim operasional yang berwenang.',
                'sort_order' => 12,
            ],
            [
                'category' => 'Akun',
                'question' => 'Bagaimana jika saya lupa kata sandi?',
                'answer' => 'Saat ini pemulihan kata sandi dilakukan melalui bantuan layanan pelanggan. Hubungi tim Silver Shop dengan email akun terdaftar dan kami akan memverifikasi identitas Anda sebelum membantu proses pemulihan.',
                'sort_order' => 13,
            ],
        ];

        foreach ($faqs as $faq) {
            Faq::updateOrCreate(
                ['question' => $faq['question']],
                [...$faq, 'is_active' => true]
            );
        }
    }
}
