<?php
require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/db.php';

function allCases() {
	return dbQuery("SELECT id, case_number, status FROM cases ORDER BY id ASC");
}
function latestDraft($caseId) {
	$row = dbQueryOne("SELECT data FROM drafts WHERE case_id = ? ORDER BY updated_at DESC LIMIT 1", [$caseId]);
	if (!$row) return null;
	return json_decode($row['data'], true);
}
function updateStatus($caseId, $status) {
	return dbExecute("UPDATE cases SET status = ?, updated_at = NOW() WHERE id = ?", [$status, $caseId]);
}

function inferStatusFromDraft(?array $data) {
	if (!$data) return null;
	// 1) explicit status_report.currentStatus
	$sr = $data['status_report'] ?? null;
	if (is_array($sr)) {
		$curr = $sr['currentStatus'] ?? '';
		if (in_array($curr, ['open','in_progress','litigation','settled','closed','negotiating'])) {
			// normalize 'negotiating' to in_progress or keep as separate?
			if ($curr === 'negotiating') return 'in_progress';
			return $curr;
		}
	}
	// 2) infer from content
	$hasMed = !empty($data['medical_bills']['providers']);
	$hasExp = !empty($data['expenses']['costs']) || !empty($data['expenses']['litigation']) || !empty($data['expenses']['other_expenses']);
	$hasNeg = !empty($data['negotiation']['negotiations']);
	$hasSettlement = false;
	if (!empty($data['negotiation']['negotiations']) && is_array($data['negotiation']['negotiations'])) {
		foreach ($data['negotiation']['negotiations'] as $n) {
			if (!empty($n['offers'])) {
				foreach ($n['offers'] as $o) {
					if (!empty($o['status']) && strtolower($o['status']) === 'settled') {
						$hasSettlement = true;
						break 2;
					}
				}
			}
		}
	}
	if ($hasSettlement) return 'settled';
	if ($hasNeg || $hasMed || $hasExp) return 'in_progress';
	return 'open';
}

$rows = allCases();
$changed = 0;
$checked = 0;
foreach ($rows as $c) {
	$checked++;
	$current = $c['status'];
	$draft = latestDraft($c['id']);
	$inferred = inferStatusFromDraft($draft);
	if (!$current || $current === '' || !in_array($current, ['open','in_progress','litigation','settled','closed'])) {
		$target = $inferred ?: 'open';
		if ($target !== $current) {
			$ok = updateStatus($c['id'], $target);
			if ($ok) {
				$changed++;
				echo "[UPDATED] {$c['case_number']} status -> {$target}\n";
			}
		}
	}
}
echo "Done. Checked: {$checked}, Updated: {$changed}\n";


