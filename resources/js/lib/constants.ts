import type { OrderStatus } from '@/types';

export const STORE = {
    name: 'Silver Shop',
    email: 'halo@silvershop.id',
    phone: '+62 812 9000 1100',
    instagram: '@silvershop.id',
    address: 'Jl. Senopati No. 21, Jakarta Selatan',
    freeShippingThreshold: 5_000_000,
};

export const NAV_LINKS = [
    { label: 'Beranda', href: '/' },
    { label: 'Belanja', href: '/shop' },
    { label: 'FAQ', href: '/faq' },
];

export const ORDER_STATUS_META: Record<
    OrderStatus,
    { label: string; description: string; className: string; dot: string; step: number }
> = {
    pending_payment: {
        label: 'Menunggu Pembayaran',
        description: 'Selesaikan pembayaran agar pesanan dapat kami proses.',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
        dot: 'bg-amber-500',
        step: 0,
    },
    paid: {
        label: 'Dibayar',
        description: 'Pembayaran berhasil diverifikasi.',
        className: 'bg-cyan-50 text-cyan-700 border-cyan-200',
        dot: 'bg-cyan-500',
        step: 1,
    },
    processing: {
        label: 'Diproses',
        description: 'Pesanan sedang disiapkan oleh tim Silver Shop.',
        className: 'bg-blue-50 text-blue-700 border-blue-200',
        dot: 'bg-blue-500',
        step: 2,
    },
    shipped: {
        label: 'Dikirim',
        description: 'Pesanan sedang dalam perjalanan menuju alamat Anda.',
        className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        dot: 'bg-indigo-500',
        step: 3,
    },
    completed: {
        label: 'Selesai',
        description: 'Pesanan telah diterima. Terima kasih telah berbelanja.',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500',
        step: 4,
    },
    cancelled: {
        label: 'Dibatalkan',
        description: 'Pesanan ini telah dibatalkan.',
        className: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500',
        step: -1,
    },
    refunded: {
        label: 'Pengembalian Dana',
        description: 'Pengembalian dana sedang atau telah diproses.',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
        dot: 'bg-slate-500',
        step: -1,
    },
};

export const ORDER_STEPS: { status: OrderStatus; label: string }[] = [
    { status: 'pending_payment', label: 'Dibuat' },
    { status: 'paid', label: 'Dibayar' },
    { status: 'processing', label: 'Diproses' },
    { status: 'shipped', label: 'Dikirim' },
    { status: 'completed', label: 'Selesai' },
];

export const PAYMENT_INSTRUCTIONS: Record<
    'bank_transfer' | 'qris' | 'cod',
    { title: string; steps: string[] }
> = {
    bank_transfer: {
        title: 'Transfer Bank',
        steps: [
            'Gunakan nomor pesanan sebagai berita transfer.',
            'Transfer ke rekening yang akan dikonfirmasi oleh tim Silver Shop melalui email atau WhatsApp.',
            'Simpan bukti transfer. Admin akan memverifikasi pembayaran dalam 1×24 jam kerja.',
        ],
    },
    qris: {
        title: 'QRIS',
        steps: [
            'Tim Silver Shop akan mengirimkan kode QRIS aktif melalui email atau WhatsApp.',
            'Pindai kode menggunakan aplikasi pembayaran pilihan Anda.',
            'Pembayaran diverifikasi admin sebelum pesanan diproses.',
        ],
    },
    cod: {
        title: 'Bayar di Tempat',
        steps: [
            'Pesanan akan dikirim setelah alamat dan ketersediaan area dikonfirmasi.',
            'Siapkan pembayaran tunai saat kurir tiba.',
            'Periksa kondisi paket sebelum menyelesaikan pembayaran.',
        ],
    },
};
