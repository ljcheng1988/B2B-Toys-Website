<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

cors();
guard_origin();
require_method('POST');

$token = $_COOKIE[SESSION_COOKIE] ?? '';

if (is_string($token) && strlen($token) === 64 && ctype_xdigit($token)) {
    db()->prepare('DELETE FROM sessions WHERE token_hash = ?')->execute([hash('sha256', $token)]);
}

clear_session_cookie();

json_out(['ok' => true]);
