<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';
cors();
guard_origin();
require_method('POST');

$user = current_user();
$data = request_body();
$items = $data['items'] ?? null;
$zip = trim((string)($data['zip'] ?? ''));
$remote = !empty($data['remote']);
$email = $user ? (string)$user['email'] : strtolower(trim((string)($data['email'] ?? '')));

if (!is_array($items) || count($items) === 0) {
    fail('Your cart is empty.');
}

// Server-side catalog/pricing (USD)
$catalog = [
    'gulf-toyota-pickup' => ['name' => '1:32 Gulf Toyota Pickup Alloy Pullback Car', 'cartonUsd' => 391.44, 'pcsPerCarton' => 168, 'grossKg' => 20.2, 'boxCm' => [69.5, 48, 46.5]],
    'kawasaki-inertia-motorcycle' => ['name' => '1:16 Kawasaki Inertia Motorcycle with Lights', 'cartonUsd' => 252.00, 'pcsPerCarton' => 168, 'grossKg' => 22.7, 'boxCm' => [72, 48.5, 56]],
    'water-bird-inertia-motorcycle' => ['name' => '1:16 Alloy Inertia Water Bird Motorcycle with Lights', 'cartonUsd' => 252.00, 'pcsPerCarton' => 168, 'grossKg' => 23.0, 'boxCm' => [72, 48.5, 56]],
    'ducati-pullback-motorcycle' => ['name' => '1:12 Alloy Ducati Pullback Motorcycle with Lights and Sound', 'cartonUsd' => 304.80, 'pcsPerCarton' => 120, 'grossKg' => 30.0, 'boxCm' => [72, 44, 70.5]],
];

$normalized = [];
$productTotal = 0.0;
$actualKg = 0.0;
$volumeKg = 0.0;
$cartons = 0;
$lines = [];

foreach ($items as $item) {
    if (!is_array($item)) continue;
    $slug = clean_slug((string)($item['slug'] ?? ''));
    $qty = (int)($item['qty'] ?? 0);
    if ($qty < 1 || $qty > 999) fail('Invalid quantity.');
    if (!isset($catalog[$slug])) fail('One or more cart items cannot be checked out online. Please request a quote.');
    $p = $catalog[$slug];
    $normalized[] = ['slug'=>$slug,'qty'=>$qty];
    $productTotal += $p['cartonUsd'] * $qty;
    $cartons += $qty;
    $actualKg += $p['grossKg'] * $qty;
    $box = $p['boxCm'];
    $volumeKg += (($box[0]*$box[1]*$box[2]) / 5000.0) * $qty;
    $lines[] = $p['name'] . ' x ' . $qty . ' carton(s)';
}

// Shipping estimate (must match frontend rules)
$shippingUsd = 0.0;
$shippingNote = 'Shipping not included';
if ($zip !== '') {
    if (!preg_match('/^\d{5}(-\d{4})?$/', $zip)) fail('Please enter a valid US ZIP code.');
    $zone = null;
    $first = substr($zip, 0, 1);
    if (strpos('789', $first) !== false) $zone = 'west';
    elseif (strpos('456', $first) !== false) $zone = 'central';
    elseif (strpos('0123', $first) !== false) $zone = 'east';
    $n3 = (int)substr($zip, 0, 3);
    $unsupported = ($n3 >= 6 && $n3 <= 9) || ($n3 >= 967 && $n3 <= 969) || ($n3 >= 995 && $n3 <= 999);
    if ($zone === null || $unsupported) {
        fail('This ZIP code is not serviceable by this shipping channel (US mainland 48 states only). Please contact us.');
    }

    // Remote/DAS/extended ZIP list (US48)
    $remoteList = __DIR__ . '/ups-remote-zips.json';
    $isRemote = (bool)$remote;
    if (is_file($remoteList)) {
        $json = json_decode((string)file_get_contents($remoteList), true);
        $zips = is_array($json['zips'] ?? null) ? $json['zips'] : [];
        $set = array_flip($zips);
        if (isset($set[substr($zip,0,5)])) $isRemote = true;
    }

    $chargeKg = max($actualKg, $volumeKg, 12.0); // 12kg min
    $tiers = [
        ['min'=>12,'max'=>44.99,'west'=>25,'central'=>26,'east'=>27],
        ['min'=>45,'max'=>99.99,'west'=>24,'central'=>25,'east'=>26],
        ['min'=>100,'max'=>200.99,'west'=>22.5,'central'=>24,'east'=>25],
        ['min'=>201,'max'=>499.99,'west'=>18,'central'=>19,'east'=>20],
        ['min'=>500,'max'=>999.99,'west'=>17,'central'=>18,'east'=>19],
        ['min'=>1000,'max'=>999999,'west'=>18,'central'=>18,'east'=>19],
    ];
    $rate = 27.0;
    foreach ($tiers as $t) { if ($chargeKg >= $t['min'] && $chargeKg <= $t['max']) { $rate = (float)$t[$zone]; break; } }
    $rmb = $chargeKg * $rate + ($isRemote ? 130.0 : 0.0);
    $shippingUsd = round(($rmb * 1.30) / 6.55, 2); // 30% margin, 6.55 RMB/USD
    $shippingNote = 'US UPS ocean DDP shipping to ' . substr($zip,0,5) . ($isRemote ? ' (remote/extended area)' : '');
}

$totalUsd = round($productTotal + $shippingUsd, 2);
if ($totalUsd < 1) fail('Invalid total.');

$origin = $_SERVER['HTTP_ORIGIN'] ?? 'https://thrivingelephant.xyz';
if (!in_array($origin, SITE_ORIGINS, true)) $origin = 'https://thrivingelephant.xyz';
$success = $origin . '/account.html?checkout=success';
$cancel = $origin . '/?checkout=cancel#cart';

// Preferred: create Stripe Checkout Session with secret key
if (defined('STRIPE_SECRET_KEY') && STRIPE_SECRET_KEY !== '') {
    $lineItems = [];
    foreach ($normalized as $n) {
        $p = $catalog[$n['slug']];
        $lineItems[] = [
            'price_data' => [
                'currency' => STRIPE_CURRENCY,
                'product_data' => [
                    'name' => $p['name'],
                    'description' => 'Factory-direct wholesale, 1 carton MOQ. ' . $p['pcsPerCarton'] . ' pcs/carton.',
                ],
                'unit_amount' => (int)round($p['cartonUsd'] * 100),
            ],
            'quantity' => $n['qty'],
        ];
    }
    if ($shippingUsd > 0) {
        $lineItems[] = [
            'price_data' => [
                'currency' => STRIPE_CURRENCY,
                'product_data' => [
                    'name' => 'US Shipping (DDP, tax included)',
                    'description' => $shippingNote . '. Estimate; final freight confirmed before shipment.',
                ],
                'unit_amount' => (int)round($shippingUsd * 100),
            ],
            'quantity' => 1,
        ];
    }

    $payload = [
        'mode' => 'payment',
        'success_url' => $success . '&session_id={CHECKOUT_SESSION_ID}',
        'cancel_url' => $cancel,
        'line_items' => $lineItems,
        'billing_address_collection' => 'required',
        'phone_number_collection[enabled]' => 'true',
        'custom_text[submit][message]' => 'Wholesale order. Final carton/shipping details will be confirmed by email.',
        'metadata[cartons]' => (string)$cartons,
        'metadata[zip]' => substr($zip,0,10),
        'metadata[source]' => 'thrivingelephant.xyz',
    ];
    if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $payload['customer_email'] = $email;
    }
    // flatten for form-encoded
    $flat = [];
    $flatten = function($arr, $prefix='') use (&$flat, &$flatten) {
        foreach ($arr as $k=>$v) {
            $key = $prefix === '' ? (string)$k : $prefix . '[' . $k . ']';
            if (is_array($v)) $flatten($v, $key);
            else $flat[$key] = (string)$v;
        }
    };
    $flatten($payload);

    $ch = curl_init('https://api.stripe.com/v1/checkout/sessions');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query($flat),
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . STRIPE_SECRET_KEY,
            'Content-Type: application/x-www-form-urlencoded',
        ],
        CURLOPT_TIMEOUT => 20,
    ]);
    $resp = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($resp === false) fail('Could not connect to Stripe: ' . $err, 502);
    $json = json_decode((string)$resp, true);
    if ($status < 200 || $status >= 300 || empty($json['url'])) {
        $msg = $json['error']['message'] ?? 'Stripe checkout could not be created.';
        fail($msg, 502);
    }
    json_out(['ok'=>true, 'url'=>$json['url'], 'id'=>$json['id'] ?? null, 'totalUsd'=>$totalUsd, 'shippingUsd'=>$shippingUsd, 'productTotalUsd'=>$productTotal]);
}

// Fallback: Stripe Payment Link
if (defined('STRIPE_PAYMENT_LINK') && STRIPE_PAYMENT_LINK !== '') {
    $url = STRIPE_PAYMENT_LINK;
    $sep = strpos($url, '?') === false ? '?' : '&';
    $params = [];
    if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) $params['prefilled_email'] = $email;
    $params['client_reference_id'] = substr(bin2hex(random_bytes(8)), 0, 16);
    $url .= $sep . http_build_query($params);
    json_out(['ok'=>true, 'url'=>$url, 'mode'=>'payment_link', 'totalUsd'=>$totalUsd, 'shippingUsd'=>$shippingUsd, 'productTotalUsd'=>$productTotal, 'note'=>'Payment link opened. Please confirm the total with us if needed.']);
}

fail('Online checkout is not configured yet. Please use Request a Quote and we will send a Stripe invoice.', 503);
