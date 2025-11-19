<?php
$json = file_get_contents('c:\xampp\htdocs\MBDS - Calculator\debug_draft.json');
$data = json_decode($json, true);

if ($data && isset($data['negotiation']['offers'])) {
    $offers = $data['negotiation']['offers'];
    echo "Number of offers: " . count($offers) . "\n";
    echo "Total size: " . number_format(strlen(json_encode($offers))) . " bytes\n\n";

    if (count($offers) > 0) {
        echo "First offer size: " . strlen(json_encode($offers[0])) . " bytes\n";
        echo "First offer keys: " . implode(", ", array_keys($offers[0])) . "\n";
    }
}
