<?php
require_once 'includes/config.php';
require_once 'includes/db.php';

// Check case 21
$draft = dbQueryOne("SELECT data FROM drafts WHERE case_id = 21 ORDER BY created_at DESC LIMIT 1");

if ($draft) {
    $data = json_decode($draft['data'], true);

    if (isset($data['negotiation']['offers'])) {
        $offersCount = count($data['negotiation']['offers']);
        echo "Case 21 - Offers count: $offersCount\n\n";

        if ($offersCount > 0) {
            echo "First 3 offers:\n";
            $first3 = array_slice($data['negotiation']['offers'], 0, 3);
            print_r($first3);

            echo "\n\nLast 3 offers:\n";
            $last3 = array_slice($data['negotiation']['offers'], -3);
            print_r($last3);
        }
    } else {
        echo "No offers found\n";
    }
} else {
    echo "No draft found for case 21\n";
}
