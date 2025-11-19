<?php
/**
 * Medical Records Request Tracker API
 * Handles CRUD operations for medical records requests
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header('Content-Type: application/json');
requireLogin();

$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : 'list';

try {
    switch ($action) {
        case 'list':
            // Get all requests for a case
            $caseId = isset($_GET['case_id']) ? intval($_GET['case_id']) : 0;
            if ($caseId <= 0) {
                errorResponse('Invalid case ID', 400);
            }

            $sql = "SELECT * FROM medical_records_requests WHERE case_id = ? ORDER BY date_requested DESC";
            $requests = dbQuery($sql, [$caseId]);

            successResponse(is_array($requests) ? $requests : []);
            break;

        case 'get':
            // Get single request
            $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
            if ($id <= 0) {
                errorResponse('Invalid request ID', 400);
            }

            $sql = "SELECT * FROM medical_records_requests WHERE id = ?";
            $request = dbQueryOne($sql, [$id]);

            if (!$request) {
                errorResponse('Request not found', 404);
            }

            successResponse($request);
            break;

        case 'stats':
            // Get statistics for a case
            $caseId = isset($_GET['case_id']) ? intval($_GET['case_id']) : 0;
            if ($caseId <= 0) {
                errorResponse('Invalid case ID', 400);
            }

            $sql = "SELECT
                        COUNT(*) as total,
                        SUM(CASE WHEN status = 'requested' THEN 1 ELSE 0 END) as requested,
                        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                        SUM(CASE WHEN status = 'followup' THEN 1 ELSE 0 END) as followup,
                        SUM(CASE WHEN status = 'received' THEN 1 ELSE 0 END) as received
                    FROM medical_records_requests
                    WHERE case_id = ?";

            $stats = dbQueryOne($sql, [$caseId]);
            successResponse($stats);
            break;

        case 'create':
            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $required = ['case_id', 'provider_name', 'date_requested'];
            $errors = validateRequired($data, $required);
            if (!empty($errors)) {
                errorResponse('Validation failed', 400, $errors);
            }

            // Max length checks
            $lenErrors = validateMaxLength($data, [
                'provider_name' => 255,
                'phone' => 50,
                'fax' => 50,
                'email' => 255
            ]);
            if (!empty($lenErrors)) {
                errorResponse('Validation failed', 400, $lenErrors);
            }

            $sql = "INSERT INTO medical_records_requests
                    (case_id, provider_name, phone, fax, email, address,
                     date_requested, date_paid, date_received, reminder_date, amount_paid,
                     status, notes, created_by)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $params = [
                $data['case_id'],
                $data['provider_name'],
                $data['phone'] ?? null,
                $data['fax'] ?? null,
                $data['email'] ?? null,
                $data['address'] ?? null,
                $data['date_requested'],
                $data['date_paid'] ?? null,
                $data['date_received'] ?? null,
                $data['reminder_date'] ?? null,
                $data['amount_paid'] ?? 0.00,
                $data['status'] ?? 'requested',
                $data['notes'] ?? null,
                $_SESSION['user_id']
            ];

            if (dbExecute($sql, $params)) {
                $newId = dbLastInsertId();
                successResponse(['id' => $newId], 'Request created successfully');
            } else {
                errorResponse('Failed to create request', 500);
            }
            break;

        case 'update':
            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $id = isset($data['id']) ? intval($data['id']) : 0;
            if ($id <= 0) {
                errorResponse('Invalid request ID', 400);
            }

            $lenErrors = validateMaxLength($data, [
                'provider_name' => 255,
                'phone' => 50,
                'fax' => 50,
                'email' => 255
            ]);
            if (!empty($lenErrors)) {
                errorResponse('Validation failed', 400, $lenErrors);
            }

            $sql = "UPDATE medical_records_requests
                    SET provider_name = ?, phone = ?, fax = ?, email = ?, address = ?,
                        date_requested = ?, date_paid = ?, date_received = ?, reminder_date = ?,
                        amount_paid = ?, status = ?, notes = ?
                    WHERE id = ?";

            $params = [
                $data['provider_name'] ?? null,
                $data['phone'] ?? null,
                $data['fax'] ?? null,
                $data['email'] ?? null,
                $data['address'] ?? null,
                $data['date_requested'] ?? null,
                $data['date_paid'] ?? null,
                $data['date_received'] ?? null,
                $data['reminder_date'] ?? null,
                $data['amount_paid'] ?? 0.00,
                $data['status'] ?? 'requested',
                $data['notes'] ?? null,
                $id
            ];

            if (dbExecute($sql, $params)) {
                successResponse([], 'Request updated successfully');
            } else {
                errorResponse('Failed to update request', 500);
            }
            break;

        case 'updateStatus':
            // Update status only (for drag and drop)
            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $id = isset($data['id']) ? intval($data['id']) : 0;
            $status = isset($data['status']) ? $data['status'] : '';

            if ($id <= 0) {
                errorResponse('Invalid request ID', 400);
            }

            if (!in_array($status, ['requested', 'pending', 'followup', 'received'])) {
                errorResponse('Invalid status', 400);
            }

            $sql = "UPDATE medical_records_requests SET status = ? WHERE id = ?";

            if (dbExecute($sql, [$status, $id])) {
                successResponse([], 'Status updated successfully');
            } else {
                errorResponse('Failed to update status', 500);
            }
            break;

        case 'delete':
            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $id = isset($data['id']) ? intval($data['id']) : 0;
            if ($id <= 0) {
                errorResponse('Invalid request ID', 400);
            }

            $sql = "DELETE FROM medical_records_requests WHERE id = ?";

            if (dbExecute($sql, [$id])) {
                successResponse([], 'Request deleted successfully');
            } else {
                errorResponse('Failed to delete request', 500);
            }
            break;

        default:
            errorResponse('Invalid action', 400);
    }

} catch (Exception $e) {
    error_log('Medical Records API error: ' . $e->getMessage());
    errorResponse('Server error', 500);
}
?>
