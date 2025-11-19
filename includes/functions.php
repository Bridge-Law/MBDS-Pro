<?php
/**
 * Utility Functions
 * MBDS Calculator System
 */

/**
 * Sanitize input data
 */
function sanitize($data) {
    if (is_array($data)) {
        return array_map('sanitize', $data);
    }
    return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
}

/**
 * Validate email address
 */
function isValidEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

/**
 * Validate phone number
 */
function isValidPhone($phone) {
    return preg_match('/^[\d\s\-\(\)]+$/', $phone);
}

/**
 * Format currency
 */
function formatCurrency($amount) {
    return '$' . number_format((float)$amount, 2, '.', ',');
}

/**
 * Format date
 */
function formatDate($date, $format = 'Y-m-d') {
    if (empty($date)) return '';
    $timestamp = strtotime($date);
    return $timestamp ? date($format, $timestamp) : '';
}

/**
 * Generate unique case number
 */
function generateCaseNumber() {
    $year = date('Y');
    $sql = "SELECT COUNT(*) as count FROM cases WHERE YEAR(created_at) = ?";
    $result = dbQueryOne($sql, [$year]);
    $count = $result ? (int)$result['count'] + 1 : 1;
    return sprintf('CASE-%s-%03d', $year, $count);
}

/**
 * Log activity
 */
function logActivity($userId, $action, $description = '', $caseId = null) {
    $sql = "INSERT INTO activity_log (user_id, case_id, action, description, ip_address, user_agent)
            VALUES (?, ?, ?, ?, ?, ?)";
    $params = [
        $userId,
        $caseId,
        $action,
        $description,
        $_SERVER['REMOTE_ADDR'] ?? '',
        $_SERVER['HTTP_USER_AGENT'] ?? ''
    ];
    return dbExecute($sql, $params);
}

/**
 * Get user by ID
 */
function getUserById($userId) {
    $sql = "SELECT id, username, email, full_name, role, status, created_at, last_login
            FROM users WHERE id = ?";
    return dbQueryOne($sql, [$userId]);
}

/**
 * Get user by username
 */
function getUserByUsername($username) {
    $sql = "SELECT * FROM users WHERE username = ? AND status = 'active'";
    return dbQueryOne($sql, [$username]);
}

/**
 * Verify password
 */
function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

/**
 * Hash password
 */
function hashPassword($password) {
    return password_hash($password, PASSWORD_DEFAULT);
}

/**
 * Check if user has permission
 */
function hasPermission($action) {
    if (!isset($_SESSION['user'])) {
        return false;
    }

    $role = $_SESSION['user']['role'];
    $config = loadSchema('calculator-config.json');

    if (!isset($config['permissions'][$role][$action])) {
        return false;
    }

    return $config['permissions'][$role][$action] === true;
}

/**
 * Require permission
 */
function requirePermission($action) {
    if (!hasPermission($action)) {
        errorResponse('You do not have permission to perform this action', 403);
    }
}

/**
 * Get case by ID
 */
function getCaseById($caseId) {
    $sql = "SELECT c.*, u.full_name as assigned_to_name, u2.full_name as created_by_name
            FROM cases c
            LEFT JOIN users u ON c.assigned_to = u.id
            LEFT JOIN users u2 ON c.created_by = u2.id
            WHERE c.id = ?";
    return dbQueryOne($sql, [$caseId]);
}

/**
 * Get cases for user
 */
function getCasesForUser($userId, $role) {
    // Admin and Manager can see all cases
    if ($role === 'admin' || $role === 'manager') {
        $sql = "SELECT c.*, u.full_name as assigned_to_name
                FROM cases c
                LEFT JOIN users u ON c.assigned_to = u.id
                ORDER BY c.updated_at DESC";
        return dbQuery($sql);
    } else {
        // Staff can only see their own cases
        $sql = "SELECT c.*, u.full_name as assigned_to_name
                FROM cases c
                LEFT JOIN users u ON c.assigned_to = u.id
                WHERE c.assigned_to = ? OR c.created_by = ?
                ORDER BY c.updated_at DESC";
        return dbQuery($sql, [$userId, $userId]);
    }
}

/**
 * Create new case
 */
function createCase($data, $userId) {
    $caseNumber = generateCaseNumber();

    $sql = "INSERT INTO cases (case_number, client_name, client_email, client_phone,
            incident_date, case_type, status, assigned_to, created_by, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

    $params = [
        $caseNumber,
        $data['client_name'],
        $data['client_email'] ?? null,
        $data['client_phone'] ?? null,
        $data['incident_date'],
        $data['case_type'],
        $data['status'] ?? CASE_STATUS_OPEN,
        $data['assigned_to'] ?? $userId,
        $userId,
        $data['notes'] ?? null
    ];

    if (dbExecute($sql, $params)) {
        $caseId = dbLastInsertId();
        logActivity($userId, 'case_created', "Created case $caseNumber", $caseId);
        return $caseId;
    }

    return false;
}

/**
 * Update case
 */
function updateCase($caseId, $data, $userId) {
    $sql = "UPDATE cases SET
            client_name = ?, client_email = ?, client_phone = ?,
            incident_date = ?, case_type = ?, status = ?,
            assigned_to = ?, notes = ?
            WHERE id = ?";

    $params = [
        $data['client_name'],
        $data['client_email'] ?? null,
        $data['client_phone'] ?? null,
        $data['incident_date'],
        $data['case_type'],
        $data['status'],
        $data['assigned_to'],
        $data['notes'] ?? null,
        $caseId
    ];

    if (dbExecute($sql, $params)) {
        logActivity($userId, 'case_updated', "Updated case details", $caseId);
        return true;
    }

    return false;
}

/**
 * Delete case
 */
function deleteCase($caseId, $userId) {
    $case = getCaseById($caseId);
    if (!$case) return false;

    $sql = "DELETE FROM cases WHERE id = ?";
    if (dbExecute($sql, [$caseId])) {
        logActivity($userId, 'case_deleted', "Deleted case {$case['case_number']}", $caseId);
        return true;
    }

    return false;
}

/**
 * Save draft
 */
function saveDraft($caseId, $data, $userId, $draftName = 'Auto-save') {
    // Get latest version
    $sql = "SELECT MAX(version) as max_version FROM drafts WHERE case_id = ?";
    $result = dbQueryOne($sql, [$caseId]);
    $version = $result && $result['max_version'] ? (int)$result['max_version'] + 1 : 1;

    // Check if auto-save with same name exists
    $sql = "SELECT id FROM drafts WHERE case_id = ? AND draft_name = ? ORDER BY version DESC LIMIT 1";
    $existing = dbQueryOne($sql, [$caseId, $draftName]);

    if ($existing && $draftName === 'Auto-save') {
        // Update existing auto-save
        $sql = "UPDATE drafts SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
        $result = dbExecute($sql, [json_encode($data), $existing['id']]);
    } else {
        // Create new draft
        $sql = "INSERT INTO drafts (case_id, draft_name, version, data, created_by)
                VALUES (?, ?, ?, ?, ?)";
        $result = dbExecute($sql, [$caseId, $draftName, $version, json_encode($data), $userId]);
    }

    if ($result) {
        logActivity($userId, 'draft_saved', "Saved draft: $draftName", $caseId);
        return true;
    }

    return false;
}

/**
 * Get latest draft for case
 */
function getLatestDraft($caseId) {
    $sql = "SELECT * FROM drafts WHERE case_id = ? ORDER BY updated_at DESC LIMIT 1";
    $draft = dbQueryOne($sql, [$caseId]);

    if ($draft) {
        $draft['data'] = json_decode($draft['data'], true);
    }

    return $draft;
}

/**
 * Get all drafts for case
 */
function getDrafts($caseId) {
    $sql = "SELECT d.*, u.full_name as created_by_name
            FROM drafts d
            LEFT JOIN users u ON d.created_by = u.id
            WHERE d.case_id = ?
            ORDER BY d.updated_at DESC";
    return dbQuery($sql, [$caseId]);
}

/**
 * Calculate Mahler attorney fee
 */
function calculateMahlerFee($totalRecovery, $percentage) {
    return ($totalRecovery * $percentage) / 100;
}

/**
 * Calculate Hamm attorney fee
 */
function calculateHammFee($totalRecovery, $medicalBills, $percentage) {
    return (($totalRecovery - $medicalBills) * $percentage) / 100;
}

/**
 * Validate required fields
 */
function validateRequired($data, $requiredFields) {
    $errors = [];
    foreach ($requiredFields as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            $errors[] = ucfirst(str_replace('_', ' ', $field)) . ' is required';
        }
    }
    return $errors;
}

/**
 * Read JSON request body and sanitize recursive
 */
function getJsonBody() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!is_array($data)) return [];
    return sanitize($data);
}

/**
 * Validate max length for fields in data
 * @param array $data
 * @param array $fieldsMax associative array field => maxLength
 * @return array list of error messages
 */
function validateMaxLength($data, $fieldsMax) {
    $errors = [];
    foreach ($fieldsMax as $field => $max) {
        if (isset($data[$field]) && is_string($data[$field]) && mb_strlen($data[$field]) > $max) {
            $errors[] = ucfirst(str_replace('_', ' ', $field)) . " must be at most $max characters";
        }
    }
    return $errors;
}
