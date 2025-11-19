<?php
/**
 * Drafts API
 * MBDS Calculator System
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

requireLogin();

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Get all drafts for a case
if ($action === 'list' && $method === 'GET') {
    $caseId = $_GET['case_id'] ?? 0;

    if (!$caseId) {
        errorResponse('Case ID is required', 400);
    }

    $case = getCaseById($caseId);
    if (!$case) {
        errorResponse('Case not found', 404);
    }

    // Check permission
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have access to this case', 403);
    }

    $drafts = getDrafts($caseId);

    successResponse(['drafts' => $drafts]);
}

// Get latest draft for a case
else if ($action === 'latest' && $method === 'GET') {
    $caseId = $_GET['case_id'] ?? 0;

    if (!$caseId) {
        errorResponse('Case ID is required', 400);
    }

    $case = getCaseById($caseId);
    if (!$case) {
        errorResponse('Case not found', 404);
    }

    // Check permission
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have access to this case', 403);
    }

    $draft = getLatestDraft($caseId);

    if ($draft) {
        successResponse(['draft' => $draft]);
    } else {
        // Return empty draft structure
        successResponse([
            'draft' => [
                'id' => null,
                'case_id' => $caseId,
                'draft_name' => 'New Draft',
                'version' => 1,
                'data' => [
                    'medical_bills' => ['providers' => []],
                    'insurance' => [
                        'third_party' => [],
                        'pip' => [],
                        'um_uim' => [],
                        'health_insurance' => []
                    ],
                    'attorney_fees' => [
                        'fee_structure' => [
                            'contingency_percentage' => 33.33,
                            'calculation_method' => 'compare'
                        ],
                        'expenses' => []
                    ],
                    'settlement_summary' => [
                        'final_notes' => []
                    ]
                ],
                'is_final' => false,
                'created_at' => null,
                'updated_at' => null
            ]
        ]);
    }
}

// Save draft (create or update)
else if ($action === 'save' && $method === 'POST') {
    $data = getJsonBody();

    $caseId = $data['case_id'] ?? 0;
    $draftName = $data['draft_name'] ?? 'Auto-save';
    $lenErrors = validateMaxLength($data, [
        'draft_name' => 255
    ]);
    if (!empty($lenErrors)) {
        errorResponse('Validation failed', 400, $lenErrors);
    }
    $draftData = $data['data'] ?? [];

    if (!$caseId) {
        errorResponse('Case ID is required', 400);
    }

    $case = getCaseById($caseId);
    if (!$case) {
        errorResponse('Case not found', 404);
    }

    // Check permission
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have permission to save drafts for this case', 403);
    }

    if (saveDraft($caseId, $draftData, $userId, $draftName)) {
        $draft = getLatestDraft($caseId);
        successResponse(['draft' => $draft], 'Draft saved successfully');
    } else {
        errorResponse('Failed to save draft', 500);
    }
}

// Export draft as JSON
else if ($action === 'export' && $method === 'GET') {
    $draftId = $_GET['id'] ?? 0;

    if (!$draftId) {
        errorResponse('Draft ID is required', 400);
    }

    $sql = "SELECT d.*, c.case_number, c.client_name
            FROM drafts d
            LEFT JOIN cases c ON d.case_id = c.id
            WHERE d.id = ?";
    $draft = dbQueryOne($sql, [$draftId]);

    if (!$draft) {
        errorResponse('Draft not found', 404);
    }

    // Check permission
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();
    $case = getCaseById($draft['case_id']);

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have access to this draft', 403);
    }

    requirePermission('export_data');

    $draft['data'] = json_decode($draft['data'], true);

    $export = [
        'case_number' => $draft['case_number'],
        'client_name' => $draft['client_name'],
        'draft_name' => $draft['draft_name'],
        'version' => $draft['version'],
        'created_at' => $draft['created_at'],
        'data' => $draft['data']
    ];

    header('Content-Type: application/json');
    header('Content-Disposition: attachment; filename="' . $draft['case_number'] . '_' . $draft['draft_name'] . '.json"');
    echo json_encode($export, JSON_PRETTY_PRINT);
    exit;
}

// Get a single draft by ID
else if ($action === 'get' && $method === 'GET') {
    $draftId = $_GET['id'] ?? 0;

    if (!$draftId) {
        errorResponse('Draft ID is required', 400);
    }

    $draft = dbQueryOne("SELECT d.*, c.case_number, c.client_name FROM drafts d LEFT JOIN cases c ON d.case_id = c.id WHERE d.id = ?", [$draftId]);
    if (!$draft) {
        errorResponse('Draft not found', 404);
    }

    // Permission check
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();
    $case = getCaseById($draft['case_id']);

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have access to this draft', 403);
    }

    $draft['data'] = json_decode($draft['data'], true);
    successResponse(['draft' => $draft]);
}

// Finalize a draft (mark as final)
else if ($action === 'finalize' && $method === 'POST') {
    $data = getJsonBody();
    $draftId = $data['id'] ?? 0;

    if (!$draftId) {
        errorResponse('Draft ID is required', 400);
    }

    $draft = dbQueryOne("SELECT * FROM drafts WHERE id = ?", [$draftId]);
    if (!$draft) {
        errorResponse('Draft not found', 404);
    }

    $userId = getCurrentUserId();
    $role = getCurrentUserRole();
    $case = getCaseById($draft['case_id']);

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have permission to finalize this draft', 403);
    }

    $sql = "UPDATE drafts SET is_final = TRUE WHERE id = ?";
    if (dbExecute($sql, [$draftId])) {
        logActivity($userId, 'draft_finalized', "Finalized draft ID: $draftId", $draft['case_id']);
        successResponse([], 'Draft finalized successfully');
    } else {
        errorResponse('Failed to finalize draft', 500);
    }
}

// Delete a draft (POST body or DELETE query)
else if ($action === 'delete' && ($method === 'POST' || $method === 'DELETE')) {
    if ($method === 'POST') {
        $data = getJsonBody();
        $draftId = $data['id'] ?? 0;
    } else {
        $draftId = $_GET['id'] ?? 0;
    }

    if (!$draftId) {
        errorResponse('Draft ID is required', 400);
    }

    $draft = dbQueryOne("SELECT * FROM drafts WHERE id = ?", [$draftId]);
    if (!$draft) {
        errorResponse('Draft not found', 404);
    }

    $userId = getCurrentUserId();
    $role = getCurrentUserRole();
    $case = getCaseById($draft['case_id']);

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have permission to delete this draft', 403);
    }

    if (dbExecute("DELETE FROM drafts WHERE id = ?", [$draftId])) {
        logActivity($userId, 'draft_deleted', "Deleted draft ID: $draftId", $draft['case_id']);
        successResponse([], 'Draft deleted successfully');
    } else {
        errorResponse('Failed to delete draft', 500);
    }
}

else {
    errorResponse('Invalid action or method', 400);
}
