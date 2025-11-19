<?php
/**
 * Audit all mock cases and ensure insurance, expenses, medical bills, and negotiation exist.
 * Fills missing sections from payload and enforces provider-count distribution.
 *
 * Usage:
 *   php scripts/audit_and_fix_cases.php
 */
require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/db.php';

function findCaseByNumber(string $caseNumber) {
	$sql = "SELECT id, case_number FROM cases WHERE case_number = ?";
	return dbQueryOne($sql, [$caseNumber]);
}
function getLatestDraftRaw(int $caseId) {
	return dbQueryOne("SELECT * FROM drafts WHERE case_id = ? ORDER BY updated_at DESC LIMIT 1", [$caseId]);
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

// Load payload JSON embedded in import_mock_cases.php
$importFile = __DIR__ . '/import_mock_cases.php';
$content = file_get_contents($importFile);
if ($content === false || !preg_match("/<<<'JSON'(.*?)JSON;/s", $content, $m)) {
	fwrite(STDERR, "Failed to load payload from import_mock_cases.php\n");
	exit(2);
}
$payload = json_decode($m[1], true);
if (!$payload || !isset($payload['cases'])) {
	fwrite(STDERR, "Invalid payload JSON\n");
	exit(3);
}

// Build provider count distribution across cases
$caseOrder = array_map(function($c){ return $c['case_number']; }, $payload['cases']);
$targets = [];
for ($i = 0; $i < count($caseOrder); $i++) {
	$cn = $caseOrder[$i];
	if ($i < 2) $targets[$cn] = 10;
	else if ($i < 4) $targets[$cn] = 9;
	else if ($i < 6) $targets[$cn] = 8;
	else if ($i < 8) $targets[$cn] = 7;
	else if ($i < 10) $targets[$cn] = 6;
	else if ($i < 12) $targets[$cn] = 5;
	else if ($i < 14) $targets[$cn] = 4;
	else $targets[$cn] = 3;
}

$totalFixed = 0;
foreach ($payload['cases'] as $srcCase) {
	$caseNumber = $srcCase['case_number'];
	$dbCase = findCaseByNumber($caseNumber);
	if (!$dbCase) {
		fwrite(STDOUT, "[SKIP] Case not found: {$caseNumber}\n");
		continue;
	}
	$draftRow = getLatestDraftRaw($dbCase['id']);
	$draftData = $draftRow ? json_decode($draftRow['data'], true) : [];

	// Normalize modules from payload
	// Insurance rows
	$typeMap = ['3rd'=>'3rd_party_1','UM'=>'um','UIM'=>'uim','PIP'=>'pip_1','Health'=>'health_1'];
	$payloadInsRows = [];
	foreach (($srcCase['insurance'] ?? []) as $ins) {
		$payloadInsRows[] = [
			"insurance_type" => $typeMap[$ins['insurance_type']] ?? '3rd_party_1',
			"carrier_name" => $ins['insurance_company'] ?? '',
			"claim_number" => $ins['claim_number'] ?? '',
			"policy_limit" => floatval($ins['policy_limit'] ?? 0),
			"amount" => 0
		];
	}
	// Medical providers from payload
	$providers = array_map(function ($p) {
		return [
			"provider_name" => $p["provider_name"] ?? "Provider",
			"charges" => floatval($p['charges'] ?? 0),
			"pip_1" => floatval($p['pip_paid'] ?? 0),
			"pip_2" => 0.0,
			"health_1" => floatval($p['health_paid'] ?? 0),
			"health_2" => 0.0,
			"discount" => floatval($p['discount'] ?? 0),
			"office_paid" => floatval($p['office_paid'] ?? 0),
			"client_paid" => floatval($p['client_paid'] ?? 0),
			"treatment_dates" => $p["treatment_dates"] ?? "",
			"visit_count" => intval($p["visit_count"] ?? 0)
		];
	}, $srcCase['medical_bills'] ?? []);
	// Enforce target provider count
	$targetCount = $targets[$caseNumber] ?? 3;
	if (count($providers) < $targetCount) {
		$providerNames = [
			"City Chiro Clinic","Northside PT","Advanced Imaging","Downtown ER Hospital",
			"Orthopedic Associates","Pain Relief Clinic","Acupuncture Center","Therapeutic Massage"
		];
		$nextIndex = count($providers) + 1;
		while (count($providers) < $targetCount) {
			$name = $providerNames[(count($providers)) % count($providerNames)] . " #{$nextIndex}";
			$charges = 1000 + mt_rand(0, 1500);
			$providers[] = [
				"provider_name" => $name,
				"charges" => $charges,
				"pip_1" => 0.0,
				"pip_2" => 0.0,
				"health_1" => round($charges * 0.45),
				"health_2" => 0.0,
				"discount" => round($charges * 0.1),
				"office_paid" => 0.0,
				"client_paid" => 0.0,
				"treatment_dates" => ($srcCase["info"]["treating_start_date"] ?? $srcCase["info"]["case_opened_date"] ?? '') . " to " . ($srcCase["info"]["treating_end_date"] ?? $srcCase["info"]["billing_start_date"] ?? ''),
				"visit_count" => mt_rand(1, 12)
			];
			$nextIndex++;
		}
	}
	// Expenses (scale with provider count)
	$costs = array_map(function ($e) {
		return [
			"expense_date" => $e["date"] ?? null,
			"payee" => $e["payee"] ?? '',
			"description" => $e["note"] ?? '',
			"billed_amount" => floatval($e["billed_amount"] ?? 0),
			"payment_type" => $e["payment_type"] ?? "Check",
			"paid_amount" => floatval($e["paid_amount"] ?? 0),
			"paid_date" => null
		];
	}, $srcCase['expenses'] ?? []);
	$desiredCosts = max(3, min(20, intval(ceil($targetCount * 0.8))));
	while (count($costs) < $desiredCosts) {
		$costs[] = [
			"expense_date" => $srcCase["info"]["billing_start_date"] ?? $srcCase["info"]["case_opened_date"] ?? null,
			"payee" => "Service Vendor " . (count($costs)+1),
			"description" => "Administrative cost",
			"billed_amount" => 20 + mt_rand(0, 60),
			"payment_type" => "Card",
			"paid_amount" => 20 + mt_rand(0, 60),
			"paid_date" => null
		];
	}
	// Negotiations
	$neg = $srcCase['negotiation'] ?? [];
	$findCarrier = function($types) use ($payloadInsRows) {
		foreach ($payloadInsRows as $row) {
			if (in_array($row['insurance_type'], (array)$types, true)) return $row['carrier_name'];
		}
		return '';
	};
	$negItems = [];
	if (!empty($neg['third_party_top_offer'])) {
		$negItems[] = [
			"carrier_name" => $findCarrier(['3rd_party_1','3rd_party_2']) ?: '3rd Party Carrier',
			"offer_type" => "3rd_party",
			"offers" => [[ "date" => $srcCase["info"]["billing_end_date"] ?? null, "type" => "Offer", "amount" => intval($neg['third_party_top_offer']), "from" => "insurance", "status" => "pending" ]]
		];
	}
	if (!empty($neg['um_uim_top_offer'])) {
		$negItems[] = [
			"carrier_name" => $findCarrier(['um','uim']) ?: 'UM/UIM Carrier',
			"offer_type" => "um_uim",
			"offers" => [[ "date" => $srcCase["info"]["billing_end_date"] ?? null, "type" => "Offer", "amount" => intval($neg['um_uim_top_offer']), "from" => "insurance", "status" => "pending" ]]
		];
	}

	// Build corrected draft using existing draft as base; fill missing sections
	$existing = is_array($draftData) ? $draftData : [];
	if (!isset($existing['insurance']) || !is_array($existing['insurance']) || count($existing['insurance']) === 0) {
		$existing['insurance'] = $payloadInsRows;
	}
	if (!isset($existing['medical_bills']['providers']) || !is_array($existing['medical_bills']['providers']) || count($existing['medical_bills']['providers']) === 0) {
		$existing['medical_bills'] = [ 'providers' => $providers ];
	}
	if (!isset($existing['expenses']) || !is_array($existing['expenses']) || !isset($existing['expenses']['costs'])) {
		$existing['expenses'] = [
			"number_of_clients" => 1,
			"number_of_pages" => 0,
			"costs" => $costs,
			"litigation" => [],
			"other_expenses" => []
		];
	}
	if (!isset($existing['negotiation']['negotiations']) || !is_array($existing['negotiation']['negotiations']) || count($existing['negotiation']['negotiations']) === 0) {
		$existing['negotiation'] = [ "negotiations" => $negItems ];
	}
	if (!isset($existing['attorney_fees'])) {
		$existing['attorney_fees'] = [ "fee_structure" => [ "contingency_percentage" => 33.33 ] ];
	}
	if (!isset($existing['status_report'])) {
		$existing['status_report'] = [
			"currentStatus" => "in_progress",
			"caseOpenedDate" => $srcCase["info"]["case_opened_date"] ?? null
		];
	}

	if (upsertDraft($dbCase['id'], $existing)) {
		fwrite(STDOUT, "[FIXED] {$caseNumber}\n");
		$totalFixed++;
	} else {
		fwrite(STDERR, "[FAIL]  {$caseNumber}\n");
	}
}

fwrite(STDOUT, "Audit complete. Fixed: {$totalFixed}\n");
exit(0);


