<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header_remove('Content-Type');
requireLogin();

$currentUser = getCurrentUser();

// Get case_id from URL
$caseId = isset($_GET['case_id']) ? intval($_GET['case_id']) : 0;
if ($caseId <= 0) {
    header('Location: dashboard.php');
    exit;
}

// Get case info
$sql = "SELECT * FROM cases WHERE id = ?";
$case = dbQueryOne($sql, [$caseId]);
if (!$case) {
    header('Location: dashboard.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Medical Records Tracker - <?php echo htmlspecialchars($case['case_name']); ?></title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/dashboard-modern.css?v=<?php echo time(); ?>"></link>
    <link href="../css/forms.css?v=<?php echo time(); ?>" rel="stylesheet">
    <style>
        /* Kanban Board Styles */
        .kanban-board {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 6px;
            margin-top: 20px;
            width: 100%;
            overflow-x: auto;
        }

        .kanban-column {
            background: white;
            border-radius: 12px;
            padding: 10px;
            min-height: 500px;
            min-width: 180px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }

        .column-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 16px;
            border-bottom: 3px solid #e2e8f0;
        }

        .column-title {
            font-size: 1rem;
            font-weight: 700;
            color: #0f172a;
        }

        .column-count {
            background: #3b82f6;
            color: white;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.85rem;
            font-weight: 700;
            min-width: 32px;
            text-align: center;
        }

        .kanban-column.requested .column-count {
            background: #8b5cf6;
        }

        .kanban-column.pending .column-count {
            background: #f59e0b;
        }

        .kanban-column.followup .column-count {
            background: #ef4444;
        }

        .kanban-column.received .column-count {
            background: #10b981;
        }

        .kanban-card {
            background: #f8fafc;
            padding: 14px;
            border-radius: 10px;
            margin-bottom: 12px;
            border-left: 4px solid #3b82f6;
            cursor: grab;
            transition: all 0.2s;
            position: relative;
        }

        .kanban-card:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.12);
            transform: translateY(-2px);
        }

        .kanban-card.dragging {
            opacity: 0.5;
        }

        .card-header-row {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 8px;
        }

        .card-menu-btn {
            font-size: 1.2rem;
            color: #94a3b8;
            cursor: pointer;
            padding: 0 4px;
            line-height: 1;
            user-select: none;
            transition: color 0.2s;
        }

        .card-menu-btn:hover {
            color: #475569;
        }

        .card-dropdown-menu {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            padding: 4px 0;
            min-width: 140px;
        }

        .card-dropdown-menu .menu-item {
            width: 100%;
            padding: 8px 12px;
            border: none;
            background: none;
            text-align: left;
            cursor: pointer;
            font-size: 0.875rem;
            color: #1e293b;
            transition: background 0.2s;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .card-dropdown-menu .menu-item:hover {
            background: #f1f5f9;
        }

        .kanban-column.requested .kanban-card {
            border-left-color: #8b5cf6;
        }

        .kanban-column.pending .kanban-card {
            border-left-color: #f59e0b;
        }

        .kanban-column.followup .kanban-card {
            border-left-color: #ef4444;
        }

        .kanban-column.received .kanban-card {
            border-left-color: #10b981;
        }

        .card-provider-name {
            font-weight: 700;
            color: #0f172a;
            font-size: 1.05rem;
            margin-bottom: 0;
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
        }

        .reminder-icon {
            font-size: 1rem;
            opacity: 0.7;
            animation: pulse 2s infinite;
        }

        .reminder-icon.due {
            opacity: 1;
            color: #dc2626;
            animation: shake 0.5s infinite;
        }

        @keyframes pulse {
            0%, 100% { opacity: 0.7; }
            50% { opacity: 1; }
        }

        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-2px); }
            75% { transform: translateX(2px); }
        }

        .card-date {
            font-size: 0.9rem;
            color: #64748b;
            margin-bottom: 12px;
        }

        .card-contacts {
            display: flex;
            gap: 6px;
            margin-bottom: 12px;
        }

        .contact-btn {
            flex: 1;
            padding: 8px 6px;
            background: white;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            color: #475569;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
        }

        .contact-btn:hover {
            background: #f1f5f9;
            border-color: #94a3b8;
            color: #1e293b;
        }

        .card-info {
            margin-bottom: 12px;
        }

        .info-row {
            display: flex;
            justify-content: space-between;
            font-size: 0.85rem;
            margin-bottom: 6px;
        }

        .info-label {
            color: #64748b;
        }

        .info-value {
            font-weight: 600;
            color: #1e293b;
        }

        .card-contacts {
            display: flex;
            gap: 6px;
            margin-bottom: 12px;
        }

        .contact-btn {
            flex: 1;
            padding: 8px;
            background: white;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
        }

        .contact-btn:hover {
            background: #f1f5f9;
            border-color: #94a3b8;
        }

        .card-actions {
            display: flex;
            gap: 6px;
        }

        .card-action-btn {
            flex: 1;
            padding: 8px;
            border: none;
            border-radius: 6px;
            font-weight: 600;
            font-size: 0.85rem;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-followup {
            background: #fbbf24;
            color: #78350f;
        }

        .btn-received {
            background: #10b981;
            color: white;
        }

        .btn-edit {
            background: #3b82f6;
            color: white;
        }

        .btn-view-records {
            background: #3b82f6;
            color: white;
        }

        .add-request-btn {
            width: 100%;
            padding: 12px;
            margin-top: 12px;
            background: transparent;
            border: 2px dashed #cbd5e1;
            border-radius: 8px;
            color: #64748b;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
        }

        .add-request-btn:hover {
            border-color: #3b82f6;
            color: #3b82f6;
            background: #eff6ff;
        }

        .stats-bar {
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 6px;
            margin-bottom: 20px;
            width: 100%;
        }

        .stat-card {
            background: white;
            padding: 14px 10px;
            border-radius: 10px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
            text-align: center;
            min-width: 90px;
        }

        .stat-card.total { border-top: 4px solid #3b82f6; }
        .stat-card.requested { border-top: 4px solid #8b5cf6; }
        .stat-card.pending { border-top: 4px solid #f59e0b; }
        .stat-card.followup { border-top: 4px solid #ef4444; }
        .stat-card.received { border-top: 4px solid #10b981; }

        .stat-number {
            font-size: 1.5rem;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 4px;
        }

        .stat-label {
            font-size: 0.65rem;
            color: #64748b;
            font-weight: 600;
            text-transform: uppercase;
            line-height: 1.1;
        }

        .page-header {
            background: white;
            padding: 30px;
            border-radius: 12px;
            margin-bottom: 30px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }

        .page-title {
            font-size: 1.9rem;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 10px;
        }

        .page-subtitle {
            font-size: 1.05rem;
            color: #475569;
        }

        .toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }

        .empty-column {
            text-align: center;
            padding: 40px 20px;
            color: #94a3b8;
            font-style: italic;
        }

        /* Summary Sidebar */
        .summary-sidebar {
            position: fixed;
            left: 396px;
            top: 0;
            width: 280px;
            height: 100vh;
            background: #ffffff;
            border-right: 1px solid #e2e8f0;
            overflow-y: auto;
            z-index: 999;
            color: #1e293b;
            box-shadow: 2px 0 8px rgba(0,0,0,0.05);
            border-radius: 0;
        }

        .summary-sidebar::-webkit-scrollbar {
            width: 6px;
        }

        .summary-sidebar::-webkit-scrollbar-track {
            background: #f1f5f9;
        }

        .summary-sidebar::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 3px;
        }

        .summary-header {
            padding-bottom: 20px;
            border-bottom: 1px solid #e2e8f0;
            margin-bottom: 25px;
            background: #f8fafc;
            padding: 20px;
            margin: 0;
            margin-bottom: 25px;
        }

        .summary-header h5 {
            color: #0f172a !important;
            font-size: 1.3rem !important;
            font-weight: 700 !important;
        }

        .summary-header p {
            color: #64748b !important;
            font-size: 1rem !important;
        }

        body {
            background: #f8fafc;
        }

        /* Medical Records Main Content */
        .medical-records-main {
            margin-left: 384px;
            margin-right: 0;
        }

        .stats-bar,
        .kanban-board {
            max-width: 100% !important;
            overflow-x: auto;
        }

        /* Sidebar Styles */
        .sidebar-section {
            margin-bottom: 25px;
        }

        .sidebar-section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
            user-select: none;
            padding: 8px 0;
            margin-bottom: 12px;
        }

        .sidebar-section-title {
            font-size: 0.9rem;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 1px;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .toggle-icon {
            font-size: 0.95rem;
            color: #64748b;
            transition: transform 0.3s;
        }

        .toggle-icon.collapsed {
            transform: rotate(-90deg);
        }

        .sidebar-section-content {
            overflow: hidden;
            transition: max-height 0.3s ease-out;
        }

        .sidebar-section-content.collapsed {
            max-height: 0 !important;
        }

        .sidebar-divider {
            height: 1px;
            background: #e2e8f0;
            margin: 20px 0;
        }

        /* Summary Grid */
        .summary-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-bottom: 15px;
        }

        .summary-item {
            background: #f8fafc;
            padding: 12px;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
        }

        .summary-label {
            font-size: 0.825rem;
            color: #64748b;
            text-transform: uppercase;
            margin-bottom: 4px;
            font-weight: 600;
        }

        .summary-value {
            font-size: 1.325rem;
            font-weight: 700;
            color: #0f172a;
        }

        .summary-value.amber {
            color: #f39c12;
        }

        .summary-full {
            grid-column: 1 / -1;
        }

        .completion-bar {
            width: 100%;
            height: 6px;
            background: #e2e8f0;
            border-radius: 3px;
            margin-top: 6px;
            overflow: hidden;
        }

        .completion-fill {
            height: 100%;
            background: #10b981;
            transition: width 0.3s;
        }

        .sidebar-stat-item {
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
            font-size: 0.95rem;
            color: #475569;
        }

        .status-dot {
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-right: 8px;
        }

        .status-dot.purple { background: #9b59b6; }
        .status-dot.amber { background: #f39c12; }
        .status-dot.red { background: #ef4444; }
        .status-dot.green { background: #27ae60; }

        .sidebar-filter-btn {
            width: 100%;
            padding: 8px 12px;
            margin-bottom: 8px;
            background: white;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            color: #475569;
            text-align: left;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .sidebar-filter-btn:hover {
            background: #f1f5f9;
            border-color: #94a3b8;
        }

        .sidebar-filter-btn.active {
            background: #3b82f6;
            color: white;
            border-color: #3b82f6;
        }

        .sidebar-activity-item {
            padding: 10px 0;
            border-bottom: 1px solid #f1f5f9;
            font-size: 0.8rem;
        }

        .sidebar-activity-item:last-child {
            border-bottom: none;
        }

        .activity-provider {
            font-weight: 600;
            color: #0f172a;
            margin-bottom: 4px;
        }

        .activity-status {
            font-size: 0.75rem;
            color: #64748b;
        }

        .activity-time {
            font-size: 0.7rem;
            color: #94a3b8;
            margin-top: 4px;
        }

        .status-badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 0.7rem;
            font-weight: 600;
            text-transform: uppercase;
        }

        .status-badge.requested {
            background: #ede9fe;
            color: #7c3aed;
        }

        .status-badge.pending {
            background: #fef3c7;
            color: #d97706;
        }

        .status-badge.followup {
            background: #fee2e2;
            color: #dc2626;
        }

        .status-badge.received {
            background: #d1fae5;
            color: #059669;
        }

        .sidebar-provider-list {
            max-height: 200px;
            overflow-y: auto;
            margin-top: 8px;
        }

        .sidebar-provider-item {
            padding: 6px 0;
            font-size: 0.8rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: #475569;
        }

        .sidebar-provider-name {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            margin-right: 8px;
        }

        .sidebar-provider-days {
            font-size: 0.75rem;
            color: #94a3b8;
            white-space: nowrap;
        }

        .sidebar-empty {
            font-size: 1rem;
            color: #94a3b8;
            font-style: italic;
            text-align: center;
            padding: 20px 0;
        }

        /* Priority Tasks */
        .priority-task {
            background: #fef2f2;
            border-left: 3px solid #ef4444;
            padding: 12px;
            margin-bottom: 10px;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s;
            border: 1px solid #fee2e2;
        }

        .priority-task:hover {
            background: #fee2e2;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .priority-task.warning {
            background: #fffbeb;
            border-left-color: #f59e0b;
            border-color: #fef3c7;
        }

        .priority-task.warning:hover {
            background: #fef3c7;
        }

        .task-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 6px;
        }

        .task-title {
            font-size: 1.0125rem;
            font-weight: 600;
            color: #0f172a;
        }

        .task-days {
            font-size: 0.8875rem;
            color: #64748b;
        }

        .task-action {
            font-size: 0.8875rem;
            color: #475569;
        }

        .view-all-btn {
            width: 100%;
            padding: 8px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            color: #475569;
            font-size: 0.8875rem;
            text-align: center;
            border-radius: 4px;
            cursor: pointer;
            margin-top: 10px;
            transition: all 0.2s;
        }

        .view-all-btn:hover {
            background: #e2e8f0;
            border-color: #cbd5e1;
        }

        /* Action Buttons */
        .sidebar-action-btn {
            width: 100%;
            padding: 10px 12px;
            margin-bottom: 8px;
            border: none;
            border-radius: 6px;
            font-size: 0.95rem;
            font-weight: 500;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s;
        }

        .sidebar-action-btn.primary {
            background: #3b82f6;
            color: white;
            border: 1px solid #3b82f6;
        }

        .sidebar-action-btn.primary:hover {
            background: #2563eb;
            box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
        }

        .sidebar-action-btn.secondary {
            background: #f8fafc;
            color: #475569;
            border: 1px solid #e2e8f0;
        }

        .sidebar-action-btn.secondary:hover {
            background: #e2e8f0;
            border-color: #cbd5e1;
        }

        /* Filter Items */
        .filter-group {
            margin-bottom: 15px;
        }

        .filter-group-title {
            font-size: 0.825rem;
            color: #64748b;
            text-transform: uppercase;
            margin-bottom: 8px;
            font-weight: 600;
        }

        .filter-item {
            display: flex;
            align-items: center;
            padding: 8px 10px;
            margin-bottom: 4px;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s;
            font-size: 0.95rem;
            color: #475569;
            background: #ffffff;
            border: 1px solid transparent;
        }

        .filter-item:hover {
            background: #f8fafc;
            border-color: #e2e8f0;
        }

        .filter-item.active {
            background: #dbeafe;
            color: #2563eb;
            border-color: #93c5fd;
        }

        .filter-checkbox {
            width: 16px;
            height: 16px;
            border: 2px solid #cbd5e1;
            border-radius: 3px;
            margin-right: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
            flex-shrink: 0;
        }

        .filter-item.active .filter-checkbox {
            background: #3b82f6;
            border-color: #3b82f6;
        }

        .filter-checkbox::after {
            content: '✓';
            color: white;
            font-size: 0.8875rem;
            font-weight: bold;
            opacity: 0;
            transition: opacity 0.2s;
        }

        .filter-item.active .filter-checkbox::after {
            opacity: 1;
        }

        .filter-label {
            flex: 1;
        }

        .filter-count {
            font-size: 0.8875rem;
            color: #64748b;
            background: #f1f5f9;
            padding: 2px 8px;
            border-radius: 10px;
            margin-left: 8px;
        }

        /* Alert Items */
        .alert-item {
            padding: 10px 12px;
            margin-bottom: 8px;
            background: #fef2f2;
            border-left: 3px solid #ef4444;
            border-radius: 4px;
            font-size: 0.95rem;
            color: #0f172a;
            cursor: pointer;
            transition: all 0.2s;
            border: 1px solid #fee2e2;
        }

        .alert-item:hover {
            background: #fee2e2;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .alert-item.warning {
            background: #fffbeb;
            border-left-color: #f59e0b;
            border-color: #fef3c7;
        }

        .alert-item.warning:hover {
            background: #fef3c7;
        }

        .alert-item.info {
            background: #eff6ff;
            border-left-color: #3b82f6;
            border-color: #dbeafe;
        }

        .alert-item.info:hover {
            background: #dbeafe;
        }

        /* Template Items */
        .template-group {
            margin-bottom: 15px;
        }

        .template-group-title {
            font-size: 0.8875rem;
            color: #64748b;
            font-weight: 600;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .template-item {
            padding: 8px 12px;
            margin-bottom: 4px;
            background: #f8fafc;
            border-radius: 4px;
            font-size: 0.95rem;
            color: #475569;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border: 1px solid #e2e8f0;
        }

        .template-item:hover {
            background: #e2e8f0;
            border-color: #cbd5e1;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .template-item::after {
            content: '→';
            font-size: 1.075rem;
            color: #64748b;
            opacity: 0;
            transition: opacity 0.2s;
        }

        .template-item:hover::after {
            opacity: 1;
        }

        .provider-group {
            margin-bottom: 16px;
        }

        .provider-group-header {
            font-size: 0.75rem;
            font-weight: 700;
            color: #475569;
            text-transform: uppercase;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .provider-group-badge {
            display: inline-block;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            font-size: 0.7rem;
            font-weight: 700;
            color: white;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .provider-group-badge.requested {
            background: #8b5cf6;
        }

        .provider-group-badge.pending {
            background: #f59e0b;
        }

        .provider-group-badge.followup {
            background: #ef4444;
        }

        .provider-group-badge.received {
            background: #10b981;
        }

        .provider-group-item {
            padding: 6px 8px;
            margin-bottom: 4px;
            background: #f8fafc;
            border-radius: 6px;
            font-size: 0.8rem;
            color: #1e293b;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .provider-group-item:hover {
            background: #e2e8f0;
            transform: translateX(2px);
        }

        .provider-group-item .provider-name {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            margin-right: 8px;
        }

        .provider-group-item .provider-days {
            font-size: 0.7rem;
            color: #64748b;
            white-space: nowrap;
        }

        /* Provider List Items (Middle Sidebar) */
        .provider-list-items {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .provider-list-item {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px;
            cursor: pointer;
            transition: all 0.2s;
        }

        .provider-list-item:hover {
            border-color: #3b82f6;
            box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
            transform: translateX(2px);
        }

        .provider-list-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 8px;
        }

        .provider-list-name {
            font-weight: 600;
            color: #0f172a;
            font-size: 0.9rem;
            flex: 1;
            margin-right: 8px;
        }

        .provider-list-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.75rem;
            color: #64748b;
        }

        .provider-list-date {
            display: flex;
            align-items: center;
            gap: 4px;
        }

        .provider-list-days {
            font-weight: 600;
            color: #475569;
        }
    </style>
</head>
<body class="has-dark-sidebar">
    <!-- Dark Sidebar -->
    <aside class="dark-sidebar">
        <!-- Logo Section -->
        <div class="sidebar-logo">
            <div class="sidebar-logo-image">BL</div>
            <h3>Bridge Law & Associates
                <small>PLLC</small>
            </h3>
        </div>

        <!-- Navigation Menu -->
        <nav class="sidebar-nav">
            <!-- Case Overview Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Case Overview</span>
                </div>
                <div class="submenu">
                    <a href="dashboard.php">Cases</a>
                </div>
            </div>

            <!-- Parties & Contacts Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Parties & Contacts</span>
                </div>
                <div class="submenu">
                    <a href="client-info.php">Client Information</a>
                    <a href="carriers.php">Insurance Company</a>
                    <a href="providers.php">Provider Information</a>
                </div>
            </div>

            <!-- Medical & Billing Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Medical & Billing</span>
                </div>
                <div class="submenu">
                    <a href="medical-records-report.php">Medical & Billing Status</a>
                </div>
            </div>

            <?php if (hasPermission('manage_users')): ?>
            <!-- Admin Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Admin</span>
                </div>
                <div class="submenu">
                    <a href="reports.php">Reports</a>
                    <a href="analytics.php">Analytics</a>
                    <a href="admin.php">User Manager</a>
                    <a href="admin-control.php">Admin Control</a>
                </div>
            </div>
            <?php endif; ?>
        </nav>

        <!-- Footer -->
        <div class="sidebar-footer">
            <a href="#" id="sidebarLogoutBtn">Sign Out</a>
            <p class="sidebar-copyright">Copyright © 2025 All rights reserved</p>
        </div>
    </aside>

    <!-- TEMPORARILY HIDDEN - Middle Summary Sidebar - Can be restored anytime -->
    <!--
    <div id="summarySidebar" class="summary-sidebar">
        <div class="p-3">
            <div class="summary-header">
                <h5 class="mb-1">Medical Records</h5>
                <p class="mb-0">Request tracker for <?php echo htmlspecialchars($case['case_name']); ?></p>
            </div>

            <div class="sidebar-section">
                <div class="sidebar-section-header" onclick="toggleSidebarSection(this)">
                    <div class="sidebar-section-title">
                        <span>📊</span>
                        SUMMARY
                    </div>
                    <span class="toggle-icon">▼</span>
                </div>

                <div class="sidebar-section-content" id="summaryContent">
                    <div id="sidebarSummaryContent">
                    </div>
                </div>
            </div>

            <div class="sidebar-divider"></div>

            <div class="sidebar-section">
                <div class="sidebar-section-header" onclick="toggleSidebarSection(this)">
                    <div class="sidebar-section-title">
                        <span>🔔</span>
                        ALERTS
                    </div>
                    <span class="toggle-icon collapsed">▼</span>
                </div>

                <div class="sidebar-section-content collapsed" id="alertsContent">
                    <div id="sidebarAlertsContent">
                    </div>
                </div>
            </div>

            <div class="sidebar-divider"></div>

            <div class="sidebar-section">
                <div class="sidebar-section-header" onclick="toggleSidebarSection(this)">
                    <div class="sidebar-section-title">
                        <span>🎯</span>
                        PRIORITY TASKS
                    </div>
                    <span class="toggle-icon collapsed">▼</span>
                </div>

                <div class="sidebar-section-content collapsed" id="priorityContent">
                    <div id="sidebarPriorityContent">
                    </div>
                </div>
            </div>

            <div class="sidebar-divider"></div>

            <div class="sidebar-section">
                <div class="sidebar-section-header" onclick="toggleSidebarSection(this)">
                    <div class="sidebar-section-title">
                        <span>🔍</span>
                        QUICK FILTERS
                    </div>
                    <span class="toggle-icon collapsed">▼</span>
                </div>

                <div class="sidebar-section-content collapsed" id="filtersContent">
                    <div id="sidebarFiltersContent">
                    </div>
                </div>
            </div>

            <div class="sidebar-divider"></div>

            <div class="sidebar-section">
                <div class="sidebar-section-header" onclick="toggleSidebarSection(this)">
                    <div class="sidebar-section-title">
                        <span>⚡</span>
                        QUICK ACTIONS
                    </div>
                    <span class="toggle-icon collapsed">▼</span>
                </div>

                <div class="sidebar-section-content collapsed" id="actionsContent">
                    <button class="sidebar-action-btn primary" id="addNewRequest">
                        <span>➕</span>
                        Add New Request
                    </button>

                    <button class="sidebar-action-btn secondary" id="sendReminders">
                        <span>📧</span>
                        Send All Reminders
                    </button>

                    <button class="sidebar-action-btn secondary" id="callOverdue">
                        <span>📞</span>
                        Call Overdue Providers
                    </button>

                    <button class="sidebar-action-btn secondary" id="generateReport">
                        <span>📊</span>
                        Generate Report
                    </button>
                </div>
            </div>

            <div class="sidebar-divider"></div>

            <div class="sidebar-section">
                <div class="sidebar-section-header" onclick="toggleSidebarSection(this)">
                    <div class="sidebar-section-title">
                        <span>📄</span>
                        TEMPLATES
                    </div>
                    <span class="toggle-icon collapsed">▼</span>
                </div>

                <div class="sidebar-section-content collapsed" id="templatesContent">
                    <div id="sidebarTemplatesContent">
                    </div>
                </div>
            </div>
        </div>
    </div>
    -->

    <div class="medical-records-main">
        <!-- Main Content -->
        <div class="main-content">
            <!-- Header -->
            <div class="row mb-5" style="background-color: #2f1b13; padding: 24px 32px; margin-left: 0; margin-right: 0; border-radius: 8px;">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h1 class="mb-2" style="font-size: 2rem; font-weight: 300; letter-spacing: -0.02em; color: #ffffff;">Medical Records - <?php echo htmlspecialchars($case['case_name']); ?></h1>
                            <p class="mb-0" style="font-size: 0.95rem; color: #d1d5db;">Track and manage medical record requests</p>
                        </div>
                        <div class="zoom-controls">
                            <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
                        </div>
                    </div>
                </div>
            </div>

            <div style="padding: 32px;">
                <div id="medical-records-container"></div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        const caseId = <?php echo $caseId; ?>;
        const caseName = <?php echo json_encode($case['case_name']); ?>;
    </script>
    <script src="../js/medical-records.js?v=<?php echo time(); ?>"></script>
    <script>
        // Logout handlers
        document.getElementById('sidebarLogoutBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '../includes/logout.php';
        });

        // Toggle submenu function
        function toggleDashboardSubmenu(element) {
            const section = element.closest('.nav-section');
            section.classList.toggle('open');
        }

        // Toggle sidebar sections
        function toggleSidebarSection(header) {
            const content = header.nextElementSibling;
            const icon = header.querySelector('.toggle-icon');

            if (content.classList.contains('collapsed')) {
                content.style.maxHeight = content.scrollHeight + 'px';
                content.classList.remove('collapsed');
                icon.classList.remove('collapsed');
            } else {
                content.style.maxHeight = content.scrollHeight + 'px';
                content.offsetHeight;
                content.style.maxHeight = '0';
                content.classList.add('collapsed');
                icon.classList.add('collapsed');
            }
        }

        // Initialize sidebar sections on page load
        document.addEventListener('DOMContentLoaded', function() {
            // Set initial max-height for all open sections
            document.querySelectorAll('.sidebar-section-content:not(.collapsed)').forEach(content => {
                content.style.maxHeight = content.scrollHeight + 'px';
            });
        });

        // Zoom functionality
        document.addEventListener('DOMContentLoaded', function() {
            const zoomButtons = document.querySelectorAll('.zoom-btn');
            const mainContent = document.querySelector('.main-content');

            // Load saved zoom level
            const savedZoom = localStorage.getItem('medicalRecordsZoomLevel') || '100';
            applyZoom(savedZoom);

            zoomButtons.forEach(btn => {
                btn.addEventListener('click', function() {
                    const zoomLevel = this.getAttribute('data-zoom');
                    applyZoom(zoomLevel);
                    localStorage.setItem('medicalRecordsZoomLevel', zoomLevel);
                });
            });

            function applyZoom(level) {
                // Remove all zoom classes
                mainContent.classList.remove('zoom-100', 'zoom-75', 'zoom-50');
                // Add selected zoom class
                mainContent.classList.add('zoom-' + level);

                // Update button states
                zoomButtons.forEach(btn => {
                    if (btn.getAttribute('data-zoom') === level) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
            }
        });
    </script>
</body>
</html>
