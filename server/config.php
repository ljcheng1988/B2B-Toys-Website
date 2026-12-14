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

if (!defined('STRIPE_SECRET_KEY')) define('STRIPE_SECRET_KEY', getenv('STRIPE_SECRET_KEY') ?: '');
if (!defined('STRIPE_PAYMENT_LINK')) define('STRIPE_PAYMENT_LINK', getenv('STRIPE_PAYMENT_LINK') ?: '');
if (!defined('STRIPE_CURRENCY')) define('STRIPE_CURRENCY', getenv('STRIPE_CURRENCY') ?: 'usd');
if (!defined('MAIL_FROM')) define('MAIL_FROM', getenv('MAIL_FROM') ?: 'thrivingelephant@gmail.com');
if (!defined('MAIL_FROM_NAME')) define('MAIL_FROM_NAME', getenv('MAIL_FROM_NAME') ?: 'Thriving Elephant');
if (!defined('MAIL_TRANSPORT')) define('MAIL_TRANSPORT', getenv('MAIL_TRANSPORT') ?: 'mail'); // mail|smtp
if (!defined('SMTP_HOST')) define('SMTP_HOST', getenv('SMTP_HOST') ?: '');
if (!defined('SMTP_PORT')) define('SMTP_PORT', (int)(getenv('SMTP_PORT') ?: 587));
if (!defined('SMTP_USER')) define('SMTP_USER', getenv('SMTP_USER') ?: '');
if (!defined('SMTP_PASS')) define('SMTP_PASS', getenv('SMTP_PASS') ?: '');
if (!defined('SMTP_SECURE')) define('SMTP_SECURE', getenv('SMTP_SECURE') ?: 'tls'); // tls|ssl|''
