<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

cors();
guard_origin();
require_method('POST');

$data = request_body();

$email    = strtolower(trim((string)($data['email'] ?? '')));
$password = (string)($data['password'] ?? '');
$name     = trim((string)($data['name'] ?? ''));
$company  = trim((string)($data['company'] ?? ''));
$code     = trim((string)($data['code'] ?? ''));

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
    fail('Please enter a valid email address.');
}

if (strlen($password) < 8) {
    fail('Password must be at least 8 characters long.');
}

if (strlen($password) > 72) {
    fail('Password must be 72 characters or fewer.');
}

if ($name === '' || mb_strlen($name) > 120) {
    fail('Please enter your name.');
}

if (mb_strlen($company) > 160) {
    fail('Company name is too long.');
}

if (!preg_match('/^\d{6}$/', $code)) {
    fail('Please enter the 6-digit verification code sent to your email.');
}

$pdo = db();

$codeHash = hash('sha256', $code . '|' . $email . '|register');
$stmt = $pdo->prepare("SELECT id, expires_at, used_at FROM verification_codes WHERE email = ? AND purpose = 'register' AND code_hash = ? ORDER BY id DESC LIMIT 1");
$stmt->execute([$email, $codeHash]);
$codeRow = $stmt->fetch();
if (!$codeRow) {
    fail('Invalid verification code. Please check the code or request a new one.', 400);
}
if (!empty($codeRow['used_at'])) {
    fail('This verification code has already been used. Please request a new one.', 400);
}
if (strtotime((string)$codeRow['expires_at'] . ' UTC') < time()) {
    fail('This verification code has expired. Please request a new one.', 400);
}

$stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);

if ($stmt->fetch()) {
    fail('An account with this email already exists. Please sign in instead.', 409);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

try {
    $pdo->beginTransaction();
    $stmt = $pdo->prepare('INSERT INTO users (email, password_hash, name, company) VALUES (?, ?, ?, ?)');
    $stmt->execute([$email, $hash, $name, $company]);
    $userId = (int)$pdo->lastInsertId();
    $stmt = $pdo->prepare('UPDATE verification_codes SET used_at = UTC_TIMESTAMP() WHERE id = ? AND used_at IS NULL');
    $stmt->execute([(int)$codeRow['id']]);
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    if ($e->getCode() === '23000') {
        fail('An account with this email already exists. Please sign in instead.', 409);
    }

    error_log('TE API register error: ' . $e->getMessage());
    fail('Could not create your account right now. Please try again.', 500);
}

start_user_session($userId);

// Notify the shop owner about the new registration (never block signup on mail failure).
try {
    $notifySubject = 'New buyer registration: ' . $email;
    $notifyBody = "A new wholesale buyer account was created on thrivingelephant.com\n\n"
        . "User ID: {$userId}\n"
        . "Name: {$name}\n"
        . "Company: " . ($company !== '' ? $company : '(not provided)') . "\n"
        . "Email: {$email}\n"
        . "Time (UTC): " . gmdate('Y-m-d H:i:s') . "\n";
    send_mail('thrivingelephant@gmail.com', $notifySubject, $notifyBody);
} catch (Throwable $e) {
    error_log('TE API register notify error: ' . $e->getMessage());
}

json_out([
    'user' => [
        'id'      => $userId,
        'email'   => $email,
        'name'    => $name,
        'company' => $company,
    ],
], 201);
