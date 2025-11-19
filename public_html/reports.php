<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header_remove('Content-Type');
requireLogin();

$currentUser = getCurrentUser();
$role = getCurrentUserRole();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Settlement Reports - Settlement Calculator</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/reports-modern.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/forms.css?v=<?php echo time(); ?>" rel="stylesheet">
    <style>
        :root {
            --reports-primary: #3b82f6;
            --reports-dark: #1e293b;
            --reports-accent: #f59e0b;
            --reports-success: #10b981;
            --reports-border: #e2e8f0;
            --reports-bg-light: #f8fafc;
        }

        .reports-layout {
            display: grid;
            grid-template-columns: 500px 1fr;
            gap: 0.25rem;
            height: calc(100vh - 80px);
        }

        /* Left Panel - Cases List */
        .cases-panel {
            background: white;
            border-radius: 12px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
            height: 100%;
            overflow: hidden;
        }

        .cases-panel-header {
            padding: 1.5rem;
            border-bottom: 2px solid var(--reports-border);
            background: var(--reports-bg-light);
        }

        .cases-panel-header h6 {
            font-size: 1.5rem;
            font-weight: 700;
            letter-spacing: 0.05em;
            color: var(--text-secondary);
            margin: 0 0 1rem 0;
        }

        .search-input-group {
            position: relative;
        }

        .search-input-group input {
            padding-left: 2.5rem;
            border-radius: 8px;
            border: 1px solid var(--reports-border);
            font-size: 1.5rem;
        }

        .search-icon {
            position: absolute;
            left: 0.75rem;
            top: 50%;
            transform: translateY(-50%);
            color: #94a3b8;
            pointer-events: none;
        }

        .cases-list {
            flex: 1;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .case-item {
            padding: 1rem;
            margin-bottom: 0.5rem;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s ease;
            border: 1px solid transparent;
            background: white;
        }

        .case-item:hover {
            background: var(--reports-bg-light);
            border-color: var(--reports-border);
        }

        .case-item.active {
            background: #eff6ff;
            border-color: var(--reports-primary);
        }

        .case-item-header {
            display: flex;
            justify-content: space-between;
            align-items: start;
            margin-bottom: 0.5rem;
        }

        .case-item-name {
            font-weight: 600;
            color: var(--text-primary);
            font-size: 1.5rem;
        }

        .case-item-number {
            font-size: 1.2rem;
            color: var(--text-secondary);
            font-family: monospace;
        }

        .case-item-date {
            font-size: 1.2rem;
            color: var(--text-secondary);
            margin-top: 0.25rem;
        }

        .case-item-actions {
            display: flex;
            gap: 0.25rem;
            opacity: 0;
            transition: opacity 0.2s ease;
        }

        .case-item:hover .case-item-actions {
            opacity: 1;
        }

        .case-item-btn {
            width: 28px;
            height: 28px;
            border-radius: 6px;
            border: none;
            background: white;
            color: var(--text-secondary);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s ease;
            box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }

        .case-item-btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 4px rgba(0,0,0,0.15);
        }

        .case-item-btn.view {
            color: var(--reports-primary);
        }

        .case-item-btn.delete {
            color: #ef4444;
        }

        /* Right Panel - Report View */
        .report-panel {
            background: white;
            border-radius: 12px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            overflow: hidden;
            display: flex;
            flex-direction: column;
            height: 100%;
        }

        .report-toolbar {
            padding: 1rem 1.5rem;
            border-bottom: 1px solid var(--reports-border);
            background: white;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .report-toolbar-left h5 {
            font-size: 2rem;
            font-weight: 700;
            color: var(--text-primary);
            margin: 0;
        }

        .report-toolbar-right {
            display: flex;
            gap: 0.75rem;
            align-items: center;
        }

        .btn-print {
            background: var(--reports-accent);
            color: white;
            border: none;
            padding: 0.5rem 1.25rem;
            border-radius: 8px;
            font-weight: 600;
            font-size: 1.75rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            transition: all 0.2s ease;
        }

        .btn-print:hover {
            background: #d97706;
            transform: translateY(-1px);
            box-shadow: 0 4px 6px rgba(245, 158, 11, 0.25);
        }

        .report-content {
            flex: 1;
            overflow-y: auto;
            padding: 1.5rem;
            background: var(--reports-bg-light);
        }

        /* Report Document - DISABLED: Using external reports-modern.css instead */
        /*
        .report-document {
            max-width: 100%;
            margin: 0;
            background: white;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
            border-radius: 8px;
            overflow: hidden;
        }

        .report-header {
            background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
            color: white;
            padding: 3rem 3rem;
        }

        .report-header-top {
            display: flex;
            justify-content: space-between;
            align-items: start;
            margin-bottom: 2rem;
        }

        .firm-info h4 {
            font-size: 3rem;
            font-weight: 700;
            margin: 0 0 0.5rem 0;
        }

        .firm-info p {
            font-size: 1.75rem;
            margin: 0;
            opacity: 0.9;
            line-height: 1.6;
        }

        .settlement-date {
            text-align: right;
            font-size: 1.75rem;
            opacity: 0.9;
        }

        .report-title {
            text-align: center;
            font-size: 3.5rem;
            font-weight: 700;
            letter-spacing: 0.05em;
            margin: 0;
            padding: 1.25rem 0;
            border-top: 2px solid rgba(255,255,255,0.2);
            border-bottom: 2px solid rgba(255,255,255,0.2);
        }

        .client-info-section {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
            padding: 2.5rem 3rem;
            background: var(--reports-bg-light);
            border-bottom: 1px solid var(--reports-border);
        }

        .info-item label {
            display: block;
            font-size: 1.4rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--text-secondary);
            margin-bottom: 0.5rem;
        }

        .info-item-value {
            font-size: 2rem;
            font-weight: 600;
            color: var(--text-primary);
        }

        .settlement-amount-section {
            padding: 2.5rem 3rem;
            background: white;
        }

        .settlement-amount-box {
            background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
            border-radius: 8px;
            padding: 2rem 2.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .settlement-amount-box .label {
            color: rgba(255,255,255,0.9);
            font-size: 2rem;
            font-weight: 600;
        }

        .settlement-amount-box .amount {
            font-size: 5rem;
            font-weight: 700;
            color: var(--reports-accent);
        }

        .settlement-breakdown {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
            margin-top: 1rem;
            font-size: 1.9rem;
        }

        .breakdown-item {
            display: flex;
            justify-content: space-between;
            padding: 0.5rem 0;
            color: rgba(255,255,255,0.8);
        }

        .deductions-section {
            padding: 2.5rem 3rem;
            background: white;
            border-top: 1px solid var(--reports-border);
        }

        .section-title {
            font-size: 2rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--text-secondary);
            margin: 0 0 2rem 0;
            padding-bottom: 1rem;
            border-bottom: 2px solid var(--reports-border);
        }

        .deduction-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.25rem 0;
            border-bottom: 1px solid var(--reports-border);
        }

        .deduction-row:last-child {
            border-bottom: none;
        }

        .deduction-label {
            font-size: 2.1rem;
            color: var(--text-primary);
            font-weight: 500;
        }

        .deduction-amount {
            font-size: 2.3rem;
            font-weight: 600;
            color: #ef4444;
        }

        .deduction-subitems {
            padding-left: 2rem;
            margin-top: 0.75rem;
        }

        .deduction-subitem {
            display: flex;
            justify-content: space-between;
            padding: 0.6rem 0;
            font-size: 1.9rem;
            color: var(--text-secondary);
        }

        .net-amount-section {
            padding: 2.5rem 3rem;
            background: var(--reports-bg-light);
        }

        .net-amount-box {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            border-radius: 8px;
            padding: 2.5rem;
            text-align: center;
            color: white;
        }

        .net-amount-box .label {
            font-size: 2rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            opacity: 0.95;
            margin-bottom: 0.75rem;
        }

        .net-amount-box .amount {
            font-size: 6rem;
            font-weight: 700;
        }

        .net-amount-box .sublabel {
            font-size: 1.75rem;
            opacity: 0.85;
            margin-top: 0.75rem;
        }

        .report-footer {
            padding: 2rem 3rem;
            text-align: center;
            font-size: 1.7rem;
            color: var(--text-secondary);
            background: white;
            border-top: 1px solid var(--reports-border);
        }

        .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: var(--text-secondary);
        }

        .empty-state svg {
            width: 80px;
            height: 80px;
            opacity: 0.3;
            margin-bottom: 1rem;
        }

        .empty-state p {
            font-size: 0.875rem;
        }
        */
        /* End of disabled inline report styles */

        @media print {
            .no-print {
                display: none !important;
            }

            .reports-layout {
                display: block;
                height: auto;
            }

            .report-panel {
                box-shadow: none;
            }

            .report-toolbar {
                display: none;
            }

            .report-content {
                padding: 0;
                background: white;
            }

            .report-document {
                box-shadow: none;
                max-width: 100%;
            }

            .sidebar {
                display: none !important;
            }

            .main-content {
                margin-left: 0 !important;
            }
        }
    </style>
</head>
<body class="has-dark-sidebar">
    <!-- Dark Sidebar -->
    <aside class="dark-sidebar no-print">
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

            <?php if ($role === 'admin'): ?>
            <!-- Admin Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Admin</span>
                </div>
                <div class="submenu">
                    <a href="reports.php" class="active">Reports</a>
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

    <div class="app-container">

        <!-- Main Content -->
        <div class="main-content">
            <!-- Header -->
            <div class="row mb-5" style="background-color: #2f1b13; padding: 24px 32px; margin-left: 0; margin-right: 0; border-radius: 8px;">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h1 class="mb-2" style="font-size: 2rem; font-weight: 300; letter-spacing: -0.02em; color: #ffffff;">Reports</h1>
                            <p class="mb-0" style="font-size: 0.95rem; color: #d1d5db;">Generate and view settlement disbursement reports</p>
                        </div>
                        <div class="d-flex align-items-center gap-3">
                            <div class="zoom-controls">
                                <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                                <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                                <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
                            </div>
                            <button class="btn btn-secondary" id="printBtn">
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" class="me-1">
                                    <path d="M5 1a2 2 0 0 0-2 2v1h10V3a2 2 0 0 0-2-2H5zm6 8H5a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1z"/>
                                    <path d="M0 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1v-2a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2H2a2 2 0 0 1-2-2V7zm2.5 1a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z"/>
                                </svg>
                                Print
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="content-area">
                <div class="reports-layout">
                    <!-- Left Panel: Cases List -->
                    <div class="cases-panel no-print">
                        <div class="cases-panel-header">
                            <h6>SAVED CASES</h6>
                            <div class="search-input-group">
                                <span class="search-icon">🔍</span>
                                <input type="text" class="form-control" id="searchCasesInput" placeholder="Search by name or case number...">
                            </div>
                        </div>
                        <div class="cases-list" id="savedCasesList">
                            <!-- Cases will be loaded here -->
                        </div>
                    </div>

                    <!-- Right Panel: Report View -->
                    <div class="report-panel">
                        <div class="report-toolbar no-print">
                            <div class="report-toolbar-left">
                                <h5>Disbursement Statement</h5>
                            </div>
                        </div>

                        <div class="report-content">
                            <div id="reportContainer">
                                <div class="empty-state">
                                    <svg fill="currentColor" viewBox="0 0 16 16">
                                        <path d="M4 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H4zm0 1h8a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
                                        <path d="M4.5 4a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7zM4 6.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 1-.5-.5z"/>
                                    </svg>
                                    <p>Select a case to view the disbursement statement</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../js/data-manager.js"></script>
    <script src="../js/reports.js"></script>
    <script>
        // Zoom functionality
        document.addEventListener('DOMContentLoaded', function() {
            const zoomButtons = document.querySelectorAll('.zoom-btn');
            const mainContent = document.querySelector('.main-content');

            // Load saved zoom level
            const savedZoom = localStorage.getItem('reportsZoomLevel') || '100';
            applyZoom(savedZoom);

            zoomButtons.forEach(btn => {
                btn.addEventListener('click', function() {
                    const zoomLevel = this.getAttribute('data-zoom');
                    applyZoom(zoomLevel);
                    localStorage.setItem('reportsZoomLevel', zoomLevel);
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

        // Toggle submenu function
        function toggleDashboardSubmenu(element) {
            const section = element.closest('.nav-section');
            section.classList.toggle('open');
        }
    </script>
</body>
</html>
