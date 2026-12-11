<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

cors();
guard_origin();
require_method('POST');

$data     = request_body();
$email    = strtolower(trim((string)($data['email'] ?? '')));
$password = (string)($data['password'] ?? '');

if ($email === '' || $password === '') {
    fail('Please enter your email and password.');
}

$ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');

$stmt = db()->prepare(
    'SELECT COUNT(*) FROM login_attempts
      WHERE email = ? AND ip = ? AND created_at > (UTC_TIMESTAMP() - INTERVAL 15 MINUTE)'
);
$stmt->execute([$email, $ip]);

if ((int)$stmt->fetchColumn() >= 8) {
    fail('Too many failed attempts. Please try again in 15 minutes.', 429);
}

$stmt = db()->prepare('SELECT id, email, password_hash, name, company FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    $stmt = db()->prepare('INSERT INTO login_attempts (email, ip) VALUES (?, ?)');
    $stmt->execute([$email, $ip]);

    if (random_int(1, 20) === 1) {
        db()->exec('DELETE FROM login_attempts WHERE created_at < (UTC_TIMESTAMP() - INTERVAL 1 DAY)');
    }

    fail('Invalid email or password.', 401);
}

if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
    $stmt = db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
    $stmt->execute([password_hash($password, PASSWORD_DEFAULT), $user['id']]);
}

db()->prepare('DELETE FROM login_attempts WHERE email = ? AND ip = ?')->execute([$email, $ip]);

start_user_session((int)$user['id']);

json_out(['user' => public_user($user)]);
