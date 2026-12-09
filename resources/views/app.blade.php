<!DOCTYPE html>
<html lang="id" class="scroll-smooth">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#071a2b">
        <meta
            name="description"
            content="Silver Shop — kurasi jam tangan premium untuk setiap momen. Autentik, bergaransi, dan dikirim dengan aman ke seluruh Indonesia."
        >
        <meta property="og:title" content="Silver Shop — Waktu, dengan karakter">
        <meta
            property="og:description"
            content="Temukan jam tangan autentik pilihan dengan nuansa premium. Belanja aman, pantau pesanan, dan nikmati layanan purna jual Silver Shop."
        >
        <meta property="og:type" content="website">
        <meta property="og:image" content="{{ asset('images/hero-watch.jpg') }}">
        <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
        <title>Silver Shop — Waktu, dengan karakter</title>

        @viteReactRefresh
        @fonts
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    </head>
    <body class="bg-shell text-navy antialiased">
        <div id="root"></div>
        <noscript>
            <div style="font-family: sans-serif; padding: 48px; text-align: center;">
                Silver Shop membutuhkan JavaScript untuk berjalan. Aktifkan JavaScript di peramban Anda.
            </div>
        </noscript>
    </body>
</html>
