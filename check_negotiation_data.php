<?php
require_once 'includes/config.php';
require_once 'includes/db.php';

// Get case_id from URL or default to 2
$caseId = isset($_GET['case_id']) ? (int)$_GET['case_id'] : 2;

$draft = dbQueryOne("SELECT data FROM drafts WHERE case_id = ? ORDER BY created_at DESC LIMIT 1", [$caseId]);

if ($draft) {
    $data = json_decode($draft['data'], true);

    echo "Case $caseId - Negotiation Data:\n";
    echo "================================\n\n";

    if (isset($data['negotiation'])) {
        if (isset($data['negotiation']['offers'])) {
            echo "Offers count: " . count($data['negotiation']['offers']) . "\n\n";

            foreach ($data['negotiation']['offers'] as $index => $offer) {
                echo "Offer #" . ($index + 1) . ":\n";
                echo "  Carrier: " . ($offer['carrier_name'] ?? 'N/A') . "\n";
                echo "  Type: " . ($offer['offer_type'] ?? 'N/A') . "\n";
                echo "  Amount: $" . ($offer['top_offer'] ?? '0') . "\n";
                echo "\n";
            }
        } else {
            echo "No offers array found\n";
        }
    } else {
        echo "No negotiation data found\n";
    }
} else {
    echo "No draft found for case $caseId\n";
}
