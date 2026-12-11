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

$pdo = db();

$stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);

if ($stmt->fetch()) {
    fail('An account with this email already exists. Please sign in instead.', 409);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

try {
    $stmt = $pdo->prepare('INSERT INTO users (email, password_hash, name, company) VALUES (?, ?, ?, ?)');
    $stmt->execute([$email, $hash, $name, $company]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        fail('An account with this email already exists. Please sign in instead.', 409);
    }

    error_log('TE API register error: ' . $e->getMessage());
    fail('Could not create your account right now. Please try again.', 500);
}

$userId = (int)$pdo->lastInsertId();
start_user_session($userId);

json_out([
    'user' => [
        'id'      => $userId,
        'email'   => $email,
        'name'    => $name,
        'company' => $company,
    ],
], 201);
