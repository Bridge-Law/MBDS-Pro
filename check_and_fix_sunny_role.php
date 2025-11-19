<?php
/**
 * Check and Fix Sunny User Role
 */

require_once 'includes/config.php';
require_once 'includes/db.php';

// Check current role
$sql = "SELECT id, username, role FROM users WHERE username = 'Sunny'";
$user = dbQueryOne($sql);

echo "=== Current Sunny User Data ===\n";
echo "ID: " . ($user['id'] ?? 'NULL') . "\n";
echo "Username: " . ($user['username'] ?? 'NULL') . "\n";
echo "Role: '" . ($user['role'] ?? 'NULL') . "'\n";
echo "Role is empty: " . (empty($user['role']) ? 'YES' : 'NO') . "\n\n";

// Fix the role to 'manager'
if ($user && empty($user['role'])) {
    $updateSql = "UPDATE users SET role = 'manager' WHERE username = 'Sunny'";
    $result = dbExecute($updateSql);

    if ($result) {
        echo "✓ Successfully updated Sunny's role to 'manager'\n";

        // Verify the update
        $verifyUser = dbQueryOne($sql);
        echo "\n=== Updated Sunny User Data ===\n";
        echo "ID: " . $verifyUser['id'] . "\n";
        echo "Username: " . $verifyUser['username'] . "\n";
        echo "Role: " . $verifyUser['role'] . "\n";
    } else {
        echo "✗ Failed to update role\n";
    }
} else if ($user && !empty($user['role'])) {
    echo "Role is already set to: '" . $user['role'] . "'\n";
    echo "If this is not 'manager', update it manually through the User Management page.\n";
} else {
    echo "✗ User 'Sunny' not found\n";
}
