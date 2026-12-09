<?php

// Entry point Vercel: filesystem read-only, hanya /tmp yang bisa ditulis.
foreach (['views', 'cache'] as $dir) {
    if (! is_dir("/tmp/$dir")) {
        mkdir("/tmp/$dir", 0755, true);
    }
}

// Tanpa ini Laravel menganggap "/api" sebagai base path dan route /api/* jadi 404.
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

require __DIR__.'/../public/index.php';
