<?php
require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/db.php';

function findCaseIdByNumber(string $caseNumber) {
	$sql = "SELECT id FROM cases WHERE case_number = ?";
	$row = dbQueryOne($sql, [$caseNumber]);
	return $row ? intval($row['id']) : null;
}

function upsertDraft(int $caseId, array $data, string $draftName = 'Mock Data') {
	$existing = dbQueryOne("SELECT id FROM drafts WHERE case_id = ? AND draft_name = ?", [$caseId, $draftName]);
	$json = json_encode($data, JSON_UNESCAPED_SLASHES);
	if ($existing && isset($existing['id'])) {
		return dbExecute("UPDATE drafts SET data = ?, version = version + 1, is_final = 0 WHERE id = ?", [$json, $existing['id']]);
	}
	$createdBy = 1;
	return dbExecute("INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES (?, ?, 1, ?, 0, ?)", [$caseId, $draftName, $json, $createdBy]);
}

$caseNumber = $argv[1] ?? null;
if (!$caseNumber) {
	fwrite(STDERR, "Usage: php scripts/import_one_case.php CASE-YYYY-NNN\n");
	exit(2);
}

// Reuse the same payloadJson from import_mock_cases.php
$payloadFile = __DIR__ . '/import_mock_cases.php';
$content = file_get_contents($payloadFile);
if ($content === false) {
	fwrite(STDERR, "Failed to read import_mock_cases.php\n");
	exit(3);
}

// Extract JSON block
if (!preg_match("/<<<'JSON'(.*?)JSON;/s", $content, $m)) {
	fwrite(STDERR, "Could not find payload JSON in import_mock_cases.php\n");
	exit(4);
}
$payload = json_decode($m[1], true);
if (!$payload || !isset($payload['cases'])) {
	fwrite(STDERR, "Invalid payload JSON\n");
	exit(5);
}

$case = null;
foreach ($payload['cases'] as $c) {
	if (strcasecmp($c['case_number'], $caseNumber) === 0) { $case = $c; break; }
}
if (!$case) {
	fwrite(STDERR, "Case not found in payload: {$caseNumber}\n");
	exit(6);
}

// Build providers
$providers = array_map(function ($p) {
	$charges = floatval($p['charges'] ?? 0);
	$pip1 = floatval($p['pip_paid'] ?? 0);
	$pip2 = 0.0;
	$health1 = floatval($p['health_paid'] ?? 0);
	$health2 = 0.0;
	$discount = floatval($p['discount'] ?? 0);
	$office = floatval($p['office_paid'] ?? 0);
	$client = floatval($p['client_paid'] ?? 0);
	return [
		"provider_name" => $p["provider_name"] ?? "Provider",
		"charges" => $charges,
		"pip_1" => $pip1,
		"pip_2" => $pip2,
		"health_1" => $health1,
		"health_2" => $health2,
		"discount" => $discount,
		"office_paid" => $office,
		"client_paid" => $client,
		"treatment_dates" => $p["treatment_dates"] ?? "",
		"visit_count" => intval($p["visit_count"] ?? 0)
	];
}, $case['medical_bills'] ?? []);

// Insurance rows
$typeMap = ['3rd' => '3rd_party_1','UM'=>'um','UIM'=>'uim','PIP'=>'pip_1','Health'=>'health_1'];
$insRows = [];
foreach (($case['insurance'] ?? []) as $ins) {
	$uiType = $typeMap[$ins['insurance_type']] ?? '3rd_party_1';
	$insRows[] = [
		"insurance_type" => $uiType,
		"carrier_name" => $ins['insurance_company'] ?? '',
		"claim_number" => $ins['claim_number'] ?? '',
		"policy_limit" => floatval($ins['policy_limit'] ?? 0),
		"amount" => 0
	];
}

// Negotiations
$neg = $case['negotiation'] ?? [];
$findCarrier = function($types) use ($insRows) {
	foreach ($insRows as $row) {
		if (in_array($row['insurance_type'], (array)$types, true)) return $row['carrier_name'];
	}
	return '';
};
$negItems = [];
if (!empty($neg['third_party_top_offer'])) {
	$negItems[] = [
		"carrier_name" => $findCarrier(['3rd_party_1','3rd_party_2']) ?: '3rd Party Carrier',
		"offer_type" => "3rd_party",
		"offers" => [[ "date" => $case["info"]["billing_end_date"] ?? null, "type" => "Offer", "amount" => intval($neg['third_party_top_offer']), "from" => "insurance", "status" => "pending" ]]
	];
}
if (!empty($neg['um_uim_top_offer'])) {
	$negItems[] = [
		"carrier_name" => $findCarrier(['um','uim']) ?: 'UM/UIM Carrier',
		"offer_type" => "um_uim",
		"offers" => [[ "date" => $case["info"]["billing_end_date"] ?? null, "type" => "Offer", "amount" => intval($neg['um_uim_top_offer']), "from" => "insurance", "status" => "pending" ]]
	];
}

$draft = [
	"medical_bills" => [ "providers" => $providers ],
	"insurance" => $insRows,
	"expenses" => [ "number_of_clients" => 1, "number_of_pages" => 0, "costs" => [] ],
	"attorney_fees" => [ "fee_structure" => [ "contingency_percentage" => 33.33 ] ],
	"status_report" => [
		"currentStatus" => "in_progress",
		"caseOpenedDate" => $case["info"]["case_opened_date"] ?? null
	],
	"negotiation" => [ "negotiations" => $negItems ]
];

$caseId = findCaseIdByNumber($caseNumber);
if (!$caseId) {
	fwrite(STDERR, "Case not found in DB: {$caseNumber}\n");
	exit(7);
}

if (upsertDraft($caseId, $draft)) {
	fwrite(STDOUT, "[OK] Draft saved for {$caseNumber}\n");
	exit(0);
}

fwrite(STDERR, "[FAIL] Draft save failed for {$caseNumber}\n");
exit(1);


