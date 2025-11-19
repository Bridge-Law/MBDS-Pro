<?php
require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/db.php';

header('Content-Type: application/json');

function findCaseIdByNumber(string $caseNumber) {
	$sql = "SELECT id FROM cases WHERE case_number = ?";
	$row = dbQueryOne($sql, [$caseNumber]);
	return $row ? intval($row['id']) : null;
}

$caseNumber = $argv[1] ?? null;
if (!$caseNumber) {
	echo json_encode(["ok" => false, "error" => "Usage: php scripts/inspect_draft.php CASE-YYYY-NNN"], JSON_PRETTY_PRINT);
	exit(1);
}

$caseId = findCaseIdByNumber($caseNumber);
if (!$caseId) {
	echo json_encode(["ok" => false, "error" => "Case not found"], JSON_PRETTY_PRINT);
	exit(2);
}

$draft = dbQueryOne("SELECT * FROM drafts WHERE case_id = ? ORDER BY updated_at DESC LIMIT 1", [$caseId]);
if (!$draft) {
	echo json_encode(["ok" => true, "case_id" => $caseId, "has_draft" => false], JSON_PRETTY_PRINT);
	exit(0);
}

$data = json_decode($draft['data'], true);

echo json_encode([
	"ok" => true,
	"case_id" => $caseId,
	"has_draft" => true,
	"keys" => array_keys($data ?? []),
	"medical_bills_count" => isset($data['medical_bills']['providers']) && is_array($data['medical_bills']['providers']) ? count($data['medical_bills']['providers']) : 0,
	"negotiations_count" => isset($data['negotiation']['negotiations']) && is_array($data['negotiation']['negotiations']) ? count($data['negotiation']['negotiations']) : 0,
	"sample_medical" => $data['medical_bills']['providers'][0] ?? null,
	"sample_negotiation" => $data['negotiation']['negotiations'][0] ?? null
], JSON_PRETTY_PRINT);
exit(0);


