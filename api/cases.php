<?php
/**
 * Cases API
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

// Get all cases
if ($action === 'list' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    $cases = getCasesForUser($userId, $role);

    successResponse(['cases' => $cases]);
}

// Get statistics (counts)
else if ($action === 'stats' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    if ($role === ROLE_ADMIN || $role === ROLE_MANAGER) {
        $sql = "SELECT
                    COUNT(*) as total,
                    SUM(status = 'open') as open,
                    SUM(status = 'in_progress') as in_progress,
                    SUM(status = 'settled') as settled
                FROM cases";
        $stats = dbQueryOne($sql);
    } else {
        $sql = "SELECT
                    COUNT(*) as total,
                    SUM(status = 'open') as open,
                    SUM(status = 'in_progress') as in_progress,
                    SUM(status = 'settled') as settled
                FROM cases
                WHERE assigned_to = ? OR created_by = ?";
        $stats = dbQueryOne($sql, [$userId, $userId]);
    }

    // Ensure numeric values
    $stats = array_map(function($v) { return (int)$v; }, $stats ?: ['total'=>0,'open'=>0,'in_progress'=>0,'settled'=>0]);

    successResponse(['stats' => $stats]);
}

// Search cases (supports ?q= or ?query=)
else if ($action === 'search' && $method === 'GET') {
    $q = $_GET['q'] ?? ($_GET['query'] ?? '');
    $q = trim($q);

    if ($q === '') {
        successResponse(['cases' => []]);
    }

    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    $where = ($role === ROLE_ADMIN || $role === ROLE_MANAGER) ? '1=1' : '(c.assigned_to = ? OR c.created_by = ?)';

    $sql = "SELECT c.*, u.full_name as assigned_to_name
            FROM cases c
            LEFT JOIN users u ON c.assigned_to = u.id
            WHERE $where
            AND (c.case_number LIKE ? OR c.client_name LIKE ?)
            ORDER BY c.updated_at DESC
            LIMIT 50";

    $searchTerm = '%' . $q . '%';

    if ($where === '1=1') {
        $cases = dbQuery($sql, [$searchTerm, $searchTerm]);
    } else {
        $cases = dbQuery($sql, [$userId, $userId, $searchTerm, $searchTerm]);
    }

    successResponse(['cases' => $cases]);
}

// Get single case
else if ($action === 'get' && $method === 'GET') {
    $caseId = $_GET['id'] ?? 0;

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

    successResponse(['case' => $case]);
}

// Create new case
else if ($action === 'create' && $method === 'POST') {
    requirePermission('create_case');

    $data = getJsonBody();

    $errors = validateRequired($data, ['client_name', 'incident_date', 'case_type']);
    if (!empty($errors)) {
        errorResponse('Validation failed', 400, $errors);
    }

    $lenErrors = validateMaxLength($data, [
        'client_name' => 255,
        'client_email' => 255,
        'client_phone' => 50,
        'notes' => 2000
    ]);
    if (!empty($lenErrors)) {
        errorResponse('Validation failed', 400, $lenErrors);
    }

    if (!empty($data['client_email']) && !isValidEmail($data['client_email'])) {
        errorResponse('Invalid email address', 400);
    }

    $userId = getCurrentUserId();
    $caseId = createCase($data, $userId);

    if ($caseId) {
        $case = getCaseById($caseId);
        successResponse(['case' => $case], 'Case created successfully');
    } else {
        errorResponse('Failed to create case', 500);
    }
}

// Update case
else if ($action === 'update' && $method === 'POST') {
    requirePermission('edit_case');

    $data = getJsonBody();
    $caseId = $data['id'] ?? 0;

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
        errorResponse('You do not have permission to edit this case', 403);
    }

    $errors = validateRequired($data, ['client_name', 'incident_date', 'case_type', 'status']);
    if (!empty($errors)) {
        errorResponse('Validation failed', 400, $errors);
    }

    $lenErrors = validateMaxLength($data, [
        'client_name' => 255,
        'client_email' => 255,
        'client_phone' => 50,
        'notes' => 2000
    ]);
    if (!empty($lenErrors)) {
        errorResponse('Validation failed', 400, $lenErrors);
    }

    if (!empty($data['client_email']) && !isValidEmail($data['client_email'])) {
        errorResponse('Invalid email address', 400);
    }

    if (updateCase($caseId, $data, $userId)) {
        $case = getCaseById($caseId);
        successResponse(['case' => $case], 'Case updated successfully');
    } else {
        errorResponse('Failed to update case', 500);
    }
}

// Update case status only (quick update)
else if ($action === 'update-status' && $method === 'POST') {
    $data = getJsonBody();
    $caseId = $data['case_id'] ?? 0;
    $status = $data['status'] ?? '';

    if (!$caseId || !$status) {
        errorResponse('Case ID and status are required', 400);
    }

    $case = getCaseById($caseId);
    if (!$case) {
        errorResponse('Case not found', 404);
    }

    // Check permission
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
        errorResponse('You do not have permission to edit this case', 403);
    }

    // Validate status
    $validStatuses = ['open', 'in_progress', 'litigation', 'settled', 'closed'];
    if (!in_array($status, $validStatuses)) {
        errorResponse('Invalid status value', 400);
    }

    // Update only the status field
    $sql = "UPDATE cases SET status = ?, updated_at = NOW() WHERE id = ?";
    $result = dbQuery($sql, [$status, $caseId]);

    if ($result !== false) {
        successResponse(['status' => $status], 'Status updated successfully');
    } else {
        errorResponse('Failed to update status', 500);
    }
}

// Delete case (accepts POST with JSON body or DELETE with id in query string)
else if ($action === 'delete' && ($method === 'POST' || $method === 'DELETE')) {
    requirePermission('delete_case');

    if ($method === 'POST') {
        $data = getJsonBody();
        $caseId = $data['id'] ?? 0;
    } else {
        // DELETE - id passed in query string
        $caseId = $_GET['id'] ?? 0;
    }

    $caseId = (int)$caseId;

    if (!$caseId) {
        errorResponse('Case ID is required', 400);
    }

    $case = getCaseById($caseId);
    if (!$case) {
        errorResponse('Case not found', 404);
    }

    $userId = getCurrentUserId();

    if (deleteCase($caseId, $userId)) {
        successResponse([], 'Case deleted successfully');
    } else {
        errorResponse('Failed to delete case', 500);
    }
}

else {
    errorResponse('Invalid action or method', 400);
}
