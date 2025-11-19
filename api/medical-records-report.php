<?php
/**
 * Medical Records Management Report API
 * Provides cross-case analytics and management data
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header('Content-Type: application/json');
requireLogin();

$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : 'overview';

try {
    switch ($action) {
        case 'overview':
            // Get all cases with medical records statistics
            $sql = "SELECT
                        c.id as case_id,
                        c.case_name,
                        c.case_number,
                        c.status as case_status,
                        COUNT(mrr.id) as total_requests,
                        SUM(CASE WHEN mrr.status = 'requested' THEN 1 ELSE 0 END) as requested,
                        SUM(CASE WHEN mrr.status = 'pending' THEN 1 ELSE 0 END) as pending,
                        SUM(CASE WHEN mrr.status = 'followup' THEN 1 ELSE 0 END) as followup,
                        SUM(CASE WHEN mrr.status = 'received' THEN 1 ELSE 0 END) as received,
                        SUM(CASE WHEN mrr.status != 'received' AND DATEDIFF(CURDATE(), mrr.date_requested) > 30 THEN 1 ELSE 0 END) as urgent_30plus,
                        SUM(CASE WHEN mrr.status != 'received' AND DATEDIFF(CURDATE(), mrr.date_requested) > 14 THEN 1 ELSE 0 END) as overdue_14plus,
                        SUM(CASE WHEN mrr.status != 'received' AND DATEDIFF(CURDATE(), mrr.date_requested) > 7 THEN 1 ELSE 0 END) as overdue_7plus,
                        MAX(CASE WHEN mrr.status != 'received' THEN DATEDIFF(CURDATE(), mrr.date_requested) ELSE 0 END) as oldest_wait_days
                    FROM cases c
                    LEFT JOIN medical_records_requests mrr ON c.id = mrr.case_id
                    WHERE c.status IN ('open', 'active', 'pending')
                    GROUP BY c.id, c.case_name, c.case_number, c.status
                    HAVING total_requests > 0
                    ORDER BY urgent_30plus DESC, overdue_14plus DESC, oldest_wait_days DESC";

            $cases = dbQuery($sql);

            // Calculate global statistics
            $globalStats = [
                'total_cases' => 0,
                'total_requests' => 0,
                'urgent_cases' => 0,
                'overdue_cases' => 0,
                'completion_rate' => 0,
                'avg_days_waiting' => 0
            ];

            $totalActiveRequests = 0;
            $totalReceivedRequests = 0;

            foreach ($cases as $case) {
                $globalStats['total_cases']++;
                $globalStats['total_requests'] += $case['total_requests'];
                $totalReceivedRequests += $case['received'];
                $totalActiveRequests += ($case['total_requests'] - $case['received']);

                if ($case['urgent_30plus'] > 0) {
                    $globalStats['urgent_cases']++;
                }
                if ($case['overdue_14plus'] > 0) {
                    $globalStats['overdue_cases']++;
                }
            }

            if ($globalStats['total_requests'] > 0) {
                $globalStats['completion_rate'] = round(($totalReceivedRequests / $globalStats['total_requests']) * 100);
            }

            successResponse([
                'cases' => is_array($cases) ? $cases : [],
                'stats' => $globalStats
            ]);
            break;

        case 'all_requests':
            // Get all requests across all cases
            $sql = "SELECT
                        mrr.*,
                        c.case_name,
                        c.case_number,
                        DATEDIFF(CURDATE(), mrr.date_requested) as days_waiting
                    FROM medical_records_requests mrr
                    INNER JOIN cases c ON mrr.case_id = c.id
                    WHERE c.status IN ('open', 'active', 'pending')
                    ORDER BY days_waiting DESC, mrr.date_requested ASC";

            $requests = dbQuery($sql);
            successResponse(is_array($requests) ? $requests : []);
            break;

        case 'provider_analytics':
            // Get provider response time analytics
            $sql = "SELECT
                        provider_name,
                        COUNT(*) as total_requests,
                        SUM(CASE WHEN status = 'received' THEN 1 ELSE 0 END) as completed,
                        AVG(CASE
                            WHEN status = 'received' AND date_received IS NOT NULL
                            THEN DATEDIFF(date_received, date_requested)
                            ELSE NULL
                        END) as avg_turnaround_days,
                        MIN(CASE
                            WHEN status = 'received' AND date_received IS NOT NULL
                            THEN DATEDIFF(date_received, date_requested)
                            ELSE NULL
                        END) as min_turnaround_days,
                        MAX(CASE
                            WHEN status = 'received' AND date_received IS NOT NULL
                            THEN DATEDIFF(date_received, date_requested)
                            ELSE NULL
                        END) as max_turnaround_days
                    FROM medical_records_requests mrr
                    INNER JOIN cases c ON mrr.case_id = c.id
                    WHERE c.status IN ('open', 'active', 'pending')
                    GROUP BY provider_name
                    HAVING total_requests >= 2
                    ORDER BY avg_turnaround_days DESC";

            $providers = dbQuery($sql);
            successResponse(is_array($providers) ? $providers : []);
            break;

        case 'calendar':
            // Get requests for calendar view (follow-ups needed)
            $month = isset($_GET['month']) ? intval($_GET['month']) : date('n');
            $year = isset($_GET['year']) ? intval($_GET['year']) : date('Y');

            $sql = "SELECT
                        mrr.id,
                        mrr.case_id,
                        mrr.provider_name,
                        mrr.status,
                        mrr.date_requested,
                        c.case_name,
                        DATEDIFF(CURDATE(), mrr.date_requested) as days_waiting
                    FROM medical_records_requests mrr
                    INNER JOIN cases c ON mrr.case_id = c.id
                    WHERE c.status IN ('open', 'active', 'pending')
                        AND mrr.status != 'received'
                        AND MONTH(mrr.date_requested) = ?
                        AND YEAR(mrr.date_requested) = ?
                    ORDER BY mrr.date_requested ASC";

            $events = dbQuery($sql, [$month, $year]);
            successResponse(is_array($events) ? $events : []);
            break;

        case 'bulk_update':
            // Bulk update status for multiple requests
            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $requestIds = isset($data['request_ids']) ? $data['request_ids'] : [];
            $newStatus = isset($data['status']) ? $data['status'] : '';

            if (empty($requestIds) || !in_array($newStatus, ['requested', 'pending', 'followup', 'received'])) {
                errorResponse('Invalid parameters', 400);
            }

            $placeholders = implode(',', array_fill(0, count($requestIds), '?'));
            $sql = "UPDATE medical_records_requests SET status = ? WHERE id IN ($placeholders)";

            $params = array_merge([$newStatus], $requestIds);

            if (dbExecute($sql, $params)) {
                successResponse(['updated' => count($requestIds)], 'Bulk update successful');
            } else {
                errorResponse('Failed to update requests', 500);
            }
            break;

        default:
            errorResponse('Invalid action', 400);
    }

} catch (Exception $e) {
    error_log('Medical Records Report API error: ' . $e->getMessage());
    errorResponse('Server error', 500);
}
?>
