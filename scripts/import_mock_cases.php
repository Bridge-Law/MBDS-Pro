<?php
/**
 * Import mock case details into drafts for existing cases.
 * Usage (from project root):
 *   php scripts/import_mock_cases.php
 */

require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/db.php';

function findCaseIdByNumber(string $caseNumber) {
	$sql = "SELECT id FROM cases WHERE case_number = ?";
	$row = dbQueryOne($sql, [$caseNumber]);
	return $row ? intval($row['id']) : null;
}

function upsertDraft(int $caseId, array $data, string $draftName = 'Mock Data') {
	// Save as a new draft (do not overwrite finals). Keep latest only by name.
	$existing = dbQueryOne("SELECT id FROM drafts WHERE case_id = ? AND draft_name = ?", [$caseId, $draftName]);
	$json = json_encode($data, JSON_UNESCAPED_SLASHES);

	if ($existing && isset($existing['id'])) {
		$sql = "UPDATE drafts SET data = ?, version = version + 1, is_final = 0 WHERE id = ?";
		return dbExecute($sql, [$json, $existing['id']]);
	}

	// Default created_by to admin (id=1) if available
	$createdBy = 1;
	return dbExecute(
		"INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES (?, ?, 1, ?, 0, ?)",
		[$caseId, $draftName, $json, $createdBy]
	);
}

$payloadJson = <<<'JSON'
{
  "cases": [
    {
      "case_number": "CASE-2025-001",
      "client_name": "Robert Johnson",
      "incident_date": "2024-06-14",
      "case_type": "Personal Injury",
      "info": {
        "case_opened_date": "2024-06-20",
        "treating_start_date": "2024-06-24",
        "treating_end_date": "2024-09-30",
        "billing_start_date": "2024-07-05",
        "billing_end_date": "2024-10-10"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "State Farm", "policy_limit": 50000, "claim_number": "SF-824163" },
        { "insurance_type": "PIP", "insurance_company": "Progressive", "policy_limit": 10000, "claim_number": "PR-491207" },
        { "insurance_type": "Health", "insurance_company": "Liberty Mutual", "policy_limit": 250000, "claim_number": "LM-113508" }
      ],
      "expenses": [
        { "date": "2024-06-21", "payee": "City Records Office", "note": "Police report fee", "billed_amount": 25.0, "paid_amount": 25.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-07-03", "payee": "MedRec Services", "note": "Medical records fee", "billed_amount": 68.0, "paid_amount": 68.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2024-07-18", "payee": "USPS", "note": "Postage", "billed_amount": 14.2, "paid_amount": 14.2, "payment_type": "Cash", "staff": "JS" },
        { "date": "2024-08-07", "payee": "ABC Interpreting", "note": "Interpreter (clinic visit)", "billed_amount": 120.0, "paid_amount": 120.0, "payment_type": "Check", "staff": "AM" },
        { "date": "2024-09-12", "payee": "County Court", "note": "Filing fee", "billed_amount": 235.0, "paid_amount": 235.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-09-28", "payee": "Ortho Expert LLC", "note": "Expert review", "billed_amount": 450.0, "paid_amount": 450.0, "payment_type": "ACH", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "Downtown ER Hospital", "charges": 3800.0, "pip_paid": 2500.0, "health_paid": 600.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 200.0, "outstanding": 400.0, "treatment_dates": "2024-06-14 to 2024-06-15", "visit_count": 1 },
        { "provider_name": "City Chiro Clinic", "charges": 2100.0, "pip_paid": 1200.0, "health_paid": 400.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 300.0, "treatment_dates": "2024-06-24 to 2024-08-20", "visit_count": 12 },
        { "provider_name": "Advanced Imaging MRI Center", "charges": 1450.0, "pip_paid": 800.0, "health_paid": 250.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 150.0, "outstanding": 200.0, "treatment_dates": "2024-07-02 to 2024-07-02", "visit_count": 1 },
        { "provider_name": "Northside Physical Therapy", "charges": 1600.0, "pip_paid": 900.0, "health_paid": 300.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 300.0, "treatment_dates": "2024-07-06 to 2024-09-05", "visit_count": 10 }
      ],
      "negotiation": { "third_party_top_offer": 28500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 2500 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-001",
      "client_name": "Daniel",
      "incident_date": "2022-02-01",
      "case_type": "Personal Injury",
      "info": {
        "case_opened_date": "2022-02-10",
        "treating_start_date": "2022-02-12",
        "treating_end_date": "2022-05-25",
        "billing_start_date": "2022-02-20",
        "billing_end_date": "2022-06-05"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "GEICO", "policy_limit": 25000, "claim_number": "GE-392811" },
        { "insurance_type": "UM", "insurance_company": "Progressive", "policy_limit": 50000, "claim_number": "PR-203774" },
        { "insurance_type": "PIP", "insurance_company": "PEMCO", "policy_limit": 10000, "claim_number": "PE-772016" }
      ],
      "expenses": [
        { "date": "2022-02-11", "payee": "City Records", "note": "Police report fee", "billed_amount": 18.0, "paid_amount": 18.0, "payment_type": "Cash", "staff": "KL" },
        { "date": "2022-02-23", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 54.0, "paid_amount": 54.0, "payment_type": "Card", "staff": "KL" },
        { "date": "2022-03-10", "payee": "USPS", "note": "Postage", "billed_amount": 9.8, "paid_amount": 9.8, "payment_type": "Card", "staff": "KL" },
        { "date": "2022-04-12", "payee": "Court Clerk", "note": "Filing fee", "billed_amount": 210.0, "paid_amount": 210.0, "payment_type": "Check", "staff": "RB" }
      ],
      "medical_bills": [
        { "provider_name": "Metro ER", "charges": 2700.0, "pip_paid": 1500.0, "health_paid": 400.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 250.0, "outstanding": 500.0, "treatment_dates": "2022-02-01 to 2022-02-01", "visit_count": 1 },
        { "provider_name": "Spine Chiro", "charges": 1800.0, "pip_paid": 900.0, "health_paid": 300.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 150.0, "outstanding": 450.0, "treatment_dates": "2022-02-12 to 2022-04-15", "visit_count": 10 },
        { "provider_name": "Imaging Center MRI", "charges": 1200.0, "pip_paid": 700.0, "health_paid": 200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 200.0, "treatment_dates": "2022-02-25 to 2022-02-25", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 14500, "um_uim_top_offer": 5000, "diminished_value": 0, "other_settlement": 0 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-002",
      "client_name": "Mary Williams",
      "incident_date": "2024-08-19",
      "case_type": "Medical Malpractice",
      "info": {
        "case_opened_date": "2024-08-26",
        "treating_start_date": "2024-08-28",
        "treating_end_date": "2025-01-20",
        "billing_start_date": "2024-09-05",
        "billing_end_date": "2025-01-31"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Travelers", "policy_limit": 100000, "claim_number": "TR-661204" },
        { "insurance_type": "Health", "insurance_company": "American Family", "policy_limit": 300000, "claim_number": "AF-913377" }
      ],
      "expenses": [
        { "date": "2024-08-27", "payee": "Records Dept", "note": "Police report fee", "billed_amount": 24.0, "paid_amount": 24.0, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-09-06", "payee": "Med Data Services", "note": "Medical records fee", "billed_amount": 120.0, "paid_amount": 120.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2024-09-20", "payee": "FedEx", "note": "Postage", "billed_amount": 18.35, "paid_amount": 18.35, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-10-10", "payee": "Court Clerk", "note": "Filing fee", "billed_amount": 310.0, "paid_amount": 310.0, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-11-12", "payee": "Med Mal Expert Group", "note": "Expert review", "billed_amount": 1200.0, "paid_amount": 1200.0, "payment_type": "Check", "staff": "RB" }
      ],
      "medical_bills": [
        { "provider_name": "Regional Hospital", "charges": 9200.0, "pip_paid": 0.0, "health_paid": 5800.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 1000.0, "outstanding": 2400.0, "treatment_dates": "2024-08-19 to 2024-08-22", "visit_count": 3 },
        { "provider_name": "Orthopedic Associates", "charges": 4300.0, "pip_paid": 0.0, "health_paid": 2400.0, "office_paid": 0.0, "client_paid": 200.0, "discount": 600.0, "outstanding": 1100.0, "treatment_dates": "2024-09-05 to 2024-12-20", "visit_count": 6 },
        { "provider_name": "Premier PT", "charges": 2400.0, "pip_paid": 0.0, "health_paid": 1200.0, "office_paid": 150.0, "client_paid": 0.0, "discount": 300.0, "outstanding": 750.0, "treatment_dates": "2024-09-12 to 2025-01-10", "visit_count": 14 }
      ],
      "negotiation": { "third_party_top_offer": 78500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 5000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-003",
      "client_name": "James Brown",
      "incident_date": "2024-09-09",
      "case_type": "Slip and Fall",
      "info": {
        "case_opened_date": "2024-09-16",
        "treating_start_date": "2024-09-18",
        "treating_end_date": "2024-12-05",
        "billing_start_date": "2024-09-25",
        "billing_end_date": "2024-12-20"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Nationwide", "policy_limit": 50000, "claim_number": "NW-552410" },
        { "insurance_type": "Health", "insurance_company": "Travelers", "policy_limit": 200000, "claim_number": "TR-110923" }
      ],
      "expenses": [
        { "date": "2024-09-17", "payee": "Records Office", "note": "Police report fee", "billed_amount": 20.0, "paid_amount": 20.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-09-26", "payee": "MedRec Services", "note": "Medical records fee", "billed_amount": 72.0, "paid_amount": 72.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2024-10-08", "payee": "USPS", "note": "Postage", "billed_amount": 12.6, "paid_amount": 12.6, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-10-30", "payee": "Court Clerk", "note": "Filing fee", "billed_amount": 245.0, "paid_amount": 245.0, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-11-18", "payee": "Ortho Consult LLC", "note": "Expert review", "billed_amount": 600.0, "paid_amount": 600.0, "payment_type": "Check", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "Community ER", "charges": 3200.0, "pip_paid": 0.0, "health_paid": 1800.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 400.0, "outstanding": 900.0, "treatment_dates": "2024-09-09 to 2024-09-09", "visit_count": 1 },
        { "provider_name": "Main Street PT", "charges": 1900.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 800.0, "treatment_dates": "2024-09-22 to 2024-11-25", "visit_count": 11 },
        { "provider_name": "Diagnostic Imaging Center", "charges": 950.0, "pip_paid": 0.0, "health_paid": 500.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 100.0, "outstanding": 300.0, "treatment_dates": "2024-10-01 to 2024-10-01", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 22500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 1500 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-004",
      "client_name": "Patricia Davis",
      "incident_date": "2024-10-04",
      "case_type": "Personal Injury",
      "info": {
        "case_opened_date": "2024-10-10",
        "treating_start_date": "2024-10-12",
        "treating_end_date": "2025-01-15",
        "billing_start_date": "2024-10-20",
        "billing_end_date": "2025-01-30"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Allstate", "policy_limit": 25000, "claim_number": "AL-331509" },
        { "insurance_type": "PIP", "insurance_company": "GEICO", "policy_limit": 10000, "claim_number": "GE-904722" },
        { "insurance_type": "Health", "insurance_company": "Nationwide", "policy_limit": 200000, "claim_number": "NW-775201" }
      ],
      "expenses": [
        { "date": "2024-10-11", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 25.0, "paid_amount": 25.0, "payment_type": "Card", "staff": "KL" },
        { "date": "2024-10-22", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 82.0, "paid_amount": 82.0, "payment_type": "ACH", "staff": "KL" },
        { "date": "2024-11-05", "payee": "USPS", "note": "Postage", "billed_amount": 11.4, "paid_amount": 11.4, "payment_type": "Card", "staff": "KL" },
        { "date": "2024-11-28", "payee": "County Court", "note": "Filing fee", "billed_amount": 260.0, "paid_amount": 260.0, "payment_type": "Card", "staff": "RB" }
      ],
      "medical_bills": [
        { "provider_name": "City ER", "charges": 3000.0, "pip_paid": 1500.0, "health_paid": 700.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 250.0, "outstanding": 500.0, "treatment_dates": "2024-10-04 to 2024-10-04", "visit_count": 1 },
        { "provider_name": "Downtown Chiro", "charges": 1700.0, "pip_paid": 700.0, "health_paid": 300.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 500.0, "treatment_dates": "2024-10-12 to 2024-12-02", "visit_count": 9 },
        { "provider_name": "Imaging MRI Center", "charges": 1100.0, "pip_paid": 600.0, "health_paid": 200.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 100.0, "outstanding": 150.0, "treatment_dates": "2024-10-18 to 2024-10-18", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 19500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 1000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-005",
      "client_name": "Michael Miller",
      "incident_date": "2024-10-31",
      "case_type": "Workers Compensation",
      "info": {
        "case_opened_date": "2024-11-05",
        "treating_start_date": "2024-11-07",
        "treating_end_date": "2025-02-28",
        "billing_start_date": "2024-11-15",
        "billing_end_date": "2025-03-10"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Farmers", "policy_limit": 50000, "claim_number": "FA-448210" },
        { "insurance_type": "Health", "insurance_company": "Liberty Mutual", "policy_limit": 150000, "claim_number": "LM-502177" }
      ],
      "expenses": [
        { "date": "2024-11-06", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 22.0, "paid_amount": 22.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-11-19", "payee": "MedRec Services", "note": "Medical records fee", "billed_amount": 74.0, "paid_amount": 74.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2024-12-02", "payee": "USPS", "note": "Postage", "billed_amount": 10.9, "paid_amount": 10.9, "payment_type": "Card", "staff": "AM" },
        { "date": "2025-01-08", "payee": "Interpreter Inc.", "note": "Interpreter", "billed_amount": 140.0, "paid_amount": 140.0, "payment_type": "Check", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 3500.0, "pip_paid": 0.0, "health_paid": 2200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 400.0, "outstanding": 900.0, "treatment_dates": "2024-10-31 to 2024-10-31", "visit_count": 1 },
        { "provider_name": "Work Injury Clinic PT", "charges": 2600.0, "pip_paid": 0.0, "health_paid": 1200.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 300.0, "outstanding": 1000.0, "treatment_dates": "2024-11-12 to 2025-02-20", "visit_count": 15 },
        { "provider_name": "Ortho Specialists", "charges": 2100.0, "pip_paid": 0.0, "health_paid": 1200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 300.0, "outstanding": 600.0, "treatment_dates": "2024-12-05 to 2025-01-30", "visit_count": 4 }
      ],
      "negotiation": { "third_party_top_offer": 27500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 2000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-006",
      "client_name": "Sarah Martinez",
      "incident_date": "2023-03-14",
      "case_type": "Medical Malpractice",
      "info": {
        "case_opened_date": "2023-03-20",
        "treating_start_date": "2023-03-22",
        "treating_end_date": "2023-08-10",
        "billing_start_date": "2023-04-01",
        "billing_end_date": "2023-08-25"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Travelers", "policy_limit": 100000, "claim_number": "TR-550421" },
        { "insurance_type": "Health", "insurance_company": "State Farm", "policy_limit": 300000, "claim_number": "SF-904318" }
      ],
      "expenses": [
        { "date": "2023-03-21", "payee": "Records Office", "note": "Police report fee", "billed_amount": 20.0, "paid_amount": 20.0, "payment_type": "Card", "staff": "KL" },
        { "date": "2023-04-05", "payee": "Med Expert LLC", "note": "Expert review", "billed_amount": 900.0, "paid_amount": 900.0, "payment_type": "Check", "staff": "RB" },
        { "date": "2023-04-18", "payee": "FedEx", "note": "Postage", "billed_amount": 16.7, "paid_amount": 16.7, "payment_type": "Card", "staff": "KL" }
      ],
      "medical_bills": [
        { "provider_name": "Regional Hospital", "charges": 7800.0, "pip_paid": 0.0, "health_paid": 5200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 800.0, "outstanding": 1800.0, "treatment_dates": "2023-03-14 to 2023-03-16", "visit_count": 2 },
        { "provider_name": "Specialty Ortho", "charges": 3500.0, "pip_paid": 0.0, "health_paid": 1900.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 500.0, "outstanding": 1000.0, "treatment_dates": "2023-04-10 to 2023-07-28", "visit_count": 5 },
        { "provider_name": "Physical Therapy Center", "charges": 2400.0, "pip_paid": 0.0, "health_paid": 1100.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 250.0, "outstanding": 1000.0, "treatment_dates": "2023-04-15 to 2023-08-01", "visit_count": 14 }
      ],
      "negotiation": { "third_party_top_offer": 69500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 3000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-007",
      "client_name": "Michael Chen",
      "incident_date": "2023-07-21",
      "case_type": "Slip and Fall",
      "info": {
        "case_opened_date": "2023-07-25",
        "treating_start_date": "2023-07-27",
        "treating_end_date": "2023-10-30",
        "billing_start_date": "2023-08-03",
        "billing_end_date": "2023-11-10"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Liberty Mutual", "policy_limit": 50000, "claim_number": "LM-772034" },
        { "insurance_type": "Health", "insurance_company": "GEICO", "policy_limit": 150000, "claim_number": "GE-882190" }
      ],
      "expenses": [
        { "date": "2023-07-26", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 23.0, "paid_amount": 23.0, "payment_type": "Cash", "staff": "AM" },
        { "date": "2023-08-04", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 64.0, "paid_amount": 64.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2023-08-18", "payee": "USPS", "note": "Postage", "billed_amount": 10.3, "paid_amount": 10.3, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "General ER", "charges": 2900.0, "pip_paid": 0.0, "health_paid": 1600.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 300.0, "outstanding": 950.0, "treatment_dates": "2023-07-21 to 2023-07-21", "visit_count": 1 },
        { "provider_name": "Downtown PT", "charges": 1750.0, "pip_paid": 0.0, "health_paid": 850.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 150.0, "outstanding": 750.0, "treatment_dates": "2023-07-29 to 2023-10-10", "visit_count": 10 },
        { "provider_name": "Imaging Center", "charges": 980.0, "pip_paid": 0.0, "health_paid": 450.0, "office_paid": 0.0, "client_paid": 30.0, "discount": 100.0, "outstanding": 400.0, "treatment_dates": "2023-08-05 to 2023-08-05", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 21000, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 1000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-008",
      "client_name": "Emily Rodriguez",
      "incident_date": "2024-01-09",
      "case_type": "Personal Injury",
      "info": {
        "case_opened_date": "2024-01-15",
        "treating_start_date": "2024-01-17",
        "treating_end_date": "2024-04-20",
        "billing_start_date": "2024-01-25",
        "billing_end_date": "2024-05-01"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "PEMCO", "policy_limit": 25000, "claim_number": "PE-662019" },
        { "insurance_type": "UM", "insurance_company": "Allstate", "policy_limit": 50000, "claim_number": "AL-119034" },
        { "insurance_type": "PIP", "insurance_company": "Allstate", "policy_limit": 10000, "claim_number": "AL-119035" }
      ],
      "expenses": [
        { "date": "2024-01-16", "payee": "City Records", "note": "Police report fee", "billed_amount": 21.0, "paid_amount": 21.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-01-27", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 62.0, "paid_amount": 62.0, "payment_type": "ACH", "staff": "JS" },
        { "date": "2024-02-10", "payee": "USPS", "note": "Postage", "billed_amount": 9.6, "paid_amount": 9.6, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "Urgent Care", "charges": 1200.0, "pip_paid": 600.0, "health_paid": 200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 300.0, "treatment_dates": "2024-01-09 to 2024-01-09", "visit_count": 1 },
        { "provider_name": "City Chiro", "charges": 1500.0, "pip_paid": 700.0, "health_paid": 300.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 150.0, "outstanding": 300.0, "treatment_dates": "2024-01-17 to 2024-03-15", "visit_count": 10 },
        { "provider_name": "Imaging MRI", "charges": 900.0, "pip_paid": 500.0, "health_paid": 150.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 150.0, "treatment_dates": "2024-01-28 to 2024-01-28", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 16500, "um_uim_top_offer": 4000, "diminished_value": 0, "other_settlement": 0 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-009",
      "client_name": "David Thompson",
      "incident_date": "2024-02-27",
      "case_type": "Workers Compensation",
      "info": {
        "case_opened_date": "2024-03-01",
        "treating_start_date": "2024-03-03",
        "treating_end_date": "2024-06-10",
        "billing_start_date": "2024-03-10",
        "billing_end_date": "2024-06-20"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Farmers", "policy_limit": 50000, "claim_number": "FA-661932" },
        { "insurance_type": "Health", "insurance_company": "American Family", "policy_limit": 150000, "claim_number": "AF-772210" }
      ],
      "expenses": [
        { "date": "2024-03-02", "payee": "Records Office", "note": "Police report fee", "billed_amount": 22.0, "paid_amount": 22.0, "payment_type": "Card", "staff": "KL" },
        { "date": "2024-03-12", "payee": "MedRec Services", "note": "Medical records fee", "billed_amount": 70.0, "paid_amount": 70.0, "payment_type": "ACH", "staff": "KL" },
        { "date": "2024-04-04", "payee": "USPS", "note": "Postage", "billed_amount": 11.0, "paid_amount": 11.0, "payment_type": "Card", "staff": "KL" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 2600.0, "pip_paid": 0.0, "health_paid": 1500.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 300.0, "outstanding": 750.0, "treatment_dates": "2024-02-27 to 2024-02-27", "visit_count": 1 },
        { "provider_name": "Work PT Center", "charges": 2200.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 1100.0, "treatment_dates": "2024-03-05 to 2024-06-05", "visit_count": 12 },
        { "provider_name": "Ortho Clinic", "charges": 1800.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 200.0, "outstanding": 650.0, "treatment_dates": "2024-04-02 to 2024-05-28", "visit_count": 3 }
      ],
      "negotiation": { "third_party_top_offer": 23500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 1500 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-010",
      "client_name": "Jennifer Lee",
      "incident_date": "2024-04-04",
      "case_type": "Product Liability",
      "info": {
        "case_opened_date": "2024-04-09",
        "treating_start_date": "2024-04-11",
        "treating_end_date": "2024-08-25",
        "billing_start_date": "2024-04-18",
        "billing_end_date": "2024-09-05"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Nationwide", "policy_limit": 100000, "claim_number": "NW-220681" },
        { "insurance_type": "UM", "insurance_company": "Progressive", "policy_limit": 50000, "claim_number": "PR-771023" },
        { "insurance_type": "Health", "insurance_company": "Travelers", "policy_limit": 200000, "claim_number": "TR-661900" }
      ],
      "expenses": [
        { "date": "2024-04-10", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 25.0, "paid_amount": 25.0, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-04-22", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 88.0, "paid_amount": 88.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2024-05-03", "payee": "Courier", "note": "Postage", "billed_amount": 14.8, "paid_amount": 14.8, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-06-12", "payee": "Biomech Expert LLC", "note": "Expert review", "billed_amount": 1300.0, "paid_amount": 1300.0, "payment_type": "Check", "staff": "RB" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 4100.0, "pip_paid": 0.0, "health_paid": 2400.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 400.0, "outstanding": 1200.0, "treatment_dates": "2024-04-04 to 2024-04-04", "visit_count": 1 },
        { "provider_name": "Ortho Group", "charges": 3200.0, "pip_paid": 0.0, "health_paid": 1700.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 300.0, "outstanding": 1200.0, "treatment_dates": "2024-04-20 to 2024-08-10", "visit_count": 6 },
        { "provider_name": "PT Center", "charges": 2300.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 200.0, "outstanding": 1100.0, "treatment_dates": "2024-04-25 to 2024-08-15", "visit_count": 14 }
      ],
      "negotiation": { "third_party_top_offer": 52000, "um_uim_top_offer": 6000, "diminished_value": 3000, "other_settlement": 0 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-011",
      "client_name": "William Garcia",
      "incident_date": "2024-05-11",
      "case_type": "Auto Accident",
      "info": {
        "case_opened_date": "2024-05-20",
        "treating_start_date": "2024-05-22",
        "treating_end_date": "2024-08-30",
        "billing_start_date": "2024-05-28",
        "billing_end_date": "2024-09-10"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "GEICO", "policy_limit": 50000, "claim_number": "GE-520113" },
        { "insurance_type": "UIM", "insurance_company": "Progressive", "policy_limit": 50000, "claim_number": "PR-442908" },
        { "insurance_type": "PIP", "insurance_company": "Progressive", "policy_limit": 10000, "claim_number": "PR-442909" }
      ],
      "expenses": [
        { "date": "2024-05-21", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 23.0, "paid_amount": 23.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-06-01", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 72.0, "paid_amount": 72.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2024-06-18", "payee": "USPS", "note": "Postage", "billed_amount": 10.2, "paid_amount": 10.2, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "County ER", "charges": 3300.0, "pip_paid": 1600.0, "health_paid": 700.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 250.0, "outstanding": 700.0, "treatment_dates": "2024-05-11 to 2024-05-11", "visit_count": 1 },
        { "provider_name": "Chiro Health", "charges": 1800.0, "pip_paid": 800.0, "health_paid": 300.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 500.0, "treatment_dates": "2024-05-22 to 2024-07-25", "visit_count": 11 },
        { "provider_name": "MRI Diagnostics", "charges": 950.0, "pip_paid": 500.0, "health_paid": 150.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 200.0, "treatment_dates": "2024-06-03 to 2024-06-03", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 25500, "um_uim_top_offer": 8000, "diminished_value": 1500, "other_settlement": 0 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-012",
      "client_name": "Linda Anderson",
      "incident_date": "2024-06-17",
      "case_type": "Premises Liability",
      "info": {
        "case_opened_date": "2024-06-24",
        "treating_start_date": "2024-06-26",
        "treating_end_date": "2024-09-05",
        "billing_start_date": "2024-07-01",
        "billing_end_date": "2024-09-20"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "State Farm", "policy_limit": 50000, "claim_number": "SF-772219" },
        { "insurance_type": "Health", "insurance_company": "Nationwide", "policy_limit": 150000, "claim_number": "NW-552130" }
      ],
      "expenses": [
        { "date": "2024-06-25", "payee": "Records Office", "note": "Police report fee", "billed_amount": 24.0, "paid_amount": 24.0, "payment_type": "Card", "staff": "KL" },
        { "date": "2024-07-03", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 66.0, "paid_amount": 66.0, "payment_type": "ACH", "staff": "KL" },
        { "date": "2024-07-15", "payee": "USPS", "note": "Postage", "billed_amount": 11.1, "paid_amount": 11.1, "payment_type": "Card", "staff": "KL" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 2800.0, "pip_paid": 0.0, "health_paid": 1600.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 300.0, "outstanding": 850.0, "treatment_dates": "2024-06-17 to 2024-06-17", "visit_count": 1 },
        { "provider_name": "PT & Rehab", "charges": 2100.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 1000.0, "treatment_dates": "2024-06-28 to 2024-09-01", "visit_count": 12 },
        { "provider_name": "Imaging Center", "charges": 800.0, "pip_paid": 0.0, "health_paid": 400.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 50.0, "outstanding": 300.0, "treatment_dates": "2024-07-08 to 2024-07-08", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 20500, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 1000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-013",
      "client_name": "Richard Taylor",
      "incident_date": "2024-07-24",
      "case_type": "Medical Malpractice",
      "info": {
        "case_opened_date": "2024-07-30",
        "treating_start_date": "2024-08-01",
        "treating_end_date": "2024-12-22",
        "billing_start_date": "2024-08-08",
        "billing_end_date": "2025-01-05"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Travelers", "policy_limit": 100000, "claim_number": "TR-772008" },
        { "insurance_type": "Health", "insurance_company": "Liberty Mutual", "policy_limit": 250000, "claim_number": "LM-991204" }
      ],
      "expenses": [
        { "date": "2024-07-31", "payee": "Records Office", "note": "Police report fee", "billed_amount": 24.0, "paid_amount": 24.0, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-08-12", "payee": "Med Expert Group", "note": "Expert review", "billed_amount": 1150.0, "paid_amount": 1150.0, "payment_type": "Check", "staff": "RB" },
        { "date": "2024-08-22", "payee": "USPS", "note": "Postage", "billed_amount": 13.4, "paid_amount": 13.4, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "Regional Hospital", "charges": 8600.0, "pip_paid": 0.0, "health_paid": 5600.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 900.0, "outstanding": 2100.0, "treatment_dates": "2024-07-24 to 2024-07-26", "visit_count": 2 },
        { "provider_name": "Ortho Dept", "charges": 3900.0, "pip_paid": 0.0, "health_paid": 1900.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 500.0, "outstanding": 1400.0, "treatment_dates": "2024-08-10 to 2024-12-15", "visit_count": 6 },
        { "provider_name": "PT Clinic", "charges": 2600.0, "pip_paid": 0.0, "health_paid": 1200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 300.0, "outstanding": 1100.0, "treatment_dates": "2024-08-15 to 2024-12-10", "visit_count": 14 }
      ],
      "negotiation": { "third_party_top_offer": 82000, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 4000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-014",
      "client_name": "Barbara Thomas",
      "incident_date": "2024-08-29",
      "case_type": "Personal Injury",
      "info": {
        "case_opened_date": "2024-09-02",
        "treating_start_date": "2024-09-04",
        "treating_end_date": "2024-11-28",
        "billing_start_date": "2024-09-10",
        "billing_end_date": "2024-12-05"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Allstate", "policy_limit": 25000, "claim_number": "AL-772901" },
        { "insurance_type": "PIP", "insurance_company": "Allstate", "policy_limit": 10000, "claim_number": "AL-772902" },
        { "insurance_type": "Health", "insurance_company": "Farmers", "policy_limit": 150000, "claim_number": "FA-118203" }
      ],
      "expenses": [
        { "date": "2024-09-03", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 21.0, "paid_amount": 21.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-09-16", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 68.0, "paid_amount": 68.0, "payment_type": "ACH", "staff": "JS" },
        { "date": "2024-10-01", "payee": "USPS", "note": "Postage", "billed_amount": 9.9, "paid_amount": 9.9, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 3000.0, "pip_paid": 1400.0, "health_paid": 600.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 250.0, "outstanding": 700.0, "treatment_dates": "2024-08-29 to 2024-08-29", "visit_count": 1 },
        { "provider_name": "Chiro Center", "charges": 1600.0, "pip_paid": 700.0, "health_paid": 300.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 150.0, "outstanding": 450.0, "treatment_dates": "2024-09-04 to 2024-10-25", "visit_count": 9 },
        { "provider_name": "Imaging MRI", "charges": 950.0, "pip_paid": 500.0, "health_paid": 150.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 200.0, "treatment_dates": "2024-09-11 to 2024-09-11", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 18500, "um_uim_top_offer": 3000, "diminished_value": 0, "other_settlement": 1000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-015",
      "client_name": "Joseph Moore",
      "incident_date": "2024-09-13",
      "case_type": "Workers Compensation",
      "info": {
        "case_opened_date": "2024-09-18",
        "treating_start_date": "2024-09-20",
        "treating_end_date": "2024-12-22",
        "billing_start_date": "2024-09-27",
        "billing_end_date": "2025-01-05"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Liberty Mutual", "policy_limit": 50000, "claim_number": "LM-441902" },
        { "insurance_type": "Health", "insurance_company": "Nationwide", "policy_limit": 150000, "claim_number": "NW-992013" }
      ],
      "expenses": [
        { "date": "2024-09-19", "payee": "Records Office", "note": "Police report fee", "billed_amount": 22.0, "paid_amount": 22.0, "payment_type": "Card", "staff": "KL" },
        { "date": "2024-09-30", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 72.0, "paid_amount": 72.0, "payment_type": "ACH", "staff": "KL" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 3100.0, "pip_paid": 0.0, "health_paid": 1700.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 300.0, "outstanding": 1050.0, "treatment_dates": "2024-09-13 to 2024-09-13", "visit_count": 1 },
        { "provider_name": "Work PT", "charges": 2400.0, "pip_paid": 0.0, "health_paid": 1000.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 1200.0, "treatment_dates": "2024-09-23 to 2024-12-15", "visit_count": 13 },
        { "provider_name": "Ortho Clinic", "charges": 1900.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 200.0, "outstanding": 750.0, "treatment_dates": "2024-10-05 to 2024-12-02", "visit_count": 3 }
      ],
      "negotiation": { "third_party_top_offer": 24000, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 1500 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-016",
      "client_name": "Susan Jackson",
      "incident_date": "2024-10-19",
      "case_type": "Slip and Fall",
      "info": {
        "case_opened_date": "2024-10-24",
        "treating_start_date": "2024-10-26",
        "treating_end_date": "2025-01-20",
        "billing_start_date": "2024-11-01",
        "billing_end_date": "2025-01-31"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "American Family", "policy_limit": 25000, "claim_number": "AF-772611" },
        { "insurance_type": "Health", "insurance_company": "Travelers", "policy_limit": 200000, "claim_number": "TR-118320" }
      ],
      "expenses": [
        { "date": "2024-10-25", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 24.0, "paid_amount": 24.0, "payment_type": "Card", "staff": "AM" },
        { "date": "2024-11-04", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 70.0, "paid_amount": 70.0, "payment_type": "ACH", "staff": "AM" },
        { "date": "2024-11-18", "payee": "USPS", "note": "Postage", "billed_amount": 11.8, "paid_amount": 11.8, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 2950.0, "pip_paid": 0.0, "health_paid": 1600.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 250.0, "outstanding": 1050.0, "treatment_dates": "2024-10-19 to 2024-10-19", "visit_count": 1 },
        { "provider_name": "PT Clinic", "charges": 2000.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 900.0, "treatment_dates": "2024-10-28 to 2025-01-12", "visit_count": 12 },
        { "provider_name": "Imaging Center", "charges": 820.0, "pip_paid": 0.0, "health_paid": 400.0, "office_paid": 0.0, "client_paid": 20.0, "discount": 70.0, "outstanding": 330.0, "treatment_dates": "2024-11-05 to 2024-11-05", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 19000, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 1000 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-017",
      "client_name": "Christopher White",
      "incident_date": "2024-11-04",
      "case_type": "Auto Accident",
      "info": {
        "case_opened_date": "2024-11-08",
        "treating_start_date": "2024-11-10",
        "treating_end_date": "2025-02-15",
        "billing_start_date": "2024-11-18",
        "billing_end_date": "2025-02-28"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Progressive", "policy_limit": 50000, "claim_number": "PR-661204" },
        { "insurance_type": "UIM", "insurance_company": "Progressive", "policy_limit": 50000, "claim_number": "PR-661205" },
        { "insurance_type": "PIP", "insurance_company": "Progressive", "policy_limit": 10000, "claim_number": "PR-661206" }
      ],
      "expenses": [
        { "date": "2024-11-09", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 25.0, "paid_amount": 25.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-11-21", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 84.0, "paid_amount": 84.0, "payment_type": "ACH", "staff": "JS" },
        { "date": "2024-12-03", "payee": "USPS", "note": "Postage", "billed_amount": 12.3, "paid_amount": 12.3, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "County ER", "charges": 3450.0, "pip_paid": 1600.0, "health_paid": 700.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 300.0, "outstanding": 800.0, "treatment_dates": "2024-11-04 to 2024-11-04", "visit_count": 1 },
        { "provider_name": "Chiro and PT", "charges": 2200.0, "pip_paid": 900.0, "health_paid": 400.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 200.0, "outstanding": 700.0, "treatment_dates": "2024-11-12 to 2025-01-25", "visit_count": 12 },
        { "provider_name": "MRI Diagnostics", "charges": 980.0, "pip_paid": 500.0, "health_paid": 150.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 230.0, "treatment_dates": "2024-11-20 to 2024-11-20", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 26000, "um_uim_top_offer": 7000, "diminished_value": 2000, "other_settlement": 0 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-018",
      "client_name": "Nancy Harris",
      "incident_date": "2023-12-07",
      "case_type": "Product Liability",
      "info": {
        "case_opened_date": "2023-12-12",
        "treating_start_date": "2023-12-14",
        "treating_end_date": "2024-04-05",
        "billing_start_date": "2023-12-21",
        "billing_end_date": "2024-04-18"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Travelers", "policy_limit": 100000, "claim_number": "TR-441802" },
        { "insurance_type": "UM", "insurance_company": "GEICO", "policy_limit": 50000, "claim_number": "GE-772118" },
        { "insurance_type": "Health", "insurance_company": "State Farm", "policy_limit": 200000, "claim_number": "SF-118720" }
      ],
      "expenses": [
        { "date": "2023-12-13", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 22.0, "paid_amount": 22.0, "payment_type": "Card", "staff": "KL" },
        { "date": "2023-12-27", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 90.0, "paid_amount": 90.0, "payment_type": "ACH", "staff": "KL" },
        { "date": "2024-01-09", "payee": "Courier", "note": "Postage", "billed_amount": 15.4, "paid_amount": 15.4, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "ER Hospital", "charges": 4300.0, "pip_paid": 0.0, "health_paid": 2400.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 400.0, "outstanding": 1400.0, "treatment_dates": "2023-12-07 to 2023-12-07", "visit_count": 1 },
        { "provider_name": "Ortho Group", "charges": 3400.0, "pip_paid": 0.0, "health_paid": 1600.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 300.0, "outstanding": 1400.0, "treatment_dates": "2023-12-20 to 2024-04-01", "visit_count": 5 },
        { "provider_name": "PT Center", "charges": 2100.0, "pip_paid": 0.0, "health_paid": 900.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 200.0, "outstanding": 950.0, "treatment_dates": "2024-01-05 to 2024-03-28", "visit_count": 12 }
      ],
      "negotiation": { "third_party_top_offer": 56000, "um_uim_top_offer": 8000, "diminished_value": 4000, "other_settlement": 0 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-019",
      "client_name": "Daniel Martin",
      "incident_date": "2024-01-21",
      "case_type": "Personal Injury",
      "info": {
        "case_opened_date": "2024-01-26",
        "treating_start_date": "2024-01-28",
        "treating_end_date": "2024-04-30",
        "billing_start_date": "2024-02-05",
        "billing_end_date": "2024-05-10"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "GEICO", "policy_limit": 25000, "claim_number": "GE-119022" },
        { "insurance_type": "PIP", "insurance_company": "GEICO", "policy_limit": 10000, "claim_number": "GE-119023" },
        { "insurance_type": "UM", "insurance_company": "Nationwide", "policy_limit": 50000, "claim_number": "NW-662201" }
      ],
      "expenses": [
        { "date": "2024-01-27", "payee": "Police Dept", "note": "Police report fee", "billed_amount": 20.0, "paid_amount": 20.0, "payment_type": "Card", "staff": "JS" },
        { "date": "2024-02-09", "payee": "MedRec Co.", "note": "Medical records fee", "billed_amount": 64.0, "paid_amount": 64.0, "payment_type": "ACH", "staff": "JS" },
        { "date": "2024-02-20", "payee": "USPS", "note": "Postage", "billed_amount": 9.8, "paid_amount": 9.8, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "Urgent Care", "charges": 1100.0, "pip_paid": 600.0, "health_paid": 200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 200.0, "treatment_dates": "2024-01-21 to 2024-01-21", "visit_count": 1 },
        { "provider_name": "Chiro Clinic", "charges": 1500.0, "pip_paid": 700.0, "health_paid": 300.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 150.0, "outstanding": 300.0, "treatment_dates": "2024-01-28 to 2024-03-25", "visit_count": 10 },
        { "provider_name": "MRI Center", "charges": 900.0, "pip_paid": 500.0, "health_paid": 150.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 100.0, "outstanding": 150.0, "treatment_dates": "2024-02-06 to 2024-02-06", "visit_count": 1 }
      ],
      "negotiation": { "third_party_top_offer": 16500, "um_uim_top_offer": 3500, "diminished_value": 0, "other_settlement": 0 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    },
    {
      "case_number": "CASE-2025-020",
      "client_name": "Karen Clark",
      "incident_date": "2024-03-16",
      "case_type": "Medical Malpractice",
      "info": {
        "case_opened_date": "2024-03-20",
        "treating_start_date": "2024-03-22",
        "treating_end_date": "2024-08-30",
        "billing_start_date": "2024-03-29",
        "billing_end_date": "2024-09-10"
      },
      "insurance": [
        { "insurance_type": "3rd", "insurance_company": "Travelers", "policy_limit": 100000, "claim_number": "TR-552901" },
        { "insurance_type": "Health", "insurance_company": "American Family", "policy_limit": 250000, "claim_number": "AF-339012" }
      ],
      "expenses": [
        { "date": "2024-03-21", "payee": "Records Office", "note": "Police report fee", "billed_amount": 24.0, "paid_amount": 24.0, "payment_type": "Card", "staff": "RB" },
        { "date": "2024-04-05", "payee": "Med Expert Group", "note": "Expert review", "billed_amount": 1100.0, "paid_amount": 1100.0, "payment_type": "Check", "staff": "RB" },
        { "date": "2024-04-16", "payee": "Courier", "note": "Postage", "billed_amount": 14.6, "paid_amount": 14.6, "payment_type": "Card", "staff": "AM" }
      ],
      "medical_bills": [
        { "provider_name": "Regional Hospital", "charges": 8000.0, "pip_paid": 0.0, "health_paid": 5200.0, "office_paid": 0.0, "client_paid": 0.0, "discount": 800.0, "outstanding": 2000.0, "treatment_dates": "2024-03-16 to 2024-03-18", "visit_count": 2 },
        { "provider_name": "Ortho Specialists", "charges": 3800.0, "pip_paid": 0.0, "health_paid": 2000.0, "office_paid": 0.0, "client_paid": 100.0, "discount": 500.0, "outstanding": 1200.0, "treatment_dates": "2024-04-02 to 2024-08-20", "visit_count": 6 },
        { "provider_name": "PT & Rehab", "charges": 2400.0, "pip_paid": 0.0, "health_paid": 1100.0, "office_paid": 0.0, "client_paid": 50.0, "discount": 250.0, "outstanding": 1000.0, "treatment_dates": "2024-04-06 to 2024-08-15", "visit_count": 14 }
      ],
      "negotiation": { "third_party_top_offer": 76000, "um_uim_top_offer": 0, "diminished_value": 0, "other_settlement": 3500 },
      "resolution": { "type": "3rd Party", "policy_limit_approval": "No" }
    }
  ]
}
JSON;

$payload = json_decode($payloadJson, true);

if (empty($payload['cases'])) {
	fwrite(STDERR, "No cases payload embedded. Please paste the full JSON into \$payload.\n");
	exit(2);
}

// Build provider count distribution across cases (in payload order)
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

$ok = 0;
$skipped = 0;
$failed = 0;

foreach ($payload['cases'] as $c) {
	$caseNumber = $c['case_number'];
	$caseId = findCaseIdByNumber($caseNumber);
	if (!$caseId) {
		fwrite(STDOUT, "[SKIP] Case not found: {$caseNumber}\n");
		$skipped++;
		continue;
	}

	// Build draft data structure expected by the app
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
	}, $c['medical_bills'] ?? []);

	// Expand providers to target count
	$targetCount = $targets[$caseNumber] ?? 3;
	if (count($providers) < $targetCount) {
		$providerNames = [
			"City Chiro Clinic","Northside PT","Advanced Imaging","Downtown ER Hospital",
			"Orthopedic Associates","Pain Relief Clinic","Acupuncture Center","Therapeutic Massage"
		];
		$nextIndex = count($providers) + 1;
		while (count($providers) < $targetCount) {
			$name = $providerNames[(count($providers)) % count($providerNames)] . " #" . $nextIndex;
			$base = 800 + (count($providers) * 120);
			$charges = $base + mt_rand(0, 400);
			$health1 = round($charges * 0.45);
			$discount = round($charges * 0.1);
			$providers[] = [
				"provider_name" => $name,
				"charges" => $charges,
				"pip_1" => 0.0,
				"pip_2" => 0.0,
				"health_1" => $health1,
				"health_2" => 0.0,
				"discount" => $discount,
				"office_paid" => 0.0,
				"client_paid" => 0.0,
				"treatment_dates" => ($c["info"]["treating_start_date"] ?? $c["info"]["case_opened_date"] ?? '') . " to " . ($c["info"]["treating_end_date"] ?? $c["info"]["billing_start_date"] ?? ''),
				"visit_count" => mt_rand(1, 12)
			];
			$nextIndex++;
		}
	}

	// Map insurance for UI table (schemas/insurance.json expects an array of rows)
	$insRows = [];
	foreach (($c['insurance'] ?? []) as $ins) {
		$typeMap = [
			'3rd' => '3rd_party_1',
			'UM' => 'um',
			'UIM' => 'uim',
			'PIP' => 'pip_1',
			'Health' => 'health_1'
		];
		$uiType = $typeMap[$ins['insurance_type']] ?? '3rd_party_1';
		$insRows[] = [
			"insurance_type" => $uiType,
			"carrier_name" => $ins['insurance_company'] ?? '',
			"claim_number" => $ins['claim_number'] ?? '',
			"policy_limit" => floatval($ins['policy_limit'] ?? 0),
			"amount" => 0
		];
	}
	// If we have negotiation offers, seed amounts on matching rows
	$thirdParty = intval($c['negotiation']['third_party_top_offer'] ?? 0);
	$umUim = intval($c['negotiation']['um_uim_top_offer'] ?? 0);
	foreach ($insRows as &$row) {
		if ($row['insurance_type'] === '3rd_party_1' && $thirdParty > 0) {
			$row['amount'] = $thirdParty;
			$thirdParty = 0;
		}
		if (($row['insurance_type'] === 'um' || $row['insurance_type'] === 'uim') && $umUim > 0) {
			$row['amount'] = $umUim;
			$umUim = 0;
		}
	}
	unset($row);

	$draft = [
		"medical_bills" => [
			"providers" => $providers
		],
		"insurance" => $insRows,
		"expenses" => [
			"number_of_clients" => 1,
			"number_of_pages" => 0,
			"costs" => array_map(function ($e) {
				return [
					"expense_date" => $e["date"] ?? null,
					"payee" => $e["payee"] ?? '',
					"description" => $e["note"] ?? '',
					"billed_amount" => floatval($e["billed_amount"] ?? 0),
					"payment_type" => $e["payment_type"] ?? "Check",
					"paid_amount" => floatval($e["paid_amount"] ?? 0),
					"paid_date" => null
				];
			}, $c['expenses'] ?? []),
			"litigation" => [],
			"other_expenses" => []
		],
		"attorney_fees" => [
			"fee_structure" => [
				"contingency_percentage" => 33.33
			]
		],
		"status_report" => [
			"currentStatus" => "in_progress",
			"caseOpenedDate" => $c["info"]["case_opened_date"] ?? null,
			"treatingStartDate" => $c["info"]["treating_start_date"] ?? null,
			"treatingEndDate" => $c["info"]["treating_end_date"] ?? null,
			"billingStartDate" => $c["info"]["billing_start_date"] ?? null,
			"billingEndDate" => $c["info"]["billing_end_date"] ?? null
		],
		"negotiation" => (function($case) {
			$neg = $case["negotiation"] ?? [];
			$ins = $case["insurance"] ?? [];

			// Helper to find carrier by type
			$findCarrier = function($type) use ($ins) {
				foreach ($ins as $row) {
					if (strcasecmp($row["insurance_type"] ?? '', $type) === 0) {
						return $row["insurance_company"] ?? '';
					}
				}
				return '';
			};

			$items = [];

			// 3rd party
			$tp = intval($neg["third_party_top_offer"] ?? 0);
			if ($tp > 0) {
				$items[] = [
					"carrier_name" => $findCarrier('3rd') ?: '3rd Party Carrier',
					"offer_type" => "3rd_party",
					"offers" => [
						[ "date" => $case["info"]["billing_end_date"] ?? $case["info"]["treating_end_date"] ?? null, "type" => "Offer", "amount" => $tp, "from" => "insurance", "status" => "pending", "note" => "Top offer" ]
					]
				];
			}

			// UM/UIM
			$um = intval($neg["um_uim_top_offer"] ?? 0);
			if ($um > 0) {
				$items[] = [
					"carrier_name" => $findCarrier('UM') ?: $findCarrier('UIM') ?: 'UM/UIM Carrier',
					"offer_type" => "um_uim",
					"offers" => [
						[ "date" => $case["info"]["billing_end_date"] ?? $case["info"]["treating_end_date"] ?? null, "type" => "Offer", "amount" => $um, "from" => "insurance", "status" => "pending", "note" => "Top offer" ]
					]
				];
			}

			// Diminished value / Other settlements
			$dv = intval($neg["diminished_value"] ?? 0);
			if ($dv > 0) {
				$items[] = [
					"carrier_name" => "Other",
					"offer_type" => "other",
					"offers" => [
						[ "date" => $case["info"]["billing_end_date"] ?? null, "type" => "Offer", "amount" => $dv, "from" => "insurance", "status" => "pending", "note" => "Diminished Value" ]
					]
				];
			}
			$os = intval($neg["other_settlement"] ?? 0);
			if ($os > 0) {
				$items[] = [
					"carrier_name" => "Other",
					"offer_type" => "other",
					"offers" => [
						[ "date" => $case["info"]["billing_end_date"] ?? null, "type" => "Offer", "amount" => $os, "from" => "insurance", "status" => "pending", "note" => "Other Settlement" ]
					]
				];
			}

			return [ "negotiations" => $items ];
		})($c)
	];

	// Scale number of costs roughly with provider count
	$desiredCosts = max(3, min(20, intval(ceil(($targets[$caseNumber] ?? 3) * 0.8))));
	$currentCosts = isset($draft['expenses']['costs']) ? count($draft['expenses']['costs']) : 0;
	while ($currentCosts < $desiredCosts) {
		$draft['expenses']['costs'][] = [
			"expense_date" => $c["info"]["billing_start_date"] ?? $c["info"]["case_opened_date"] ?? null,
			"payee" => "Service Vendor " . ($currentCosts + 1),
			"description" => "Administrative cost",
			"billed_amount" => 25 + mt_rand(0, 40),
			"payment_type" => "Card",
			"paid_amount" => 25 + mt_rand(0, 40),
			"paid_date" => null
		];
		$currentCosts++;
	}

	if (upsertDraft($caseId, $draft)) {
		fwrite(STDOUT, "[OK] Draft saved for {$caseNumber}\n");
		$ok++;
	} else {
		fwrite(STDERR, "[FAIL] Draft save failed for {$caseNumber}\n");
		$failed++;
	}
}

fwrite(STDOUT, "Done. ok={$ok}, skipped={$skipped}, failed={$failed}\n");
exit($failed > 0 ? 1 : 0);


