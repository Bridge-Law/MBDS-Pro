<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header_remove('Content-Type');
requireLogin();

$currentUser = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Medical Records Management Report</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/dashboard-modern.css?v=<?php echo time(); ?>"></link>
    <link href="../css/forms.css?v=<?php echo time(); ?>" rel="stylesheet">
    <style>
        body {
            background: #f8fafc;
        }

        /* Alert Dashboard Cards */
        .alert-dashboard {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 20px;
            margin-bottom: 30px;
        }

        .alert-card {
            background: white;
            border-radius: 12px;
            padding: 24px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
            border-top: 4px solid #3b82f6;
            transition: all 0.3s;
        }

        .alert-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 4px 16px rgba(0,0,0,0.12);
        }

        .alert-card.urgent {
            border-top-color: #ef4444;
        }

        .alert-card.warning {
            border-top-color: #f59e0b;
        }

        .alert-card.success {
            border-top-color: #10b981;
        }

        .alert-card-number {
            font-size: 3.75rem;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 8px;
        }

        .alert-card-label {
            font-size: 1.35rem;
            color: #64748b;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .alert-card-sublabel {
            font-size: 1.13rem;
            color: #94a3b8;
            margin-top: 4px;
        }

        /* Case Priority Table */
        .priority-table-container {
            background: white;
            border-radius: 12px;
            padding: 24px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
            margin-bottom: 30px;
        }

        .priority-row {
            cursor: pointer;
            transition: all 0.2s;
        }

        .priority-row:hover {
            background: #f8fafc !important;
            transform: translateX(4px);
        }

        .priority-badge {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            display: inline-block;
            margin-right: 8px;
        }

        .priority-badge.red { background: #ef4444; }
        .priority-badge.yellow { background: #f59e0b; }
        .priority-badge.green { background: #10b981; }

        /* Quick Filters */
        .quick-filters {
            display: flex;
            gap: 12px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }

        .filter-chip {
            padding: 8px 16px;
            border-radius: 20px;
            border: 2px solid #e2e8f0;
            background: white;
            font-size: 1.31rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            color: #475569;
        }

        .filter-chip:hover {
            border-color: #3b82f6;
            color: #3b82f6;
        }

        .filter-chip.active {
            background: #3b82f6;
            color: white;
            border-color: #3b82f6;
        }

        /* Bulk Actions Bar */
        .bulk-actions-bar {
            background: #f1f5f9;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 20px;
            display: none;
            align-items: center;
            gap: 12px;
        }

        .bulk-actions-bar.active {
            display: flex;
        }

        /* Provider Analytics */
        .provider-card {
            background: white;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 12px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.06);
            transition: all 0.2s;
        }

        .provider-card:hover {
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }

        .provider-metric {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
        }

        .metric-label {
            font-size: 1.28rem;
            color: #64748b;
        }

        .metric-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: #0f172a;
        }

        /* Progress Bar */
        .progress-bar-custom {
            width: 100%;
            height: 8px;
            background: #e2e8f0;
            border-radius: 4px;
            overflow: hidden;
        }

        .progress-bar-fill {
            height: 100%;
            background: linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%);
            transition: width 0.3s;
        }

        /* Section Headers */
        .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
        }

        .section-title {
            font-size: 2.25rem;
            font-weight: 700;
            color: #0f172a;
        }

        /* Status Badges */
        .status-pill {
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 1.13rem;
            font-weight: 600;
            text-transform: uppercase;
        }

        .status-pill.urgent { background: #fee2e2; color: #dc2626; }
        .status-pill.overdue { background: #fef3c7; color: #d97706; }
        .status-pill.active { background: #dbeafe; color: #2563eb; }
        .status-pill.completed { background: #d1fae5; color: #059669; }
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
                    <a href="medical-records-report.php" class="active">Medical & Billing Status</a>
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

    <div class="container-fluid">
        <div class="row">

            <!-- Main Content -->
            <div class="main-content">
                <!-- Header -->
                <div class="row mb-5" style="background-color: #2f1b13; padding: 24px 32px; margin-left: 0; margin-right: 0; border-radius: 8px;">
                    <div class="col-12">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h1 class="mb-2" style="font-size: 2rem; font-weight: 300; letter-spacing: -0.02em; color: #ffffff;">Medical & Billing Status</h1>
                                <p class="mb-0" style="font-size: 0.95rem; color: #d1d5db;">Monitor all medical record requests across all cases</p>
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

                <!-- Alert Dashboard -->
                <div id="alertDashboard" class="alert-dashboard">
                    <!-- Will be populated by JS -->
                </div>

                <!-- Quick Filters -->
                <div class="quick-filters">
                    <button class="filter-chip active" data-filter="all">All Cases</button>
                    <button class="filter-chip" data-filter="urgent">🚨 Urgent (30+ days)</button>
                    <button class="filter-chip" data-filter="overdue">⚠️ Overdue (14+ days)</button>
                    <button class="filter-chip" data-filter="due-soon">📅 Due Soon (7+ days)</button>
                    <button class="filter-chip" data-filter="active">Active</button>
                </div>

                <!-- Bulk Actions Bar -->
                <div class="bulk-actions-bar" id="bulkActionsBar">
                    <span id="bulkSelectedCount" style="font-weight: 600; color: #475569;">0 selected</span>
                    <button class="btn btn-sm btn-primary" id="bulkMarkFollowup">Mark as Follow-up</button>
                    <button class="btn btn-sm btn-success" id="bulkMarkReceived">Mark as Received</button>
                    <button class="btn btn-sm btn-secondary" id="bulkClearSelection">Clear Selection</button>
                </div>

                <!-- Case Priority Table -->
                <div class="priority-table-container">
                    <div class="section-header">
                        <h2 class="section-title" style="font-size: 2.5rem;">Case Priority List</h2>
                        <div>
                            <button class="btn btn-sm btn-outline-primary" id="exportReportBtn">📊 Export Report</button>
                        </div>
                    </div>

                    <div class="table-responsive">
                        <table class="table table-hover" id="casePriorityTable">
                            <thead>
                                <tr>
                                    <th width="40"><input type="checkbox" id="selectAllCases"></th>
                                    <th>Case</th>
                                    <th>Total</th>
                                    <th>Pending</th>
                                    <th>Overdue</th>
                                    <th>Urgent</th>
                                    <th>Oldest Wait</th>
                                    <th>Completion</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="casePriorityTableBody">
                                <!-- Will be populated by JS -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Provider Analytics -->
                <div class="priority-table-container">
                    <div class="section-header">
                        <h2 class="section-title" style="font-size: 2.5rem;">Provider Response Analytics</h2>
                    </div>

                    <div id="providerAnalytics">
                        <!-- Will be populated by JS -->
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../js/medical-records-report.js?v=<?php echo time(); ?>"></script>
    <script>

        // Logout handlers
        document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '../includes/logout.php';
        });

        document.getElementById('sidebarLogoutBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '../includes/logout.php';
        });

        // Change password handler
        document.getElementById('changePasswordBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Change password functionality - to be implemented');
        });

        // Toggle submenu function
        function toggleDashboardSubmenu(element) {
            const section = element.closest('.nav-section');
            section.classList.toggle('open');
        }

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
