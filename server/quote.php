<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

cors();
guard_origin();
require_method('POST');

$data = request_body();
$field = static function (string $key, int $max) use ($data): string {
    return mb_substr(trim((string)($data[$key] ?? '')), 0, $max);
};

$name     = $field('name', 120);
$company  = $field('company', 160);
$email    = strtolower($field('email', 190));
$phone    = $field('phone', 60);
$country  = $field('country', 80);
$buyer    = $field('buyerType', 80);
$category = $field('category', 80);
$scale    = $field('scale', 40);
$product  = $field('product', 160);
$quantity = $field('quantity', 80);
$timeline = $field('timeline', 80);
$message  = $field('message', 5000);

if ($name === '' || $company === '') {
    fail('Please enter your name and company.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail('Please enter a valid email address.');
}
if ($country === '') {
    fail('Please enter your country or region.');
}
if ($message === '') {
    fail('Please describe what you are looking for.');
}

$pdo = db();
$ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');

// rate limit: 5 inquiries per IP per hour
$stmt = $pdo->prepare('SELECT COUNT(*) FROM quote_requests WHERE ip = ? AND created_at > (UTC_TIMESTAMP() - INTERVAL 1 HOUR)');
$stmt->execute([$ip]);
if ((int)$stmt->fetchColumn() >= 5) {
    fail('Too many inquiries from this connection. Please try again in an hour or email us.', 429);
}

$ua = mb_substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255);
$stmt = $pdo->prepare(
    'INSERT INTO quote_requests
       (name, company, email, phone, country, buyer_type, category, model_scale, product, quantity, timeline, message, ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
);
$stmt->execute([$name, $company, $email, $phone, $country, $buyer, $category, $scale, $product, $quantity, $timeline, $message, $ip, $ua]);
$id = (int)$pdo->lastInsertId();

$lines = [
    "New quote request #{$id}",
    '',
    "Name: {$name}",
    "Company: {$company}",
    "Email: {$email}",
    "Phone: {$phone}",
    "Country: {$country}",
    "Buyer type: {$buyer}",
    "Model type: {$category}",
    "Scale: {$scale}",
    "Product: {$product}",
    "Quantity: {$quantity}",
    "Timeline: {$timeline}",
    '',
    'Details:',
    $message,
    '',
    'Reply directly to this address or see the record in the quote_requests table.',
];
$sent = send_mail('thrivingelephant@gmail.com', "New quote request #{$id} - {$company}", implode("\n", $lines));

json_out(['ok' => true, 'id' => $id, 'notified' => $sent]);
