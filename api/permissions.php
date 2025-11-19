<?php
/**
 * Tab Permissions API
 * MBDS Calculator System
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Handle get user permissions
if ($action === 'get' && $method === 'GET') {
    requireLogin();
    requirePermission('manage_users');

    $userId = $_GET['user_id'] ?? null;
    if (!$userId) {
        errorResponse('User ID is required', 400);
    }

    $sql = "SELECT tab_name, has_access FROM user_tab_permissions WHERE user_id = ?";
    $permissions = dbQuery($sql, [$userId]);

    $permissionsMap = [];
    foreach ($permissions as $perm) {
        $permissionsMap[$perm['tab_name']] = (bool)$perm['has_access'];
    }

    successResponse(['permissions' => $permissionsMap]);
}

// Handle save user permissions
else if ($action === 'save' && $method === 'POST') {
    requireLogin();
    requirePermission('manage_users');

    $data = getJsonBody();

    $userId = $data['user_id'] ?? null;
    $permissions = $data['permissions'] ?? [];

    if (!$userId || !is_numeric($userId)) {
        errorResponse('User ID is required', 400);
    }

    if (!is_array($permissions) || empty($permissions)) {
        errorResponse('Permissions data is required and must be an object', 400);
    }

    // Validate keys and limits
    if (count($permissions) > 100) {
        errorResponse('Too many permission entries', 400);
    }

    $tabNameLengths = [];
    foreach ($permissions as $tabName => $hasAccess) {
        $tabNameLengths[$tabName] = 150;
    }
    $lenErrors = validateMaxLength($tabNameLengths, $tabNameLengths);
    // Note: validateMaxLength expects $data where keys map to strings; above is a defensive noop,
    // ensure tab names are not excessively long by checking lengths directly.
    foreach (array_keys($permissions) as $tabName) {
        if (mb_strlen($tabName) > 150) {
            errorResponse('Tab name too long', 400);
        }
    }

    // Start transaction using PDO helpers
    dbBeginTransaction();

    try {
        // Delete existing permissions for this user
        $deleteSql = "DELETE FROM user_tab_permissions WHERE user_id = ?";
        dbExecute($deleteSql, [$userId]);

        // Insert new permissions
        $insertSql = "INSERT INTO user_tab_permissions (user_id, tab_name, has_access) VALUES (?, ?, ?)";

        foreach ($permissions as $tabName => $hasAccess) {
            dbExecute($insertSql, [$userId, $tabName, $hasAccess ? 1 : 0]);
        }

        dbCommit();

        logActivity(getCurrentUserId(), 'permissions_updated', "Updated tab permissions for user ID: $userId");
        successResponse([], 'Permissions saved successfully');
    } catch (Exception $e) {
        dbRollback();
        error_log("Error saving permissions: " . $e->getMessage());
        errorResponse('Failed to save permissions', 500);
    }
}

// Handle check user permission for specific tab (for calculator page)
else if ($action === 'check' && $method === 'GET') {
    requireLogin();

    $userId = getCurrentUserId();
    $tabName = $_GET['tab_name'] ?? null;

    if (!$tabName) {
        errorResponse('Tab name is required', 400);
    }

    // Admin always has access
    if (getCurrentUserRole() === 'admin') {
        successResponse(['has_access' => true]);
    }

    $sql = "SELECT has_access FROM user_tab_permissions WHERE user_id = ? AND tab_name = ?";
    $result = dbQueryOne($sql, [$userId, $tabName]);

    $hasAccess = $result ? (bool)$result['has_access'] : true; // Default to true if not set

    successResponse(['has_access' => $hasAccess]);
}

// Handle get all permissions for current user (for calculator page initialization)
else if ($action === 'my-permissions' && $method === 'GET') {
    requireLogin();

    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    // Admin has access to everything
    if ($role === 'admin') {
        successResponse([
            'permissions' => [
                'status-report' => true,
                'insurance' => true,
                'expenses' => true,
                'medical-bills' => true,
                'negotiation' => true,
                'settlement-summary' => true
            ]
        ]);
    }

    $sql = "SELECT tab_name, has_access FROM user_tab_permissions WHERE user_id = ?";
    $permissions = dbQuery($sql, [$userId]);

    $permissionsMap = [];
    foreach ($permissions as $perm) {
        $permissionsMap[$perm['tab_name']] = (bool)$perm['has_access'];
    }

    // Set defaults for tabs not in database
    $allTabs = ['status-report', 'insurance', 'expenses', 'medical-bills', 'negotiation', 'settlement-summary'];
    foreach ($allTabs as $tab) {
        if (!isset($permissionsMap[$tab])) {
            $permissionsMap[$tab] = true; // Default to true
        }
    }

    successResponse(['permissions' => $permissionsMap]);
}

else {
    errorResponse('Invalid action or method', 400);
}
