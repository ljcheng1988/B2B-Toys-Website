<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';
cors();
guard_origin();
require_method('POST');

$data = request_body();
$email = strtolower(trim((string)($data['email'] ?? '')));
$purpose = trim((string)($data['purpose'] ?? 'register'));
if (!in_array($purpose, ['register'], true)) $purpose = 'register';
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
    fail('Please enter a valid email address.');
}

$pdo = db();
$ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');

// rate limit: 5 codes per email per 15 minutes, 10 per IP per 15 minutes
$stmt = $pdo->prepare("SELECT COUNT(*) c FROM verification_codes WHERE email = ? AND purpose = ? AND created_at > (UTC_TIMESTAMP() - INTERVAL 15 MINUTE)");
$stmt->execute([$email, $purpose]);
if ((int)$stmt->fetchColumn() >= 5) {
    fail('Too many verification requests. Please wait 15 minutes and try again.', 429);
}
$stmt = $pdo->prepare("SELECT COUNT(*) c FROM login_attempts WHERE email = ? AND ip = ? AND created_at > (UTC_TIMESTAMP() - INTERVAL 15 MINUTE)");
$stmt->execute([$email . '|code', $ip]);
if ((int)$stmt->fetchColumn() >= 10) {
    fail('Too many verification requests. Please try again later.', 429);
}
$stmt = $pdo->prepare("INSERT INTO login_attempts (email, ip) VALUES (?, ?)");
$stmt->execute([$email . '|code', $ip]);

$code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
$hash = hash('sha256', $code . '|' . $email . '|' . $purpose);
$expires = gmdate('Y-m-d H:i:s', time() + 10 * 60);

$stmt = $pdo->prepare("INSERT INTO verification_codes (email, code_hash, purpose, expires_at) VALUES (?, ?, ?, ?)");
$stmt->execute([$email, $hash, $purpose, $expires]);

$subject = 'Your Thriving Elephant verification code';
$message = "Your verification code is: {$code}\n\nThis code expires in 10 minutes.\n\nIf you did not request this, you can ignore this email.\n\nThriving Elephant\nhttps://thrivingelephant.com";
$sent = send_mail($email, $subject, $message);

json_out([
    'ok' => true,
    'message' => $sent ? 'Verification code sent.' : 'Verification code created. If you do not receive it, please contact us.',
    'expiresIn' => 600,
]);
