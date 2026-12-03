<?php
// Decides the result of each spin. Runs on the server, so visitors can't see these odds.

header('Content-Type: application/json');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Use POST']);
    exit;
}

// Chance of each prize, in percent. They don't have to add up to exactly 100:
// the numbers are scaled automatically.
$odds = [
    50   => 95,
    100  => 5,
    200  => 1,
    500  => 0.05,
    1000 => 0.01,
];

// Optional: set to a prize amount (e.g. 50) to ALWAYS give that amount.
// Leave as null to use the odds above.
$fixedPrize = null;

if ($fixedPrize !== null && isset($odds[$fixedPrize])) {
    $value = $fixedPrize;
} else {
    $total = array_sum($odds);
    $roll  = (random_int(0, 99999999) / 100000000) * $total;
    $value = array_key_last($odds); // safety fallback
    foreach ($odds as $amount => $percent) {
        if ($roll < $percent) {
            $value = $amount;
            break;
        }
        $roll -= $percent;
    }
}

echo json_encode(['value' => $value]);
