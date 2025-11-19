<?php
$json = file_get_contents('c:\xampp\htdocs\MBDS - Calculator\debug_draft.json');
$data = json_decode($json, true);

if ($data && isset($data['insurance']['insurance'][0])) {
    $insurance = $data['insurance']['insurance'][0];

    echo "Insurance item size: " . strlen(json_encode($insurance)) . " bytes\n";
    echo "\nField sizes:\n";

    foreach ($insurance as $key => $value) {
        $size = strlen(json_encode($value));
        if ($size > 1000) {
            echo "- $key: " . number_format($size) . " bytes (LARGE!)\n";
            echo "  Value preview: " . substr(json_encode($value), 0, 200) . "...\n";
        } else {
            echo "- $key: $size bytes\n";
        }
    }
}
