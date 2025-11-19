<?php
/**
 * PHP Built-in Server Router
 */

// Get the requested URI
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Build the file path
$filepath = __DIR__ . $uri;

// If requesting a directory, try index.php
if (is_dir($filepath)) {
    $filepath = rtrim($filepath, '/') . '/index.php';
}

// If the file exists
if (file_exists($filepath)) {
    // For PHP files, execute them
    if (strtolower(pathinfo($filepath, PATHINFO_EXTENSION)) === 'php') {
        // Change to the file's directory
        chdir(dirname($filepath));
        // Execute the PHP file
        include $filepath;
        return true;
    }
    // For non-PHP files, let the server handle them
    return false;
}

// 404
http_response_code(404);
echo "404 Not Found";
return true;
