<?php
/**
 * Configuration File
 * MBDS Calculator System
 */

// Error reporting
error_reporting(E_ALL);
ini_set('display_errors', 0); // Set to 1 for development, 0 for production

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');  // Change this to your MySQL password
define('DB_NAME', 'mbds_calculator');

// Application configuration
define('APP_NAME', 'MBDS Calculator');
define('APP_URL', 'http://localhost/MBDS - Calculator/public_html');
define('APP_VERSION', '1.0.0');

// Session configuration
define('SESSION_NAME', 'MBDS_SESSION');
define('SESSION_LIFETIME', 3600); // 1 hour in seconds

// Security
define('PASSWORD_MIN_LENGTH', 6);
define('HASH_ALGORITHM', PASSWORD_DEFAULT);

// File paths
define('ROOT_PATH', dirname(__DIR__));
define('INCLUDES_PATH', ROOT_PATH . '/includes');
define('SCHEMAS_PATH', ROOT_PATH . '/schemas');
define('PUBLIC_PATH', ROOT_PATH . '/public_html');

// Date format
define('DATE_FORMAT', 'Y-m-d');
define('DATETIME_FORMAT', 'Y-m-d H:i:s');
define('DISPLAY_DATE_FORMAT', 'M d, Y');
define('DISPLAY_DATETIME_FORMAT', 'M d, Y g:i A');

// Pagination
define('ITEMS_PER_PAGE', 20);

// Case statuses
define('CASE_STATUS_OPEN', 'open');
define('CASE_STATUS_IN_PROGRESS', 'in_progress');
define('CASE_STATUS_SETTLED', 'settled');
define('CASE_STATUS_CLOSED', 'closed');

// User roles
define('ROLE_ADMIN', 'admin');
define('ROLE_MANAGER', 'manager');
define('ROLE_STAFF', 'staff');

// Auto-save interval (milliseconds)
define('AUTO_SAVE_INTERVAL', 30000); // 30 seconds

// Response helper functions
function successResponse($data = [], $message = 'Success') {
    echo json_encode([
        'success' => true,
        'message' => $message,
        'data' => $data
    ]);
    exit;
}

function errorResponse($message = 'Error', $code = 400, $errors = []) {
    http_response_code($code);
    echo json_encode([
        'success' => false,
        'message' => $message,
        'errors' => $errors
    ]);
    exit;
}

// Load JSON schema
function loadSchema($schemaName) {
    $schemaFile = SCHEMAS_PATH . '/' . $schemaName;

    if (!file_exists($schemaFile)) {
        return null;
    }

    $content = file_get_contents($schemaFile);
    return json_decode($content, true);
}
