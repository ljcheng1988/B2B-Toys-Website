<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

cors();

try {
    $pdo  = db();
    $pdo->query('SELECT 1');
    $tables = $pdo->query("SHOW TABLES LIKE 'users'")->fetchAll();

    json_out([
        'ok'      => count($tables) > 0,
        'php'     => PHP_VERSION,
        'service' => 'thriving-elephant-api',
    ]);
} catch (Throwable $e) {
    error_log('TE API health error: ' . $e->getMessage());
    fail('Health check failed.', 503);
}
