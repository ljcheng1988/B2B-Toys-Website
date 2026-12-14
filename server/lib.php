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

function send_mail(string $to, string $subject, string $message): bool
{
    $from = defined('MAIL_FROM') ? MAIL_FROM : 'no-reply@thrivingelephant.xyz';
    $fromName = defined('MAIL_FROM_NAME') ? MAIL_FROM_NAME : 'Thriving Elephant';
    $transport = defined('MAIL_TRANSPORT') ? strtolower((string)MAIL_TRANSPORT) : 'mail';

    if ($transport === 'smtp' && defined('SMTP_HOST') && SMTP_HOST !== '') {
        return smtp_send($to, $subject, $message, $from, $fromName);
    }

    $headers = [];
    $headers[] = 'From: ' . $fromName . ' <' . $from . '>';
    $headers[] = 'Reply-To: ' . $from;
    $headers[] = 'Content-Type: text/plain; charset=UTF-8';
    $headers[] = 'X-Mailer: PHP/' . phpversion();
    return @mail($to, $subject, $message, implode("\r\n", $headers));
}

function smtp_read($fp): string
{
    $data = '';
    while (!feof($fp)) {
        $line = fgets($fp, 515);
        if ($line === false) break;
        $data .= $line;
        if (isset($line[3]) && $line[3] === ' ') break; // final reply line
    }
    return $data;
}

function smtp_cmd($fp, string $cmd, array $expect = [250]): void
{
    if ($cmd !== '') {
        fwrite($fp, $cmd . "\r\n");
    }
    $resp = smtp_read($fp);
    $code = (int)substr($resp, 0, 3);
    if (!in_array($code, $expect, true)) {
        throw new RuntimeException('SMTP error: ' . trim($resp));
    }
}

function smtp_send(string $to, string $subject, string $message, string $from, string $fromName): bool
{
    $host = SMTP_HOST;
    $port = defined('SMTP_PORT') ? (int)SMTP_PORT : 587;
    $user = defined('SMTP_USER') ? (string)SMTP_USER : '';
    $pass = defined('SMTP_PASS') ? (string)SMTP_PASS : '';
    $secure = defined('SMTP_SECURE') ? strtolower((string)SMTP_SECURE) : 'tls';

    $remote = ($secure === 'ssl' ? 'ssl://' : '') . $host . ':' . $port;
    $fp = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT);
    if (!$fp) {
        error_log('TE SMTP connect failed: ' . $errstr);
        return false;
    }
    stream_set_timeout($fp, 15);

    try {
        smtp_cmd($fp, '', [220]);
        $hostName = request_host() ?: 'localhost';
        smtp_cmd($fp, 'EHLO ' . $hostName, [250]);

        if ($secure === 'tls') {
            smtp_cmd($fp, 'STARTTLS', [220]);
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('SMTP TLS negotiation failed.');
            }
            smtp_cmd($fp, 'EHLO ' . $hostName, [250]);
        }

        if ($user !== '') {
            smtp_cmd($fp, 'AUTH LOGIN', [334]);
            smtp_cmd($fp, base64_encode($user), [334]);
            smtp_cmd($fp, base64_encode($pass), [235]);
        }

        smtp_cmd($fp, 'MAIL FROM:<' . $from . '>', [250]);
        smtp_cmd($fp, 'RCPT TO:<' . $to . '>', [250, 251]);
        smtp_cmd($fp, 'DATA', [354]);

        $headers = [];
        $headers[] = 'From: ' . $fromName . ' <' . $from . '>';
        $headers[] = 'To: <' . $to . '>';
        $headers[] = 'Reply-To: ' . $from;
        $headers[] = 'Subject: ' . $subject;
        $headers[] = 'Date: ' . gmdate('D, d M Y H:i:s') . ' +0000';
        $headers[] = 'MIME-Version: 1.0';
        $headers[] = 'Content-Type: text/plain; charset=UTF-8';
        $headers[] = 'Content-Transfer-Encoding: 8bit';
        $body = str_replace(["\r\n", "\r"], "\n", $message);
        $body = str_replace("\n", "\r\n", $body);
        // dot-stuffing
        $body = preg_replace('/^\./m', '..', $body);
        fwrite($fp, implode("\r\n", $headers) . "\r\n\r\n" . $body . "\r\n.\r\n");
        $resp = smtp_read($fp);
        $code = (int)substr($resp, 0, 3);
        if ($code !== 250) throw new RuntimeException('SMTP DATA failed: ' . trim($resp));
        smtp_cmd($fp, 'QUIT', [221, 250]);
        fclose($fp);
        return true;
    } catch (Throwable $e) {
        error_log('TE SMTP send failed: ' . $e->getMessage());
        try { fwrite($fp, "QUIT\r\n"); } catch (Throwable $ignored) {}
        fclose($fp);
        return false;
    }
}
