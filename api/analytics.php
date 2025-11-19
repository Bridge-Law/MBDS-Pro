<?php
/**
 * Analytics API
 * MBDS Calculator System
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header('Content-Type: application/json');

requireLogin();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Handle get overview statistics
if ($action === 'overview' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    // Only admin/manager can view overall analytics
    if ($role !== 'admin' && $role !== 'manager') {
        errorResponse('You do not have permission to view analytics', 403);
    }

    // Build WHERE clause based on role and parameterize user filter
    if ($role === 'admin') {
        $whereClause = '1=1';
        $params = [];
    } else {
        $whereClause = '(c.assigned_to = ? OR c.created_by = ?)';
        $params = [$userId, $userId];
    }

    // Total cases
    $totalCasesSql = "SELECT COUNT(*) as total FROM cases c WHERE $whereClause";
    $totalCases = dbQueryOne($totalCasesSql, $params)['total'];

    // Cases this month
    $thisMonthSql = "SELECT COUNT(*) as total FROM cases c
                     WHERE $whereClause
                     AND MONTH(c.created_at) = MONTH(CURRENT_DATE())
                     AND YEAR(c.created_at) = YEAR(CURRENT_DATE())";
    $thisMonth = dbQueryOne($thisMonthSql, $params)['total'];

    // Total settlement, fees, net (from drafts with calculations)
    $financialSql = "SELECT
                        COALESCE(SUM(JSON_EXTRACT(d.data, '$.total_settlement')), 0) as total_settlement,
                        COALESCE(SUM(JSON_EXTRACT(d.data, '$.attorney_fees')), 0) as attorney_fees,
                        COALESCE(SUM(JSON_EXTRACT(d.data, '$.net_to_client')), 0) as net_to_client,
                        COUNT(DISTINCT d.case_id) as cases_with_data
                    FROM drafts d
                    INNER JOIN cases c ON d.case_id = c.id
                    WHERE $whereClause AND d.data IS NOT NULL";

    $financial = dbQueryOne($financialSql, $params);

    $totalSettlement = floatval($financial['total_settlement'] ?? 0);
    $attorneyFees = floatval($financial['attorney_fees'] ?? 0);
    $netToClient = floatval($financial['net_to_client'] ?? 0);
    $casesWithData = intval($financial['cases_with_data'] ?? 0);

    $avgSettlement = $casesWithData > 0 ? $totalSettlement / $casesWithData : 0;

    successResponse([
        'total_cases' => $totalCases,
        'this_month' => $thisMonth,
        'total_settlement' => $totalSettlement,
        'attorney_fees' => $attorneyFees,
        'net_to_client' => $netToClient,
        'avg_settlement' => $avgSettlement
    ]);
}

// Handle get monthly performance
else if ($action === 'monthly' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    // Only admin/manager can view monthly analytics
    if ($role !== 'admin' && $role !== 'manager') {
        errorResponse('You do not have permission to view analytics', 403);
    }

    if ($role === 'admin') {
        $whereClause = '1=1';
        $params = [];
    } else {
        $whereClause = '(c.assigned_to = ? OR c.created_by = ?)';
        $params = [$userId, $userId];
    }

    $sql = "SELECT
                DATE_FORMAT(c.created_at, '%b %Y') as month,
                DATE_FORMAT(c.created_at, '%Y-%m') as sort_month,
                COUNT(c.id) as case_count,
                COALESCE(SUM(JSON_EXTRACT(d.data, '$.total_settlement')), 0) as monthly_total
            FROM cases c
            LEFT JOIN drafts d ON c.id = d.case_id
            WHERE $whereClause
            GROUP BY DATE_FORMAT(c.created_at, '%Y-%m')
            ORDER BY sort_month DESC
            LIMIT 6";

    $monthlyData = dbQuery($sql, $params);

    // Reverse to show oldest first
    $monthlyData = array_reverse($monthlyData);

    successResponse(['monthly' => $monthlyData]);
}

// Handle get staff performance
else if ($action === 'staff' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    if ($role !== 'admin') {
        // Non-admins can only see their own performance
        $sql = "SELECT
                    u.id,
                    u.full_name,
                    COUNT(c.id) as case_count,
                    COALESCE(SUM(JSON_EXTRACT(d.data, '$.total_settlement')), 0) as total_value
                FROM users u
                LEFT JOIN cases c ON (c.assigned_to = u.id OR c.created_by = u.id)
                LEFT JOIN drafts d ON c.id = d.case_id
                WHERE u.id = ?
                GROUP BY u.id";

        $staff = dbQuery($sql, [$userId]);
    } else {
        // Admins see all staff
        $sql = "SELECT
                    u.id,
                    u.full_name,
                    COUNT(c.id) as case_count,
                    COALESCE(SUM(JSON_EXTRACT(d.data, '$.total_settlement')), 0) as total_value
                FROM users u
                LEFT JOIN cases c ON (c.assigned_to = u.id OR c.created_by = u.id)
                LEFT JOIN drafts d ON c.id = d.case_id
                WHERE u.role IN ('admin', 'manager', 'staff')
                GROUP BY u.id
                ORDER BY total_value DESC";

        $staff = dbQuery($sql);
    }

    // Calculate percentages
    $maxValue = 0;
    foreach ($staff as $s) {
        if (floatval($s['total_value']) > $maxValue) {
            $maxValue = floatval($s['total_value']);
        }
    }

    foreach ($staff as &$s) {
        $s['percentage'] = $maxValue > 0 ? (floatval($s['total_value']) / $maxValue) * 100 : 0;
    }

    successResponse(['staff' => $staff]);
}

// Handle get top cases
else if ($action === 'top-cases' && $method === 'GET') {
    $userId = getCurrentUserId();
    $role = getCurrentUserRole();

    // Only admin/manager can view top cases across organization
    if ($role !== 'admin' && $role !== 'manager') {
        errorResponse('You do not have permission to view analytics', 403);
    }

    if ($role === 'admin') {
        $whereClause = '1=1';
        $params = [];
    } else {
        $whereClause = '(c.assigned_to = ? OR c.created_by = ?)';
        $params = [$userId, $userId];
    }

    $sql = "SELECT
                c.id,
                c.case_number,
                c.client_name,
                u.full_name as assigned_to_name,
                COALESCE(JSON_EXTRACT(d.data, '$.total_settlement'), 0) as total_value,
                COALESCE(JSON_EXTRACT(d.data, '$.net_to_client'), 0) as net_value
            FROM cases c
            LEFT JOIN users u ON c.assigned_to = u.id
            LEFT JOIN drafts d ON c.id = d.case_id
            WHERE $whereClause AND JSON_EXTRACT(d.data, '$.total_settlement') IS NOT NULL
            ORDER BY total_value DESC
            LIMIT 5";

    $topCases = dbQuery($sql, $params);

    successResponse(['top_cases' => $topCases]);
}

else {
    errorResponse('Invalid action or method', 400);
}
