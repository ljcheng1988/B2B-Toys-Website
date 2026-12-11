<?php
declare(strict_types=1);

/**
 * Server-side configuration.
 *
 * Real credentials live in config.local.php, which is created on the server
 * (never committed). Environment variables are used as a fallback.
 */

date_default_timezone_set('UTC');

$localConfig = __DIR__ . '/config.local.php';
if (is_file($localConfig)) {
    require $localConfig;
}

if (!defined('DB_HOST')) define('DB_HOST', getenv('TE_DB_HOST') ?: '127.0.0.1');
if (!defined('DB_NAME')) define('DB_NAME', getenv('TE_DB_NAME') ?: '');
if (!defined('DB_USER')) define('DB_USER', getenv('TE_DB_USER') ?: '');
if (!defined('DB_PASS')) define('DB_PASS', getenv('TE_DB_PASS') ?: '');

if (!defined('SITE_ORIGINS')) {
    define('SITE_ORIGINS', [
        'https://thrivingelephant.xyz',
        'https://www.thrivingelephant.xyz',
        'https://b2b-toys-website.ljforever1314.workers.dev',
    ]);
}

if (!defined('SESSION_COOKIE')) define('SESSION_COOKIE', 'te_session');
if (!defined('SESSION_DAYS')) define('SESSION_DAYS', 30);
if (!defined('COOKIE_DOMAIN')) define('COOKIE_DOMAIN', '.thrivingelephant.xyz');
