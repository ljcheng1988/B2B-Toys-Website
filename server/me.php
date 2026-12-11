<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

cors();

$user = current_user();

json_out(['user' => $user === null ? null : public_user($user)]);
