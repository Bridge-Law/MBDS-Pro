<?php
/**
 * Database Functions
 * MBDS Calculator System
 */

require_once 'config.php';

// Global PDO connection
$pdo = null;

/**
 * Get PDO database connection
 */
function getConnection() {
    global $pdo;

    if ($pdo !== null) {
        return $pdo;
    }

    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        return $pdo;
    } catch (PDOException $e) {
        error_log("Database connection failed: " . $e->getMessage());
        die("Database connection failed. Please check your configuration.");
    }
}

/**
 * Execute a query and return all results
 */
function dbQuery($sql, $params = []) {
    try {
        $pdo = getConnection();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    } catch (PDOException $e) {
        error_log("Query failed: " . $e->getMessage() . " SQL: " . $sql);
        return false;
    }
}

/**
 * Execute a query and return single result
 */
function dbQueryOne($sql, $params = []) {
    try {
        $pdo = getConnection();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetch();
    } catch (PDOException $e) {
        error_log("Query failed: " . $e->getMessage() . " SQL: " . $sql);
        return false;
    }
}

/**
 * Execute an INSERT, UPDATE, or DELETE query
 */
function dbExecute($sql, $params = []) {
    try {
        $pdo = getConnection();
        $stmt = $pdo->prepare($sql);
        return $stmt->execute($params);
    } catch (PDOException $e) {
        error_log("Execute failed: " . $e->getMessage() . " SQL: " . $sql);
        return false;
    }
}

/**
 * Get last insert ID
 */
function dbLastInsertId() {
    $pdo = getConnection();
    return $pdo->lastInsertId();
}

/**
 * Begin transaction
 */
function dbBeginTransaction() {
    $pdo = getConnection();
    return $pdo->beginTransaction();
}

/**
 * Commit transaction
 */
function dbCommit() {
    $pdo = getConnection();
    return $pdo->commit();
}

/**
 * Rollback transaction
 */
function dbRollback() {
    $pdo = getConnection();
    return $pdo->rollBack();
}

/**
 * Check if database connection is working
 */
function dbCheck() {
    try {
        $pdo = getConnection();
        $stmt = $pdo->query("SELECT 1");
        return $stmt !== false;
    } catch (PDOException $e) {
        return false;
    }
}
