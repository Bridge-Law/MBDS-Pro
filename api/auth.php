<?php
/**
 * Authentication API
 * MBDS Calculator System
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Handle login
if ($action === 'login' && $method === 'POST') {
    $data = getJsonBody();

    $username = $data['username'] ?? '';
    $password = $data['password'] ?? '';

    if (empty($username) || empty($password)) {
        errorResponse('Username and password are required', 400);
    }

    $user = getUserByUsername($username);

    if (!$user) {
        logActivity(0, 'login_failed', "Failed login attempt for username: $username");
        errorResponse('Invalid username or password', 401);
    }

    if (!verifyPassword($password, $user['password'])) {
        logActivity($user['id'], 'login_failed', 'Invalid password');
        errorResponse('Invalid username or password', 401);
    }

    setUserSession($user);
    logActivity($user['id'], 'login', 'User logged in successfully');

    // Update last login time
    $sql = "UPDATE users SET last_login = NOW() WHERE id = ?";
    dbExecute($sql, [$user['id']]);

    successResponse([
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
            'role' => $user['role']
        ]
    ], 'Login successful');
}

// Handle logout
else if ($action === 'logout' && $method === 'POST') {
    if (isLoggedIn()) {
        $userId = getCurrentUserId();
        logActivity($userId, 'logout', 'User logged out');
        destroyUserSession();
    }

    successResponse([], 'Logout successful');
}

// Handle check session
else if ($action === 'check' && $method === 'GET') {
    if (!checkSessionTimeout()) {
        errorResponse('Session expired', 401);
    }

    if (isLoggedIn()) {
        refreshSession();
        successResponse([
            'user' => getCurrentUser()
        ]);
    } else {
        errorResponse('Not authenticated', 401);
    }
}

// Handle get current user
else if ($action === 'user' && $method === 'GET') {
    requireLogin();

    $user = getCurrentUser();
    successResponse(['user' => $user]);
}

// Handle change password
else if ($action === 'change-password' && $method === 'POST') {
    requireLogin();

    $data = getJsonBody();
    $userId = getCurrentUserId();

    $currentPassword = $data['current_password'] ?? '';
    $newPassword = $data['new_password'] ?? '';
    $confirmPassword = $data['confirm_password'] ?? '';

    if (empty($currentPassword) || empty($newPassword) || empty($confirmPassword)) {
        errorResponse('All fields are required', 400);
    }

    if ($newPassword !== $confirmPassword) {
        errorResponse('New passwords do not match', 400);
    }

    if (strlen($newPassword) < PASSWORD_MIN_LENGTH) {
        errorResponse('Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters', 400);
    }

    $user = getUserById($userId);
    if (!verifyPassword($currentPassword, $user['password'])) {
        errorResponse('Current password is incorrect', 400);
    }

    $hashedPassword = hashPassword($newPassword);
    $sql = "UPDATE users SET password = ? WHERE id = ?";

    if (dbExecute($sql, [$hashedPassword, $userId])) {
        logActivity($userId, 'password_changed', 'User changed password');
        successResponse([], 'Password changed successfully');
    } else {
        errorResponse('Failed to change password', 500);
    }
}

// Handle get all users (admin only)
else if ($action === 'users' && $method === 'GET') {
    requireLogin();
    requirePermission('manage_users');

    $sql = "SELECT id, username, email, full_name, role, status, created_at, last_login
            FROM users ORDER BY full_name ASC";
    $users = dbQuery($sql);

    successResponse(['users' => $users]);
}

// Handle create user (admin only)
else if ($action === 'create-user' && $method === 'POST') {
    requireLogin();
    requirePermission('manage_users');

    $data = getJsonBody();

    $errors = validateRequired($data, ['username', 'password', 'email', 'full_name', 'role']);
    if (!empty($errors)) {
        errorResponse('Validation failed', 400, $errors);
    }

    // Max length validation
    $lenErrors = validateMaxLength($data, [
        'username' => 100,
        'email' => 255,
        'full_name' => 255,
        'role' => 50
    ]);
    if (!empty($lenErrors)) {
        errorResponse('Validation failed', 400, $lenErrors);
    }

    if (!isValidEmail($data['email'])) {
        errorResponse('Invalid email address', 400);
    }

    if (strlen($data['password']) < PASSWORD_MIN_LENGTH) {
        errorResponse('Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters', 400);
    }

    // Check if username exists
    $existing = getUserByUsername($data['username']);
    if ($existing) {
        errorResponse('Username already exists', 400);
    }

    $hashedPassword = hashPassword($data['password']);

    $sql = "INSERT INTO users (username, password, email, full_name, role, status)
            VALUES (?, ?, ?, ?, ?, 'active')";

    if (dbExecute($sql, [
        $data['username'],
        $hashedPassword,
        $data['email'],
        $data['full_name'],
        $data['role']
    ])) {
        $newUserId = dbLastInsertId();
        logActivity(getCurrentUserId(), 'user_created', "Created user: {$data['username']}");
        successResponse(['user_id' => $newUserId], 'User created successfully');
    } else {
        errorResponse('Failed to create user', 500);
    }
}

// Handle update user (admin only)
else if ($action === 'update-user' && $method === 'POST') {
    requireLogin();
    requirePermission('manage_users');

    $data = getJsonBody();

    $userId = $data['user_id'] ?? null;
    if (!$userId) {
        errorResponse('User ID is required', 400);
    }

    $user = getUserById($userId);
    if (!$user) {
        errorResponse('User not found', 404);
    }

    $errors = validateRequired($data, ['username', 'email', 'full_name', 'role', 'status']);
    if (!empty($errors)) {
        errorResponse('Validation failed', 400, $errors);
    }

    $lenErrors = validateMaxLength($data, [
        'username' => 100,
        'email' => 255,
        'full_name' => 255,
        'role' => 50,
        'status' => 50
    ]);
    if (!empty($lenErrors)) {
        errorResponse('Validation failed', 400, $lenErrors);
    }

    if (!isValidEmail($data['email'])) {
        errorResponse('Invalid email address', 400);
    }

    // Check if username is being changed and if new username already exists
    if ($data['username'] !== $user['username']) {
        $existingUser = getUserByUsername($data['username']);
        if ($existingUser && $existingUser['id'] != $userId) {
            errorResponse('Username already exists', 400);
        }
    }

    $sql = "UPDATE users SET username = ?, email = ?, full_name = ?, role = ?, status = ? WHERE id = ?";

    if (dbExecute($sql, [
        $data['username'],
        $data['email'],
        $data['full_name'],
        $data['role'],
        $data['status'],
        $userId
    ])) {
        logActivity(getCurrentUserId(), 'user_updated', "Updated user: {$data['username']}");
        successResponse([], 'User updated successfully');
    } else {
        errorResponse('Failed to update user', 500);
    }
}

// Handle reset user password (admin only)
else if ($action === 'reset-password' && $method === 'POST') {
    requireLogin();
    requirePermission('manage_users');

    $data = getJsonBody();

    $userId = $data['user_id'] ?? null;
    $newPassword = $data['new_password'] ?? '';

    if (!$userId) {
        errorResponse('User ID is required', 400);
    }

    if (empty($newPassword)) {
        errorResponse('New password is required', 400);
    }

    if (strlen($newPassword) < PASSWORD_MIN_LENGTH) {
        errorResponse('Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters', 400);
    }

    $user = getUserById($userId);
    if (!$user) {
        errorResponse('User not found', 404);
    }

    $hashedPassword = hashPassword($newPassword);
    $sql = "UPDATE users SET password = ? WHERE id = ?";

    if (dbExecute($sql, [$hashedPassword, $userId])) {
        logActivity(getCurrentUserId(), 'password_reset', "Reset password for user: {$user['username']}");
        successResponse([], 'Password reset successfully');
    } else {
        errorResponse('Failed to reset password', 500);
    }
}

// Handle delete user (admin only)
else if ($action === 'delete-user' && $method === 'POST') {
    requireLogin();
    requirePermission('manage_users');

    $data = json_decode(file_get_contents('php://input'), true);

    $userId = $data['user_id'] ?? null;
    if (!$userId) {
        errorResponse('User ID is required', 400);
    }

    // Prevent deleting yourself
    if ($userId == getCurrentUserId()) {
        errorResponse('You cannot delete your own account', 400);
    }

    $user = getUserById($userId);
    if (!$user) {
        errorResponse('User not found', 404);
    }

    $sql = "DELETE FROM users WHERE id = ?";

    if (dbExecute($sql, [$userId])) {
        logActivity(getCurrentUserId(), 'user_deleted', "Deleted user: {$user['username']}");
        successResponse([], 'User deleted successfully');
    } else {
        errorResponse('Failed to delete user', 500);
    }
}

else {
    errorResponse('Invalid action or method', 400);
}
