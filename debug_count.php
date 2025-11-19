<?php
$json = file_get_contents('c:\xampp\htdocs\MBDS - Calculator\debug_draft.json');
$data = json_decode($json, true);

if ($data) {
    echo "Insurance items: " . (isset($data['insurance']['insurance']) ? count($data['insurance']['insurance']) : 0) . PHP_EOL;
    echo "Medical bills providers: " . (isset($data['medical_bills']['providers']) ? count($data['medical_bills']['providers']) : 0) . PHP_EOL;
    echo "Expenses costs: " . (isset($data['expenses']['costs']) ? count($data['expenses']['costs']) : 0) . PHP_EOL;
    echo "Total JSON size: " . strlen($json) . " bytes" . PHP_EOL;

    if (isset($data['insurance']['insurance']) && count($data['insurance']['insurance']) > 0) {
        echo "\nFirst insurance item keys: " . implode(", ", array_keys($data['insurance']['insurance'][0])) . PHP_EOL;
    }
} else {
    echo "Invalid JSON" . PHP_EOL;
    echo "JSON error: " . json_last_error_msg() . PHP_EOL;
}
