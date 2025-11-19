<?php
/**
 * Reports API
 * MBDS Calculator System
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header('Content-Type: application/json');

requireLogin();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Handle search cases
if ($action === 'search' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();
    
    // Only admin/manager can search all cases; staff search within their assigned/created cases
    $query = $_GET['query'] ?? '';
    $query = trim($query);

    if ($query === '') {
        successResponse(['cases' => []]);
    }

    // Limit search term length to avoid excessive input
    if (mb_strlen($query) > 200) {
        $query = mb_substr($query, 0, 200);
    }

    if ($role === 'admin') {
        $whereClause = '1=1';
        $params = [];
    } else {
        $whereClause = '(c.assigned_to = ? OR c.created_by = ?)';
        $params = [$userId, $userId];
    }

    $sql = "SELECT
                c.id,
                c.case_number,
                c.client_name,
                c.incident_date,
                c.status,
                u.full_name as assigned_to_name
            FROM cases c
            LEFT JOIN users u ON c.assigned_to = u.id
            WHERE $whereClause
            AND (c.case_number LIKE ? OR c.client_name LIKE ?)
            ORDER BY c.created_at DESC
            LIMIT 20";

    $searchTerm = '%' . $query . '%';
    // Merge params for user filter and search terms
    $params[] = $searchTerm;
    $params[] = $searchTerm;

    $cases = dbQuery($sql, $params);

    successResponse(['cases' => $cases]);
}

// Handle get report data
else if ($action === 'get-report' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();
    $caseId = $_GET['case_id'] ?? null;

    if (!$caseId) {
        errorResponse('Case ID is required', 400);
    }

    $case = getCaseById($caseId);

    if (!$case) {
        errorResponse('Case not found', 404);
    }

    // Check permission
    if ($role !== 'admin' && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have permission to view this case', 403);
    }

    // Get draft data
    $draftSql = "SELECT data FROM drafts WHERE case_id = ? ORDER BY created_at DESC LIMIT 1";
    $draft = dbQueryOne($draftSql, [$caseId]);

    $draftData = $draft ? json_decode($draft['data'], true) : null;

    // Build report structure
    $report = [
        'case_info' => [
            'case_number' => $case['case_number'],
            'client_name' => $case['client_name'],
            'incident_date' => $case['incident_date'],
            'report_date' => date('F d, Y')
        ],
        'gross_settlement' => 0,
        'deductions' => [
            'pip_reimbursement' => 0,
            'medical_charges' => [],
            'attorney_fee' => 0,
            'attorney_fee_percentage' => 0,
            'costs_advances' => []
        ],
        'net_to_client' => 0
    ];

    if ($draftData) {
        // Extract financial data
        $insurance = $draftData['insurance'] ?? [];
        $expenses = $draftData['expenses'] ?? [];
        $medicalBills = $draftData['medical-bills'] ?? [];
        $negotiation = $draftData['negotiation'] ?? [];

        // Calculate gross settlement
        $grossSettlement = 0;
        if (isset($negotiation['settlement_amount'])) {
            $grossSettlement = floatval($negotiation['settlement_amount']);
        }
        $report['gross_settlement'] = $grossSettlement;

        // PIP Reimbursement
        foreach ($insurance as $ins) {
            if ($ins['type'] === 'pip' && isset($ins['amount_paid'])) {
                $report['deductions']['pip_reimbursement'] += floatval($ins['amount_paid']);
            }
        }

        // Medical Charges
        foreach ($medicalBills as $bill) {
            if (isset($bill['provider']) && isset($bill['billed_amount'])) {
                $report['deductions']['medical_charges'][] = [
                    'provider' => $bill['provider'],
                    'amount' => floatval($bill['billed_amount'])
                ];
            }
        }

        // Attorney Fee (33.33%)
        $attorneyFeePercentage = 33.33;
        $attorneyFee = $grossSettlement * ($attorneyFeePercentage / 100);
        $report['deductions']['attorney_fee'] = $attorneyFee;
        $report['deductions']['attorney_fee_percentage'] = $attorneyFeePercentage;

        // Costs & Advances
        foreach ($expenses as $expense) {
            if (isset($expense['description']) && isset($expense['amount'])) {
                $report['deductions']['costs_advances'][] = [
                    'description' => $expense['description'],
                    'amount' => floatval($expense['amount'])
                ];
            }
        }

        // Calculate net to client
        $totalDeductions = $report['deductions']['pip_reimbursement'];
        $totalDeductions += array_sum(array_column($report['deductions']['medical_charges'], 'amount'));
        $totalDeductions += $attorneyFee;
        $totalDeductions += array_sum(array_column($report['deductions']['costs_advances'], 'amount'));

        $report['net_to_client'] = $grossSettlement - $totalDeductions;
        $report['total_deductions'] = $totalDeductions;
    }

    successResponse(['report' => $report]);
}

else {
    errorResponse('Invalid action or method', 400);
}
