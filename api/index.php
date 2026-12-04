<?php

/**
 * Serverless entry point untuk deployment Laravel di Vercel (vercel-php).
 * Menormalkan SCRIPT_NAME agar route /api/* tidak terpotong oleh Symfony Request::getBaseUrl(),
 * serta memastikan seluruh direktori writable di /tmp tersedia saat cold start.
 */
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

$tmpDirs = [
    '/tmp/storage/framework/views',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/logs',
    '/tmp/bootstrap/cache',
    '/tmp/views',
];

foreach (['VIEW_COMPILED_PATH', 'APP_CONFIG_CACHE', 'APP_EVENTS_CACHE', 'APP_PACKAGES_CACHE', 'APP_ROUTES_CACHE', 'APP_SERVICES_CACHE'] as $envKey) {
    $val = getenv($envKey);
    if (is_string($val) && $val !== '') {
        $dir = $envKey === 'VIEW_COMPILED_PATH' ? $val : dirname($val);
        if (str_starts_with($dir, '/tmp')) {
            $tmpDirs[] = $dir;
        }
    }
}

foreach (array_unique($tmpDirs) as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
}

require __DIR__.'/../public/index.php';
