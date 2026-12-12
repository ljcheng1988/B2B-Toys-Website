<?php
declare(strict_types=1);

require __DIR__ . '/config.php';

/* ---------------------------------------------------------------------------
 * Database
 * ------------------------------------------------------------------------ */

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    if (DB_NAME === '' || DB_USER === '') {
        fail('The account service is not configured yet.', 503);
    }

    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (PDOException $e) {
        error_log('TE API database error: ' . $e->getMessage());
        fail('The account service is temporarily unavailable.', 503);
    }

    return $pdo;
}

/* ---------------------------------------------------------------------------
 * HTTP helpers
 * ------------------------------------------------------------------------ */

function cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if ($origin !== '' && in_array($origin, SITE_ORIGINS, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Accept');
        header('Access-Control-Max-Age: 86400');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function json_out(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $message, int $status = 400, array $extra = []): void
{
    json_out(['error' => $message] + $extra, $status);
}

function require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $method) {
        header('Allow: ' . $method);
        fail('Method not allowed.', 405);
    }
}

function request_body(): array
{
    $raw = file_get_contents('php://input');

    if ($raw === false || trim($raw) === '') {
        return $_POST ?: [];
    }

    $data = json_decode($raw, true);
    if (is_array($data)) {
        return $data;
    }

    parse_str($raw, $parsed);
    return is_array($parsed) ? $parsed : [];
}

/**
 * State-changing requests coming from a browser must carry an allowed Origin.
 * Non-browser clients (curl, server-side checks) usually send no Origin header.
 */
function guard_origin(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
        return;
    }

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && !in_array($origin, SITE_ORIGINS, true)) {
        fail('Origin not allowed.', 403);
    }
}

/* ---------------------------------------------------------------------------
 * Sessions
 * ------------------------------------------------------------------------ */

function request_host(): string
{
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    return preg_replace('/:\d+$/', '', $host) ?: '';
}

function cookie_domain(): string
{
    $host = request_host();

    if (preg_match('/(^|\.)thrivingelephant\.xyz$/', $host)) {
        return COOKIE_DOMAIN;
    }

    return '';
}

function is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }

    return (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

function set_session_cookie(string $token, int $expires): void
{
    setcookie(SESSION_COOKIE, $token, [
        'expires'  => $expires,
        'path'     => '/',
        'domain'   => cookie_domain(),
        'secure'   => is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function clear_session_cookie(): void
{
    setcookie(SESSION_COOKIE, '', [
        'expires'  => time() - 3600,
        'path'     => '/',
        'domain'   => cookie_domain(),
        'secure'   => is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function start_user_session(int $userId): void
{
    $token   = bin2hex(random_bytes(32));
    $hash    = hash('sha256', $token);
    $expires = time() + (SESSION_DAYS * 86400);

    $stmt = db()->prepare('INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)');
    $stmt->execute([$userId, $hash, gmdate('Y-m-d H:i:s', $expires)]);

    if (random_int(1, 20) === 1) {
        db()->exec('DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()');
    }

    set_session_cookie($token, $expires);
}

function current_user(): ?array
{
    $token = $_COOKIE[SESSION_COOKIE] ?? '';

    if (!is_string($token) || strlen($token) !== 64 || !ctype_xdigit($token)) {
        return null;
    }

    $stmt = db()->prepare(
        'SELECT u.id, u.email, u.name, u.company
           FROM sessions s
           JOIN users u ON u.id = s.user_id
          WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()
          LIMIT 1'
    );
    $stmt->execute([hash('sha256', $token)]);
    $row = $stmt->fetch();

    if (!$row) {
        clear_session_cookie();
        return null;
    }

    return [
        'id'      => (int)$row['id'],
        'email'   => $row['email'],
        'name'    => $row['name'],
        'company' => $row['company'],
    ];
}

function require_user(): array
{
    $user = current_user();

    if ($user === null) {
        fail('Please sign in to continue.', 401);
    }

    return $user;
}

function public_user(array $user): array
{
    return [
        'id'      => (int)$user['id'],
        'email'   => $user['email'],
        'name'    => $user['name'],
        'company' => $user['company'],
    ];
}

/* ---------------------------------------------------------------------------
 * Cart helpers
 * ------------------------------------------------------------------------ */

function cart_payload(int $userId): array
{
    $stmt = db()->prepare(
        'SELECT slug, qty, updated_at
           FROM cart_items
          WHERE user_id = ?
          ORDER BY created_at ASC, id ASC'
    );
    $stmt->execute([$userId]);
    $rows = $stmt->fetchAll();

    $items = [];
    $count = 0;

    foreach ($rows as $row) {
        $qty     = (int)$row['qty'];
        $count  += $qty;
        $items[] = [
            'slug'      => $row['slug'],
            'qty'       => $qty,
            'updatedAt' => $row['updated_at'],
        ];
    }

    return ['items' => $items, 'count' => $count];
}

function clean_slug(string $slug): string
{
    $slug = strtolower(trim($slug));

    if (!preg_match('/^[a-z0-9][a-z0-9-]{0,119}$/', $slug)) {
        fail('Invalid product.');
    }

    return $slug;
}
