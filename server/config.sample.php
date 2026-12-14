<?php
/**
 * Copy this file to config.local.php on the server and fill in the MySQL
 * credentials created in the BT panel. Never commit config.local.php.
 */

define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'thriving_elephant');
define('DB_USER', 'thriving_elephant');
define('DB_PASS', 'CHANGE_ME');

// Stripe (personal account). Use a Payment Link OR a Secret Key for Checkout Sessions.
// define('STRIPE_PAYMENT_LINK', 'https://buy.stripe.com/...');
define('STRIPE_SECRET_KEY', ''); // sk_live_... or sk_test_...
define('STRIPE_CURRENCY', 'usd');

// Mail sender for verification codes
define('MAIL_FROM', 'thrivingelephant@gmail.com');
define('MAIL_FROM_NAME', 'Thriving Elephant');
// define('MAIL_TRANSPORT', 'smtp'); // mail|smtp
// define('SMTP_HOST', 'smtp.example.com');
// define('SMTP_PORT', 587);
// define('SMTP_USER', 'user@example.com');
// define('SMTP_PASS', 'password');
// define('SMTP_SECURE', 'tls'); // tls|ssl

// Optional: add extra origins (for example a staging domain).
// define('SITE_ORIGINS', [
//     'https://thrivingelephant.xyz',
//     'https://www.thrivingelephant.xyz',
// ]);
