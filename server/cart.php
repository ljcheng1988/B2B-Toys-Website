<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

cors();

$user = require_user();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    json_out(cart_payload((int)$user['id']));
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    header('Allow: GET, POST');
    fail('Method not allowed.', 405);
}

guard_origin();

$data = request_body();
$op   = (string)($data['op'] ?? 'add');
$slug = clean_slug((string)($data['slug'] ?? ''));

$pdo  = db();
$uid  = (int)$user['id'];

if ($op === 'remove') {
    $pdo->prepare('DELETE FROM cart_items WHERE user_id = ? AND slug = ?')->execute([$uid, $slug]);
    json_out(cart_payload($uid));
}

if (!in_array($op, ['add', 'set'], true)) {
    fail('Unknown cart action.');
}

$qty = filter_var($data['qty'] ?? null, FILTER_VALIDATE_INT);

if ($qty === false || $qty < 0 || $qty > 999) {
    fail('Quantity must be between 1 and 999.');
}

if ($qty === 0) {
    $pdo->prepare('DELETE FROM cart_items WHERE user_id = ? AND slug = ?')->execute([$uid, $slug]);
    json_out(cart_payload($uid));
}

if ($op === 'add') {
    $stmt = $pdo->prepare(
        'INSERT INTO cart_items (user_id, slug, qty) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE qty = LEAST(qty + ?, 999)'
    );
    $stmt->execute([$uid, $slug, $qty, $qty]);
} else {
    $stmt = $pdo->prepare(
        'INSERT INTO cart_items (user_id, slug, qty) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE qty = ?'
    );
    $stmt->execute([$uid, $slug, $qty, $qty]);
}

json_out(cart_payload($uid));
