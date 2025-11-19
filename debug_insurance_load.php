<?php
/**
 * Debug script to test insurance data loading
 */

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/db.php';

$caseId = 2;

// Get latest draft
$sql = "SELECT id, case_id, draft_name, data, created_at
        FROM drafts
        WHERE case_id = ?
        ORDER BY created_at DESC
        LIMIT 1";
$draft = dbQueryOne($sql, [$caseId]);

if ($draft) {
    echo "Draft ID: " . $draft['id'] . "\n";
    echo "Draft Name: " . $draft['draft_name'] . "\n";
    echo "Created: " . $draft['created_at'] . "\n\n";

    $data = json_decode($draft['data'], true);

    // Check if insurance data is nested
    $insuranceData = $data['insurance'] ?? null;
    if (isset($insuranceData['insurance'])) {
        // Nested structure
        $insuranceData = $insuranceData['insurance'];
    }

    if ($insuranceData && is_array($insuranceData)) {
        echo "Insurance data found:\n";
        echo "Number of insurance records: " . count($insuranceData) . "\n\n";

        foreach ($insuranceData as $index => $insurance) {
            $indexNum = intval($index) + 1;
            echo "Insurance #" . $indexNum . ":\n";
            echo "  insurance_type: " . ($insurance['insurance_type'] ?? 'N/A') . "\n";
            echo "  carrier_name: " . ($insurance['carrier_name'] ?? 'N/A') . "\n";
            echo "  claim_number: " . ($insurance['claim_number'] ?? 'N/A') . "\n";
            echo "  amount: " . ($insurance['amount'] ?? 'N/A') . "\n";
            echo "\n";
        }
    } else {
        echo "No insurance data found in draft\n";
    }

    echo "\nFull insurance JSON:\n";
    echo json_encode($insuranceData ?? [], JSON_PRETTY_PRINT) . "\n";
} else {
    echo "No draft found for case_id = $caseId\n";
}
?>
