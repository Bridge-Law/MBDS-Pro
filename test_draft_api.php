<?php
// Test draft API response for case 1
require_once 'includes/config.php';
require_once 'includes/db.php';

// Simulate admin session
$userId = 1;
$caseId = 1;

// Check case access
$case = dbQueryOne("SELECT * FROM cases WHERE id = ?", [$caseId]);
if (!$case) {
    die(json_encode(['error' => 'Case not found']));
}

// Get latest draft
$draft = dbQueryOne(
    "SELECT * FROM drafts WHERE case_id = ? ORDER BY id DESC LIMIT 1",
    [$caseId]
);

if (!$draft) {
    die(json_encode(['error' => 'No draft found']));
}

// Parse and return
$data = json_decode($draft['data'], true);

echo "=== DRAFT FOUND ===\n";
echo "Draft ID: " . $draft['id'] . "\n";
echo "Case ID: " . $draft['case_id'] . "\n";
echo "Draft Name: " . $draft['draft_name'] . "\n\n";

echo "=== MEDICAL BILLS ===\n";
echo "Providers: " . count($data['medical_bills']['providers'] ?? []) . "\n\n";

echo "=== INSURANCE ===\n";
echo "Carriers: " . count($data['insurance']['insurance'] ?? []) . "\n\n";

echo "=== EXPENSES ===\n";
if (isset($data['expenses']['costs'])) {
    echo "Items: " . count($data['expenses']['costs']) . "\n";
    foreach ($data['expenses']['costs'] as $i => $exp) {
        echo "  " . ($i+1) . ". " . $exp['payee'] . " - $" . $exp['paid_amount'] . " (" . $exp['description'] . ")\n";
    }
} else {
    echo "NO EXPENSES FOUND!\n";
}

echo "\n=== NEGOTIATION ===\n";
if (isset($data['negotiation']['negotiations'])) {
    echo "Negotiations: " . count($data['negotiation']['negotiations']) . "\n";
} else {
    echo "NO NEGOTIATION DATA!\n";
}

echo "\n=== STATUS REPORT ===\n";
if (isset($data['status_report'])) {
    echo "Status: " . ($data['status_report']['currentStatus'] ?? 'N/A') . "\n";
    echo "Case Opened: " . ($data['status_report']['caseOpenedDate'] ?? 'N/A') . "\n";
} else {
    echo "NO STATUS DATA!\n";
}
