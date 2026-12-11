<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

cors();

json_out([
    'service' => 'Thriving Elephant account API',
    'endpoints' => ['register.php', 'login.php', 'logout.php', 'me.php', 'cart.php', 'health.php'],
]);
