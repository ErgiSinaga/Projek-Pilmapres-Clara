<?php

/**
 * Serverless entry point untuk deployment Laravel di Vercel (vercel-php).
 * Menyiapkan direktori writable di /tmp sebelum meneruskan request ke public/index.php.
 */
$tmpDirs = [
    '/tmp/storage/framework/views',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/logs',
    '/tmp/bootstrap/cache',
];

foreach ($tmpDirs as $dir) {
    if (! is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
}

require __DIR__.'/../public/index.php';
